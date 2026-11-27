import type { IncomingMessage, ServerResponse } from 'node:http';
import react from '@vitejs/plugin-react';
import { defineConfig, loadEnv, type Plugin } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';

function readJsonBody(req: IncomingMessage, maxBytes = 16_384): Promise<unknown> {
  return new Promise((resolve, reject) => {
    let total = 0;
    const chunks: Buffer[] = [];
    req.on('data', (chunk: Buffer) => {
      total += chunk.length;
      if (total > maxBytes) {
        reject(new Error('Request too large'));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => {
      try {
        resolve(JSON.parse(Buffer.concat(chunks).toString('utf8')));
      } catch {
        reject(new Error('Invalid JSON'));
      }
    });
    req.on('error', reject);
  });
}

const ALLOWED_VISUAL_KINDS = new Set([
  'numberSeries',
  'shapePattern',
  'letterTiles',
  'rectangle',
  'cube',
  'fractionBar',
  'fractionPie',
  'clock',
  'compass',
  'balance',
  'containers',
  'symbolEquation',
  'columnMath',
  'combinations',
  'bridgeVehicle',
  'squarePyramid',
  'triangleFigure',
  'routeMap',
  'cubeStack',
  'numberBond',
  'priceTags',
  'tokenBaskets',
  'calendarCard',
  'equationBox',
  'placeValue',
  'rulerCut',
  'infoCards',
]);

function sanitizeVisual(raw: unknown): Record<string, unknown> | undefined {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return undefined;
  const v = raw as Record<string, unknown>;
  if (typeof v.kind !== 'string' || !ALLOWED_VISUAL_KINDS.has(v.kind)) return undefined;
  // Spot-check required fields per kind so QuestionVisualView never crashes on malformed LLM JSON
  if (v.kind === 'numberSeries' && !Array.isArray(v.items)) return undefined;
  if (v.kind === 'shapePattern' && !Array.isArray(v.shapes)) return undefined;
  if (v.kind === 'letterTiles' && !Array.isArray(v.tiles)) return undefined;
  if (v.kind === 'rectangle' && (typeof v.lengthLabel !== 'string' || typeof v.breadthLabel !== 'string')) return undefined;
  if (v.kind === 'fractionBar' && (typeof v.rows !== 'number' || typeof v.cols !== 'number' || typeof v.shaded !== 'number')) return undefined;
  if (v.kind === 'fractionPie' && (typeof v.slices !== 'number' || typeof v.shaded !== 'number')) return undefined;
  if (v.kind === 'clock' && (typeof v.hours !== 'number' || typeof v.minutes !== 'number')) return undefined;
  if (v.kind === 'containers' && !Array.isArray(v.items)) return undefined;
  if (v.kind === 'symbolEquation' && !Array.isArray(v.lines)) return undefined;
  if (v.kind === 'combinations' && (!Array.isArray(v.groupA) || !Array.isArray(v.groupB))) return undefined;
  if (v.kind === 'squarePyramid' && !Array.isArray(v.rowCounts)) return undefined;
  if (v.kind === 'triangleFigure' && typeof v.splits !== 'number') return undefined;
  if (v.kind === 'cubeStack' && !Array.isArray(v.heights)) return undefined;
  if (v.kind === 'numberBond' && (typeof v.center !== 'string' || !Array.isArray(v.branches))) return undefined;
  if (v.kind === 'priceTags' && !Array.isArray(v.items)) return undefined;
  if (v.kind === 'tokenBaskets' && !Array.isArray(v.baskets)) return undefined;
  if (v.kind === 'equationBox' && !Array.isArray(v.parts)) return undefined;
  if (v.kind === 'placeValue' && (!Array.isArray(v.digits) || v.digits.length !== 4)) return undefined;
  if (v.kind === 'rulerCut' && (typeof v.totalLabel !== 'string' || typeof v.cutLabel !== 'string' || typeof v.cutRatio !== 'number')) return undefined;
  if (v.kind === 'infoCards' && !Array.isArray(v.cards)) return undefined;
  return v;
}

function sendJson(res: ServerResponse, status: number, body: unknown): void {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.end(JSON.stringify(body));
}

function groqSimilarPlugin(apiKey: string): Plugin {
  const middleware = async (
    req: IncomingMessage,
    res: ServerResponse,
    next: () => void,
  ) => {
    if (req.url !== '/api/ai/similar-question' || req.method !== 'POST') {
      next();
      return;
    }

    if (!apiKey) {
      sendJson(res, 503, { error: 'GROQ_API_KEY is not configured in .env.' });
      return;
    }

    try {
      const raw = await readJsonBody(req);
      if (!raw || typeof raw !== 'object') {
        sendJson(res, 400, { error: 'Invalid request payload.' });
        return;
      }

      const body = raw as Record<string, unknown>;
      const prompt = typeof body.prompt === 'string' ? body.prompt.trim().slice(0, 600) : '';
      const subtopic = typeof body.subtopic === 'string' ? body.subtopic.trim().slice(0, 80) : 'Math';
      const section = typeof body.section === 'string' ? body.section.trim().slice(0, 60) : 'mathematicalReasoning';
      const grade = Number(body.grade);
      const safeGrade = Number.isInteger(grade) && grade >= 3 && grade <= 6 ? grade : 3;
      const marks = body.marks === 2 ? 2 : 1;
      const sourceVisual = sanitizeVisual(body.visual);

      if (!prompt) {
        sendJson(res, 400, { error: 'Missing source question prompt.' });
        return;
      }

      const systemPrompt =
        'You are an expert SOF IMO (International Mathematics Olympiad) question writer for elementary school students. ' +
        'Create ONE brand-new multiple-choice question that tests the exact same concept and difficulty as the source question, ' +
        'using different numbers, names, or scenario. Double-check all arithmetic so the answer is 100% mathematically accurate. ' +
        'ALWAYS include a matching "visual" diagram object whose numbers/labels match your NEW question exactly. ' +
        'If the source question has a "visual", prefer the SAME visual "kind" updated with your new numbers. ' +
        'Supported visual shapes: ' +
        '{"kind":"numberSeries","items":["2","5","8","?"]}, ' +
        '{"kind":"rectangle","lengthLabel":"14 m","breadthLabel":"6 m"}, ' +
        '{"kind":"fractionBar","rows":2,"cols":5,"shaded":3,"label":"3 of 10 shaded"}, ' +
        '{"kind":"fractionPie","slices":8,"shaded":3,"label":"3 of 8 slices"}, ' +
        '{"kind":"clock","hours":10,"minutes":20,"label":"Start: 10:20 a.m.","second":{"hours":11,"minutes":45,"label":"End: 11:45 a.m."}}, ' +
        '{"kind":"compass","startDir":"N"}, ' +
        '{"kind":"balance","leftLabel":"Melon","leftCount":1,"rightLabel":"Apples (200 g each)","rightCount":5}, ' +
        '{"kind":"containers","items":[{"title":"Tank","subtitle":"5 L inside","fillPct":25,"color":"#4f6af5"}]}, ' +
        '{"kind":"symbolEquation","lines":["★ + ★ + ★ = 24","★ + ● = 15","● × ● = ?"]}, ' +
        '{"kind":"columnMath","top":"4 P 5","bottom":"2 3 Q","operator":"+","result":"7 1 2"}, ' +
        '{"kind":"bridgeVehicle","vehicleLabel":"30 m","bridgeLabel":"330 m"}, ' +
        '{"kind":"squarePyramid","rowCounts":[1,3,5]}, ' +
        '{"kind":"triangleFigure","splits":3}, ' +
        '{"kind":"routeMap","routeALabel":"Route A: 1 km 600 m","routeBLabel":"Route B: 1,350 m"}, ' +
        '{"kind":"cubeStack","heights":[[2,1],[1,1]]}, ' +
        '{"kind":"numberBond","center":"24","branches":["3 × 8","4 × P","Q × 1"]}, ' +
        '{"kind":"priceTags","items":[{"emoji":"🎒","name":"Bag","price":"₹350","qty":"Buys 2"}]}, ' +
        '{"kind":"tokenBaskets","baskets":[{"title":"Red","color":"#dc2626","tokens":[3,5,7,2]},{"title":"Blue","color":"#2563eb","tokens":[1,4,8,9]}]}, ' +
        '{"kind":"calendarCard","month":"March","highlightDay":12,"highlightWeekday":"Wednesday","targetDay":19}, ' +
        '{"kind":"equationBox","parts":["840 ÷ 4","=","☐","÷ 6"]}, ' +
        '{"kind":"placeValue","digits":["5","8","3","1"],"highlightIndex":1}, ' +
        '{"kind":"rulerCut","totalLabel":"8 m","cutLabel":"3 m 40 cm","cutRatio":0.42}, ' +
        '{"kind":"infoCards","cards":[{"emoji":"📦","title":"Boxes","value":"6"},{"emoji":"🧁","title":"Total","value":"96"}]}. ' +
        'Respond ONLY with a valid JSON object with keys: "prompt" (string), "visual" (one of the supported visual objects above), ' +
        '"hint" (1-2 step guiding clue that NEVER reveals the final answer), ' +
        '"options" (array of exactly 4 distinct concise strings), ' +
        '"correctIndex" (integer 0, 1, 2, or 3), and "explanation" (clear, child-friendly step-by-step string).';

      const userPrompt =
        `Grade: ${safeGrade} (SOF IMO)\n` +
        `Section: ${section}\n` +
        `Subtopic: ${subtopic}\n` +
        `Marks: ${marks}\n` +
        `Source Question: ${prompt}\n` +
        (sourceVisual ? `Source Visual JSON: ${JSON.stringify(sourceVisual)}\n` : '') +
        '\nGenerate 1 new similar question with a matching "visual" in the required JSON format.';

      const models = [
        process.env.GROQ_MODEL,
        'openai/gpt-oss-120b',
        'openai/gpt-oss-20b',
        'qwen/qwen3.8-27b',
      ].filter((m): m is string => Boolean(m));

      let content = '';
      let lastStatus = 502;
      for (const model of models) {
        const groqRes = await fetch('https://api.groq.com/openai/v1/chat/completions', {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${apiKey.trim()}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            model,
            temperature: 0.7,
            max_tokens: 1024,
            response_format: { type: 'json_object' },
            messages: [
              { role: 'system', content: systemPrompt },
              { role: 'user', content: userPrompt },
            ],
          }),
        });
        lastStatus = groqRes.status;
        if (!groqRes.ok) {
          if (groqRes.status === 401) {
            sendJson(res, 502, { error: 'Invalid GROQ_API_KEY. Please check your .env file.' });
            return;
          }
          continue;
        }
        const completion = (await groqRes.json()) as {
          choices?: Array<{ message?: { content?: string } }>;
        };
        const text = completion.choices?.[0]?.message?.content?.trim();
        if (text) {
          content = text;
          break;
        }
      }

      if (!content) {
        sendJson(res, 502, {
          error: `Could not reach AI service (status ${lastStatus}). Please try again.`,
        });
        return;
      }

      const jsonMatch = content.match(/\{[\s\S]*\}/);
      const parsed = JSON.parse(jsonMatch ? jsonMatch[0] : content) as Record<string, unknown>;
      const qPrompt = typeof parsed.prompt === 'string' ? parsed.prompt.trim() : '';
      const qOptions = Array.isArray(parsed.options)
        ? parsed.options.map((o) => String(o).trim()).filter(Boolean)
        : [];
      const qCorrect = Number(parsed.correctIndex);
      const qExplanation = typeof parsed.explanation === 'string' ? parsed.explanation.trim() : '';
      const qHint = typeof parsed.hint === 'string' ? parsed.hint.trim() : '';
      const qVisual = sanitizeVisual(parsed.visual);

      if (
        !qPrompt ||
        qOptions.length !== 4 ||
        !Number.isInteger(qCorrect) ||
        qCorrect < 0 ||
        qCorrect > 3 ||
        !qExplanation
      ) {
        sendJson(res, 502, { error: 'AI returned an unexpected question format. Please retry.' });
        return;
      }

      sendJson(res, 200, {
        prompt: qPrompt,
        visual: qVisual,
        hint: qHint || undefined,
        options: qOptions,
        correctIndex: qCorrect,
        explanation: qExplanation,
      });
    } catch {
      sendJson(res, 500, { error: 'Something went wrong while generating a similar question.' });
    }
  };

  return {
    name: 'groq-similar-question-api',
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        void middleware(req, res, next);
      });
    },
    configurePreviewServer(server) {
      server.middlewares.use((req, res, next) => {
        void middleware(req, res, next);
      });
    },
  };
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  const groqKey = env.GROQ_API_KEY || process.env.GROQ_API_KEY || '';

  return {
    plugins: [
      react(),
      groqSimilarPlugin(groqKey),
      VitePWA({
        registerType: 'autoUpdate',
        includeAssets: [
          'favicon.svg',
          'pwa-192x192.png',
          'pwa-512x512.png',
          'pwa-maskable-512x512.png',
        ],
        manifest: {
          id: '/',
          name: 'Little Learner',
          short_name: 'Little Learner',
          description: 'All-subjects academic companion, IMO Olympiad exams, notes, and rough work',
          theme_color: '#4F6AF5',
          background_color: '#FAF8F5',
          display: 'standalone',
          display_override: ['standalone', 'minimal-ui'],
          orientation: 'any',
          scope: '/',
          start_url: '/',
          categories: ['education', 'kids'],
          icons: [
            {
              src: '/pwa-192x192.png',
              sizes: '192x192',
              type: 'image/png',
              purpose: 'any',
            },
            {
              src: '/pwa-512x512.png',
              sizes: '512x512',
              type: 'image/png',
              purpose: 'any',
            },
            {
              src: '/pwa-maskable-512x512.png',
              sizes: '512x512',
              type: 'image/png',
              purpose: 'maskable',
            },
          ],
        },
        workbox: {
          globPatterns: ['**/*.{js,css,html,ico,svg,png,woff2}'],
          navigateFallback: '/index.html',
          navigateFallbackDenylist: [/^\/api\//, /\/[^/?]+\.[^/]+$/],
          runtimeCaching: [
            {
              urlPattern: /^https:\/\/fonts\.googleapis\.com\/.*/i,
              handler: 'CacheFirst',
              options: {
                cacheName: 'google-fonts-cache',
                expiration: { maxEntries: 10, maxAgeSeconds: 60 * 60 * 24 * 365 },
              },
            },
          ],
        },
      }),
    ],
  };
});

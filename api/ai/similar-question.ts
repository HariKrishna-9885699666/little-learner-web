import { generateSimilarQuestion } from '../../src/server/similarQuestion.ts';

/**
 * Production handler for `POST /api/ai/similar-question` on Vercel.
 * The Vite dev/preview middleware in `vite.config.ts` calls the same shared
 * logic, so local and deployed behaviour stay identical.
 */
interface ApiRequest {
  method?: string;
  body?: unknown;
}

interface ApiResponse {
  status: (code: number) => ApiResponse;
  setHeader: (name: string, value: string) => void;
  json: (body: unknown) => void;
}

export default async function handler(req: ApiRequest, res: ApiResponse) {
  res.setHeader('Cache-Control', 'no-store');

  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    res.status(405).json({ error: 'Method not allowed. Use POST.' });
    return;
  }

  let body: unknown = req.body;
  if (typeof body === 'string') {
    try {
      body = JSON.parse(body);
    } catch {
      res.status(400).json({ error: 'Invalid request payload.' });
      return;
    }
  }

  const apiKey = process.env.GROQ_API_KEY || '';
  const model = process.env.GROQ_MODEL || undefined;

  const result = await generateSimilarQuestion(body, apiKey, model);

  if (result.status === 200) {
    res.status(200).json(result.body);
    return;
  }

  // Surface a clear message when the deployment is missing its key.
  const error =
    result.status === 503
      ? 'AI question generation is not configured on this deployment. Add GROQ_API_KEY in the Vercel project settings and redeploy.'
      : 'error' in result.body
        ? result.body.error
        : 'Could not generate a similar question right now.';

  res.status(result.status).json({ error });
}

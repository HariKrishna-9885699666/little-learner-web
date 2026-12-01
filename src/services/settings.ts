const SETTINGS_STORAGE_KEY = 'll-lesson-importer-settings-v1';

export const DEFAULT_GEMINI_MODEL = 'gemini-3.5-flash-lite';

export interface VisionSettings {
  apiKey: string;
  modelId: string;
  customEndpoint: string;
}

export function getVisionSettings(): VisionSettings {
  try {
    const raw = localStorage.getItem(SETTINGS_STORAGE_KEY);
    if (!raw) {
      return { apiKey: '', modelId: DEFAULT_GEMINI_MODEL, customEndpoint: '' };
    }
    const parsed = JSON.parse(raw) as Partial<VisionSettings>;
    return {
      apiKey: typeof parsed.apiKey === 'string' ? parsed.apiKey.trim() : '',
      modelId:
        typeof parsed.modelId === 'string' && parsed.modelId.trim()
          ? parsed.modelId.trim()
          : DEFAULT_GEMINI_MODEL,
      customEndpoint:
        typeof parsed.customEndpoint === 'string' ? parsed.customEndpoint.trim() : '',
    };
  } catch {
    return { apiKey: '', modelId: DEFAULT_GEMINI_MODEL, customEndpoint: '' };
  }
}

export function saveVisionSettings(next: VisionSettings): VisionSettings {
  const normalized: VisionSettings = {
    apiKey: next.apiKey.trim(),
    modelId: next.modelId.trim() || DEFAULT_GEMINI_MODEL,
    customEndpoint: next.customEndpoint.trim(),
  };
  localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(normalized));
  return normalized;
}

export function hasVisionApiKey(): boolean {
  const s = getVisionSettings();
  return Boolean(s.apiKey || s.customEndpoint);
}

export function buildGeminiEndpoint(settings: VisionSettings): string {
  if (settings.customEndpoint) {
    return settings.customEndpoint;
  }
  const model = encodeURIComponent(settings.modelId || DEFAULT_GEMINI_MODEL);
  const key = encodeURIComponent(settings.apiKey);
  return `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${key}`;
}

export async function testGeminiConnection(
  settings: VisionSettings,
): Promise<{ ok: boolean; message: string }> {
  const trimmedKey = settings.apiKey.trim();
  const modelId = settings.modelId.trim() || DEFAULT_GEMINI_MODEL;
  const customEndpoint = settings.customEndpoint.trim();

  if (!trimmedKey && !customEndpoint) {
    return { ok: false, message: 'Enter your Gemini API key (or a custom endpoint URL) first.' };
  }

  const endpoint = buildGeminiEndpoint({
    apiKey: trimmedKey,
    modelId,
    customEndpoint,
  });

  try {
    const res = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(customEndpoint && trimmedKey ? { 'x-gemini-api-key': trimmedKey } : {}),
      },
      body: JSON.stringify({
        contents: [{ parts: [{ text: 'Reply with the single word OK.' }] }],
        generationConfig: { maxOutputTokens: 8, temperature: 0 },
      }),
    });

    if (!res.ok) {
      const errBody = (await res.json().catch(() => ({}))) as {
        error?: { message?: string };
      };
      const detail = errBody.error?.message || `HTTP ${res.status}`;
      return { ok: false, message: `Connection failed: ${detail}` };
    }

    return { ok: true, message: `Connected successfully using ${modelId}.` };
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Network error';
    return { ok: false, message: `Could not reach endpoint: ${msg}` };
  }
}

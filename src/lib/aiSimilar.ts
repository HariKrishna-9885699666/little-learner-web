import { newId } from './ids';
import type { ImoQuestion } from '../types';

export async function fetchSimilarAiQuestion(source: ImoQuestion): Promise<ImoQuestion> {
  if (typeof navigator !== 'undefined' && !navigator.onLine) {
    throw new Error('You are offline. Connect to the internet to generate an AI similar question.');
  }

  const res = await fetch('/api/ai/similar-question', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      grade: source.grade,
      section: source.section,
      subtopic: source.subtopic,
      marks: source.marks,
      prompt: source.prompt,
      visual: source.visual,
    }),
  });

  const data = (await res.json().catch(() => ({}))) as {
    error?: string;
    prompt?: string;
    hint?: string;
    visual?: ImoQuestion['visual'];
    options?: [string, string, string, string];
    correctIndex?: 0 | 1 | 2 | 3;
    explanation?: string;
  };

  if (!res.ok || !data.prompt || !data.options || data.correctIndex === undefined || !data.explanation) {
    throw new Error(data.error || 'Could not generate a similar question right now.');
  }

  return {
    id: newId(),
    grade: source.grade,
    section: source.section,
    subtopic: source.subtopic,
    marks: source.marks,
    prompt: data.prompt,
    visual: data.visual,
    hint: typeof data.hint === 'string' && data.hint.trim() ? data.hint.trim() : undefined,
    options: data.options,
    correctIndex: data.correctIndex,
    explanation: data.explanation,
  };
}

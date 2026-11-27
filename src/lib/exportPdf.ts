import { strokeToSvgPath } from '../components/DrawingCanvas';
import { buildStickerSvgMarkup } from './mathStickers';
import type { MathSession, Notebook, NotePage, PageBackground, RoughWorkPage, Stroke } from '../types';

const OPTION_LETTERS = ['A', 'B', 'C', 'D'] as const;

function escapeHtml(raw: string): string {
  return raw
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function renderStrokesSvg(strokes: Stroke[], background: PageBackground): string {
  const elements = strokes
    .map((s) => {
      if (s.tool === 'text' && s.text && s.points[0]) {
        const fontSize = Math.max(16, (Number(s.width) || 4) * 3.5);
        return `<text x="${s.points[0].x}" y="${s.points[0].y}" fill="${escapeHtml(
          s.color,
        )}" font-size="${fontSize}" font-weight="700" font-family="'Plus Jakarta Sans', system-ui, sans-serif">${escapeHtml(
          s.text,
        )}</text>`;
      }
      if (s.tool === 'sticker' && s.stickerKind && s.points[0]) {
        return buildStickerSvgMarkup(s.stickerKind, s.points[0].x, s.points[0].y, s.color);
      }
      const fill = s.fill ? escapeHtml(s.fill) : 'none';
      const opacity = Number(s.opacity ?? (s.tool === 'highlighter' ? 0.36 : 1));
      return `<path d="${strokeToSvgPath(s)}" fill="${fill}" fill-opacity="${opacity}" stroke="${escapeHtml(
        s.color,
      )}" stroke-opacity="${opacity}" stroke-width="${Number(s.width) || 4}" stroke-linecap="round" stroke-linejoin="round" />`;
    })
    .join('');

  const bgClass =
    background === 'lined' ? 'canvas--lined' : background === 'grid' ? 'canvas--grid' : '';

  return `<div class="canvas ${bgClass}">
    <svg viewBox="0 0 800 600" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg">${elements}</svg>
  </div>`;
}

function printHtmlAsPdf(html: string): void {
  const iframe = document.createElement('iframe');
  iframe.style.position = 'fixed';
  iframe.style.width = '0';
  iframe.style.height = '0';
  iframe.style.border = '0';
  iframe.setAttribute('aria-hidden', 'true');
  document.body.appendChild(iframe);

  const doc = iframe.contentDocument;
  const win = iframe.contentWindow;
  if (!doc || !win) {
    iframe.remove();
    return;
  }
  doc.open();
  doc.write(html);
  doc.close();

  const cleanup = () => {
    setTimeout(() => iframe.remove(), 500);
  };
  win.addEventListener('afterprint', cleanup, { once: true });
  setTimeout(() => {
    win.focus();
    win.print();
  }, 150);
}

const CANVAS_PRINT_STYLES = `
  @page { size: A4; margin: 14mm; }
  * { box-sizing: border-box; }
  body {
    margin: 0;
    font-family: 'Plus Jakarta Sans', system-ui, -apple-system, sans-serif;
    color: #1e2433;
    background: #ffffff;
  }
  .sheet {
    page-break-after: always;
    break-after: page;
    display: flex;
    flex-direction: column;
    gap: 12px;
    min-height: 260mm;
  }
  .sheet:last-child { page-break-after: auto; break-after: auto; }
  .sheet-head {
    display: flex;
    justify-content: space-between;
    font-size: 12px;
    color: #5c6578;
    border-bottom: 1px solid #e6e0d6;
    padding-bottom: 6px;
  }
  .nb-name { font-weight: 700; color: #4f6af5; }
  .page-title { margin: 0; font-size: 20px; font-weight: 800; }
  .page-text {
    white-space: pre-wrap;
    font-size: 14px;
    line-height: 1.55;
    padding: 10px 12px;
    border: 1px solid #e6e0d6;
    border-radius: 10px;
    background: #faf8f5;
  }
  .canvas {
    flex: 1;
    border: 1px solid #d4ccc0;
    border-radius: 12px;
    overflow: hidden;
    min-height: 185mm;
    background: #ffffff;
    -webkit-print-color-adjust: exact;
    print-color-adjust: exact;
  }
  .canvas--lined {
    background-image: repeating-linear-gradient(transparent, transparent 29px, #dce6f5 30px);
    background-size: 100% 30px;
  }
  .canvas--grid {
    background-image:
      linear-gradient(#e4eaf4 1px, transparent 1px),
      linear-gradient(90deg, #e4eaf4 1px, transparent 1px);
    background-size: 24px 24px;
  }
  .canvas svg { width: 100%; height: 100%; display: block; }
`;

/**
 * Exports an entire notebook (all pages, typed notes + vector drawings/text/stickers)
 * via a clean printable document so the user can save directly as PDF offline.
 */
export function downloadNotebookPdf(notebook: Notebook, pages: NotePage[]): void {
  const ordered = [...pages].sort((a, b) => a.createdAt.localeCompare(b.createdAt));
  const safeNotebookTitle = escapeHtml(notebook.title || 'Notebook');

  const pagesHtml = ordered
    .map((page, idx) => {
      const safeTitle = escapeHtml(page.title || `Page ${idx + 1}`);
      const safeText = escapeHtml(page.textContent || '').trim();
      const dateStr = new Date(page.updatedAt).toLocaleDateString(undefined, {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
      });
      return `<section class="sheet">
        <header class="sheet-head">
          <span class="nb-name">${safeNotebookTitle}</span>
          <span>Page ${idx + 1} of ${ordered.length} · ${escapeHtml(dateStr)}</span>
        </header>
        <h1 class="page-title">${safeTitle}</h1>
        ${safeText ? `<div class="page-text">${safeText}</div>` : ''}
        ${renderStrokesSvg(page.strokes, page.background)}
      </section>`;
    })
    .join('');

  const html = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <title>${safeNotebookTitle} — Little Learner</title>
  <style>${CANVAS_PRINT_STYLES}</style>
</head>
<body>${pagesHtml || `<p>No pages in ${safeNotebookTitle}.</p>`}</body>
</html>`;

  printHtmlAsPdf(html);
}

/** Exports a single Rough Work canvas sheet as a clean A4 printable PDF. */
export function downloadRoughWorkPdf(page: RoughWorkPage): void {
  const safeTitle = escapeHtml(page.title || 'Rough Work');
  const dateStr = new Date(page.updatedAt).toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });

  const html = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <title>${safeTitle} — Little Learner Rough Work</title>
  <style>${CANVAS_PRINT_STYLES}</style>
</head>
<body>
  <section class="sheet">
    <header class="sheet-head">
      <span class="nb-name">Rough Work · Little Learner</span>
      <span>${escapeHtml(dateStr)} · ${escapeHtml(page.background)}</span>
    </header>
    <h1 class="page-title">${safeTitle}</h1>
    ${renderStrokesSvg(page.strokes, page.background)}
  </section>
</body>
</html>`;

  printHtmlAsPdf(html);
}

/** Exports an IMO Exam Summary & complete Answer Key + Explanations as a printable PDF. */
export function downloadExamSummaryPdf(session: MathSession, sectionTitle: string): void {
  const grade = session.grade ?? 3;
  const totalMarks = session.totalMarks ?? session.questionCount;
  const earnedMarks = session.earnedMarks ?? session.correctCount;
  const pct = totalMarks > 0 ? Math.round((earnedMarks / totalMarks) * 100) : 0;
  const dateStr = new Date(session.completedAt ?? session.startedAt).toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });

  const safeSection = escapeHtml(sectionTitle);
  const records = session.records ?? [];

  const itemsHtml = records
    .map((rec, idx) => {
      const isCorrect = rec.selectedIndex === rec.correctIndex;
      const isSkipped = rec.selectedIndex === null;
      const statusText = isCorrect ? 'Correct' : isSkipped ? 'Not answered' : 'Incorrect';
      const statusClass = isCorrect ? 'badge--ok' : isSkipped ? 'badge--skip' : 'badge--wrong';

      const optionsHtml = rec.options
        .map((opt, i) => {
          const isAns = i === rec.correctIndex;
          const isPicked = i === rec.selectedIndex;
          return `<span class="opt${isAns ? ' opt--ans' : ''}${isPicked && !isAns ? ' opt--wrong' : ''}">(${OPTION_LETTERS[i]}) ${escapeHtml(opt)}</span>`;
        })
        .join('');

      return `<article class="q-card">
        <div class="q-head">
          <span class="q-meta">Q${idx + 1} · ${escapeHtml(rec.subtopic)} · ${rec.marks} ${rec.marks === 1 ? 'mark' : 'marks'}</span>
          <span class="badge ${statusClass}">${statusText}</span>
        </div>
        <p class="q-prompt">${escapeHtml(rec.prompt)}</p>
        <div class="q-opts">${optionsHtml}</div>
        <p class="q-ans">
          ${
            !isCorrect
              ? `<strong>Your answer:</strong> ${
                  isSkipped
                    ? 'Not answered'
                    : `(${OPTION_LETTERS[rec.selectedIndex!]}) ${escapeHtml(rec.options[rec.selectedIndex!])}`
                } &nbsp;|&nbsp; `
              : ''
          }
          <strong>Correct answer:</strong> (${OPTION_LETTERS[rec.correctIndex]}) ${escapeHtml(rec.options[rec.correctIndex])}
        </p>
        <p class="q-exp"><strong>Explanation:</strong> ${escapeHtml(rec.explanation)}</p>
      </article>`;
    })
    .join('');

  const html = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <title>IMO Grade ${grade} — ${safeSection} — Little Learner</title>
  <style>
    @page { size: A4; margin: 14mm; }
    * { box-sizing: border-box; }
    body {
      margin: 0;
      font-family: 'Plus Jakarta Sans', system-ui, -apple-system, sans-serif;
      color: #1e2433;
      background: #ffffff;
      font-size: 13px;
      line-height: 1.45;
    }
    .summary {
      border: 1.5px solid #cbd5e1;
      border-radius: 12px;
      padding: 14px 16px;
      margin-bottom: 16px;
      background: #f8fafc;
      -webkit-print-color-adjust: exact;
      print-color-adjust: exact;
    }
    .summary-top {
      display: flex;
      justify-content: space-between;
      font-size: 11.5px;
      color: #475569;
      margin-bottom: 4px;
    }
    .summary h1 { margin: 0; font-size: 20px; }
    .summary p { margin: 4px 0 0; color: #475569; }
    .q-card {
      border: 1px solid #e2e8f0;
      border-radius: 10px;
      padding: 10px 12px;
      margin-bottom: 10px;
      break-inside: avoid;
      page-break-inside: avoid;
    }
    .q-head {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 6px;
    }
    .q-meta { font-size: 11.5px; font-weight: 700; color: #4f6af5; }
    .badge {
      font-size: 11px;
      font-weight: 800;
      padding: 2px 8px;
      border-radius: 999px;
      -webkit-print-color-adjust: exact;
      print-color-adjust: exact;
    }
    .badge--ok { background: #dcfce7; color: #166534; }
    .badge--wrong { background: #fee2e2; color: #991b1b; }
    .badge--skip { background: #f1f5f9; color: #475569; }
    .q-prompt { margin: 0 0 6px; font-weight: 700; font-size: 13.5px; }
    .q-opts { display: grid; grid-template-columns: 1fr 1fr; gap: 4px 10px; margin-bottom: 6px; }
    .opt { padding: 3px 6px; border-radius: 6px; border: 1px solid #e2e8f0; font-size: 12px; }
    .opt--ans { background: #dcfce7; border-color: #86efac; font-weight: 700; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
    .opt--wrong { background: #fee2e2; border-color: #fca5a5; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
    .q-ans { margin: 0 0 4px; font-size: 12px; }
    .q-exp { margin: 0; font-size: 12px; color: #334155; background: #f8fafc; padding: 6px 8px; border-radius: 6px; }
  </style>
</head>
<body>
  <header class="summary">
    <div class="summary-top">
      <span><strong>Little Learner</strong> · SOF IMO Grade ${grade} · ${safeSection}</span>
      <span>${escapeHtml(dateStr)}</span>
    </div>
    <h1>Score: ${earnedMarks} / ${totalMarks} Marks (${pct}%)</h1>
    <p>${session.correctCount} of ${session.questionCount} questions answered correctly.</p>
  </header>
  ${itemsHtml || '<p>No question review records available for this session.</p>'}
</body>
</html>`;

  printHtmlAsPdf(html);
}

import { getDocument, GlobalWorkerOptions, type PDFDocumentProxy } from 'pdfjs-dist';
import pdfWorkerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url';

GlobalWorkerOptions.workerSrc = pdfWorkerUrl;

export const MAX_PDF_BYTES = 50 * 1024 * 1024; // 50 MB
export const MAX_PDF_PAGES = 30;
export const HIGH_RES_RENDER_SCALE = 2.0;
export const VISION_MAX_DIMENSION = 1400;
export const VISION_JPEG_QUALITY = 0.8;
export const DIAGRAM_PADDING_PX = 8;

export interface DownscaledPageImage {
  base64: string;
  mimeType: 'image/jpeg';
  width: number;
  height: number;
}

export interface CroppedDiagramBlob {
  blob: Blob;
  mimeType: 'image/webp' | 'image/jpeg';
  width: number;
  height: number;
}

export function disposeCanvas(canvas: HTMLCanvasElement | null | undefined): void {
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
  }
  canvas.width = 0;
  canvas.height = 0;
}

export interface OpenedPdfHandle {
  pdfDoc: PDFDocumentProxy;
  destroy: () => Promise<void>;
}

export async function openPdfFile(file: File): Promise<OpenedPdfHandle> {
  if (!file.name.toLowerCase().endsWith('.pdf') && file.type !== 'application/pdf') {
    throw new Error('Please choose a valid .pdf file.');
  }
  if (file.size > MAX_PDF_BYTES) {
    throw new Error('PDF file exceeds the 50 MB limit. Please split or compress the file first.');
  }

  const data = new Uint8Array(await file.arrayBuffer());
  const loadingTask = getDocument({ data });
  const pdfDoc = await loadingTask.promise;

  if (pdfDoc.numPages === 0) {
    await loadingTask.destroy();
    throw new Error('This PDF has no pages.');
  }
  if (pdfDoc.numPages > MAX_PDF_PAGES) {
    await loadingTask.destroy();
    throw new Error(
      `This PDF has ${pdfDoc.numPages} pages. Please upload a chapter of up to ${MAX_PDF_PAGES} pages.`,
    );
  }

  return {
    pdfDoc,
    destroy: async () => {
      await pdfDoc.cleanup().catch(() => undefined);
      await loadingTask.destroy().catch(() => undefined);
    },
  };
}

/**
 * Renders a single PDF page onto a fresh offscreen canvas at `scale: 2.0`,
 * explicitly honoring the PDF page's rotation metadata (`page.rotate`).
 * Callers MUST call `disposeCanvas(canvas)` in a `finally` block once done.
 */
export async function renderPageHighRes(
  pdfDoc: PDFDocumentProxy,
  pageNumber: number,
  scale = HIGH_RES_RENDER_SCALE,
): Promise<HTMLCanvasElement> {
  const page = await pdfDoc.getPage(pageNumber);
  try {
    const viewport = page.getViewport({ scale, rotation: page.rotate });
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(viewport.width));
    canvas.height = Math.max(1, Math.round(viewport.height));

    const ctx = canvas.getContext('2d', { alpha: false });
    if (!ctx) {
      disposeCanvas(canvas);
      throw new Error('Could not initialize 2D canvas context.');
    }

    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    await page.render({ canvas, canvasContext: ctx, viewport }).promise;
    return canvas;
  } finally {
    page.cleanup();
  }
}

/**
 * Downscales a high-res page canvas to a ~1400px JPEG (`0.80` quality) for
 * sending to the Multimodal Vision API, then immediately disposes the temporary canvas.
 */
export function downscaleCanvasToJpeg(
  sourceCanvas: HTMLCanvasElement,
  maxDimension = VISION_MAX_DIMENSION,
  quality = VISION_JPEG_QUALITY,
): DownscaledPageImage {
  const srcW = sourceCanvas.width;
  const srcH = sourceCanvas.height;
  const ratio = Math.min(1, maxDimension / Math.max(srcW, srcH));
  const targetW = Math.max(1, Math.round(srcW * ratio));
  const targetH = Math.max(1, Math.round(srcH * ratio));

  const tempCanvas = document.createElement('canvas');
  tempCanvas.width = targetW;
  tempCanvas.height = targetH;

  try {
    const ctx = tempCanvas.getContext('2d', { alpha: false });
    if (!ctx) throw new Error('Could not initialize downscale canvas context.');
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, targetW, targetH);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(sourceCanvas, 0, 0, targetW, targetH);

    const dataUrl = tempCanvas.toDataURL('image/jpeg', quality);
    const base64 = dataUrl.slice(dataUrl.indexOf(',') + 1);
    return {
      base64,
      mimeType: 'image/jpeg',
      width: targetW,
      height: targetH,
    };
  } finally {
    disposeCanvas(tempCanvas);
  }
}

function canvasToBlobAsync(
  canvas: HTMLCanvasElement,
  type: string,
  quality: number,
): Promise<Blob | null> {
  return new Promise((resolve) => {
    canvas.toBlob((blob) => resolve(blob), type, quality);
  });
}

/**
 * Crops a normalized `[ymin, xmin, ymax, xmax]` (0–1000) bounding box from a high-res
 * page canvas with clamped `8px` padding, encoding as WebP (`0.85`) with automatic
 * JPEG (`0.85`) fallback when Safari/WebKit silently falls back to `image/png`.
 */
export async function cropDiagramFromCanvas(
  sourceCanvas: HTMLCanvasElement,
  box2d: [number, number, number, number],
  paddingPx = DIAGRAM_PADDING_PX,
): Promise<CroppedDiagramBlob | null> {
  const [rawYMin, rawXMin, rawYMax, rawXMax] = box2d;
  const yMinNorm = Math.max(0, Math.min(1000, Math.min(rawYMin, rawYMax)));
  const yMaxNorm = Math.max(0, Math.min(1000, Math.max(rawYMin, rawYMax)));
  const xMinNorm = Math.max(0, Math.min(1000, Math.min(rawXMin, rawXMax)));
  const xMaxNorm = Math.max(0, Math.min(1000, Math.max(rawXMin, rawXMax)));

  const srcW = sourceCanvas.width;
  const srcH = sourceCanvas.height;

  const left = Math.max(0, Math.floor((xMinNorm / 1000) * srcW) - paddingPx);
  const top = Math.max(0, Math.floor((yMinNorm / 1000) * srcH) - paddingPx);
  const right = Math.min(srcW, Math.ceil((xMaxNorm / 1000) * srcW) + paddingPx);
  const bottom = Math.min(srcH, Math.ceil((yMaxNorm / 1000) * srcH) + paddingPx);

  const cropW = right - left;
  const cropH = bottom - top;
  if (cropW < 12 || cropH < 12) return null;

  const cropCanvas = document.createElement('canvas');
  cropCanvas.width = cropW;
  cropCanvas.height = cropH;

  try {
    const ctx = cropCanvas.getContext('2d', { alpha: false });
    if (!ctx) return null;
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, cropW, cropH);
    ctx.drawImage(sourceCanvas, left, top, cropW, cropH, 0, 0, cropW, cropH);

    // Try WebP first; fall back to JPEG if WebKit silently returns image/png
    let blob = await canvasToBlobAsync(cropCanvas, 'image/webp', 0.85);
    let mimeType: 'image/webp' | 'image/jpeg' = 'image/webp';

    if (!blob || blob.type !== 'image/webp') {
      blob = await canvasToBlobAsync(cropCanvas, 'image/jpeg', 0.85);
      mimeType = 'image/jpeg';
    }

    if (!blob) return null;
    return { blob, mimeType, width: cropW, height: cropH };
  } finally {
    disposeCanvas(cropCanvas);
  }
}

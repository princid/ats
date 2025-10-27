import { NextRequest, NextResponse } from 'next/server';
import { createRequire } from 'module';

// Ensure we run on the Node.js runtime (not Edge) since we need Buffer and Node APIs
export const runtime = 'nodejs';
// Disable caching of this route to avoid stale uploads during dev
export const dynamic = 'force-dynamic';

// Minimal, safe DOMMatrix polyfill for Node.js server environment.
// We use `globalThis` and loosen types to avoid TypeScript structural checks
// while still providing the small API surface that `pdf-parse`/pdfjs may call.
// Load runtime polyfill (plain JS) to avoid TypeScript lint/type issues.
const requireForPolyfill = createRequire(import.meta.url);
try {
  requireForPolyfill('./domMatrix-polyfill.js');
} catch (e) {
  // If polyfill cannot be loaded, continue — pdf-parse may still work in some environments.
  // We log to make debugging easier.
  console.warn('domMatrix-polyfill load failed:', (e && (e as Error).message) || e);
}

// Minimal, TS-safe DOMMatrix polyfill for Node runtime to satisfy pdfjs in server context
// Note: Only implements what's needed for basic viewport transforms.
/* eslint-disable @typescript-eslint/no-explicit-any */
if (typeof (globalThis as any).DOMMatrix === 'undefined') {
  (globalThis as any).DOMMatrix = class DOMMatrixPolyfill {
    m11: number; m12: number; m21: number; m22: number; m41: number; m42: number;
    constructor(init?: number[] | string) {
      let arr: number[] = [1, 0, 0, 1, 0, 0];
      if (typeof init === 'string') {
        const m = init.match(/matrix\((.+)\)/);
        if (m) arr = m[1].split(',').map(s => parseFloat(s.trim()));
      } else if (Array.isArray(init)) {
        arr = init as number[];
      }
      this.m11 = arr[0] ?? 1; this.m12 = arr[1] ?? 0;
      this.m21 = arr[2] ?? 0; this.m22 = arr[3] ?? 1;
      this.m41 = arr[4] ?? 0; this.m42 = arr[5] ?? 0;
    }
    transformPoint(point: { x: number; y: number }) {
      const x = point.x * this.m11 + point.y * this.m21 + this.m41;
      const y = point.x * this.m12 + point.y * this.m22 + this.m42;
      return { x, y };
    }
  } as any;
}
/* eslint-enable @typescript-eslint/no-explicit-any */

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const file = formData.get('pdf') as File;

    if (!file) {
      return NextResponse.json(
        { error: 'No file provided' },
        { status: 400 }
      );
    }

    if (file.type !== 'application/pdf') {
      return NextResponse.json(
        { error: 'File must be a PDF' },
        { status: 400 }
      );
    }

    // Check file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      return NextResponse.json(
        { error: 'File size must be less than 5MB' },
        { status: 400 }
      );
    }

    // Convert file to buffer
    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    // Use createRequire to import pdf-parse and resolve worker for pdfjs
    const require = createRequire(import.meta.url);
    const { PDFParse } = require('pdf-parse');
    // Configure pdfjs worker to a resolvable file to avoid dynamic import errors
    try {
      const workerSrc = require.resolve('pdfjs-dist/legacy/build/pdf.worker.mjs');
      PDFParse.setWorker(workerSrc);
    } catch {
      // Best-effort; if resolution fails, continue (pdfjs may still work without explicit worker)
    }

    // Convert buffer to Uint8Array as required by PDFParse
    const uint8Array = new Uint8Array(buffer);

    // Create parser instance
    const parser = new PDFParse({ data: uint8Array });

  // Load the PDF
    await parser.load();

  // Get text from all pages
    const text = await parser.getText();

  // Get info
    const info = await parser.getInfo();

    return NextResponse.json({
      text: text ?? '',
      pages: info?.pages ?? 0,
      info: info
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error';
    console.error('Error parsing PDF:', message);
    return NextResponse.json(
      { error: `Failed to parse PDF: ${message}` },
      { status: 500 }
    );
  }
}

# Paced Word Stream Reader

A browser-only speed reading app for PDFs.

Upload a PDF, extract text on-device, and read it in an RSVP-style stream showing **N words at a time** (1-5) at a configurable **words-per-minute (WPM)** pace.

## Tech Stack

- React
- TypeScript
- Vite
- TailwindCSS
- PDF.js (`pdfjs-dist`)

## Core Features

- PDF upload and full-document text extraction (all pages, in order)
- Text normalization with `text.replace(/\s+/g, ' ').trim()`
- Tokenization with whitespace splitting: `words = text.split(' ')`
- Reader playback engine using `setTimeout` (no `setInterval`)
- Adjustable:
  - WPM: `100-1200`
  - Chunk size: `1-5` words
- Controls:
  - Play / Pause
  - Reset
  - Rewind 10 chunks
  - Forward 10 chunks
  - Click-to-seek progress bar
- Keyboard shortcuts:
  - `Space` -> Play/Pause
  - `Left Arrow` -> Rewind 1 chunk
  - `Right Arrow` -> Forward 1 chunk
- Progress persistence per document using:
  - `documentId = file.name + file.size`
  - `localStorage.setItem(documentId, currentIndex)`
- Progress restore when reloading the same document
- Error state for non-readable PDFs:
  - `"This PDF contains no readable text."`

## Performance & Reliability

- Designed for very large PDFs (up to ~500,000 words)
- Uses React refs in timer logic to avoid stale closure bugs
- Cleans up timers on:
  - pause
  - settings change
  - unmount
- Uses drift-aware timeout scheduling to reduce timing drift over long sessions

## Project Structure

```text
src/
  components/
    Reader.tsx
    Controls.tsx
    Upload.tsx
  hooks/
    useReader.ts
  utils/
    pdfExtract.ts
    storage.ts
  App.tsx
  main.tsx
```

## Getting Started

### Prerequisites

- Node.js 18+ (recommended)
- npm

### Install

```bash
npm install
```

### Run Dev Server

```bash
npm run dev
```

Open the local Vite URL shown in your terminal.

### Production Build

```bash
npm run build
npm run preview
```

## How It Works

1. User selects a PDF file in the browser.
2. PDF.js loads the file and extracts text from each page.
3. Extracted text is normalized and split into words.
4. Reader displays `words.slice(currentIndex, currentIndex + chunkSize)`.
5. While playing, index advances by `chunkSize` every:
   - `stepMs = (chunkSize / wpm) * 60000`
6. Progress is continuously saved to localStorage for the current document.

## Privacy

- Fully client-side app
- No backend
- No file uploads
- No external storage of document content

## License

MIT (or your preferred license)

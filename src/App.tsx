import { useEffect, useState } from "react";
import Controls from "./components/Controls";
import Reader from "./components/Reader";
import Upload from "./components/Upload";
import { useReader } from "./hooks/useReader";

function App() {
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [fileName, setFileName] = useState("");

  const {
    words,
    currentIndex,
    chunkSize,
    wpm,
    isPlaying,
    progress,
    setChunkSize,
    setWpm,
    togglePlayPause,
    reset,
    seekToIndex,
    rewindChunks,
    forwardChunks,
    loadDocument,
  } = useReader();

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.target as HTMLElement | null)?.tagName === "INPUT") return;
      if ((event.target as HTMLElement | null)?.tagName === "TEXTAREA") return;
      if ((event.target as HTMLElement | null)?.tagName === "SELECT") return;

      if (event.code === "Space") {
        event.preventDefault();
        togglePlayPause();
      } else if (event.code === "ArrowLeft") {
        event.preventDefault();
        rewindChunks(1);
      } else if (event.code === "ArrowRight") {
        event.preventDefault();
        forwardChunks(1);
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [togglePlayPause, rewindChunks, forwardChunks]);

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-5xl flex-col gap-6 px-4 py-8">
      <header className="space-y-3">
        <h1 className="text-2xl font-bold sm:text-3xl">Paced Word Stream Reader</h1>
        <p className="text-sm text-slate-300">
          Upload a PDF and read it in timed word chunks. Keyboard: Space (play/pause), Left
          Arrow (rewind 1 chunk), Right Arrow (forward 1 chunk).
        </p>
        <Upload
          onLoaded={(nextWords, documentId, nextFileName) => {
            setFileName(nextFileName);
            loadDocument(nextWords, documentId);
          }}
          onError={setError}
          onLoadingChange={setLoading}
        />
        {fileName ? <p className="text-xs text-slate-400">Current document: {fileName}</p> : null}
        {loading ? <p className="text-sm text-cyan-300">Extracting text...</p> : null}
        {error ? <p className="text-sm text-rose-300">{error}</p> : null}
      </header>

      <Reader words={words} currentIndex={currentIndex} chunkSize={chunkSize} />

      <Controls
        hasWords={words.length > 0}
        isPlaying={isPlaying}
        wpm={wpm}
        chunkSize={chunkSize}
        currentIndex={currentIndex}
        totalWords={words.length}
        progress={progress}
        onTogglePlayPause={togglePlayPause}
        onReset={reset}
        onWpmChange={setWpm}
        onChunkSizeChange={setChunkSize}
        onRewind10={() => rewindChunks(10)}
        onForward10={() => forwardChunks(10)}
        onSeekPercent={(percent) => {
          if (words.length === 0) return;
          const next = Math.floor((Math.max(0, Math.min(100, percent)) / 100) * words.length);
          seekToIndex(next);
        }}
      />
    </main>
  );
}

export default App;

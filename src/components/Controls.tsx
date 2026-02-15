import { useMemo } from "react";

type ControlsProps = {
  hasWords: boolean;
  isPlaying: boolean;
  wpm: number;
  chunkSize: number;
  currentIndex: number;
  totalWords: number;
  progress: number;
  onTogglePlayPause: () => void;
  onReset: () => void;
  onWpmChange: (value: number) => void;
  onChunkSizeChange: (value: number) => void;
  onRewind10: () => void;
  onForward10: () => void;
  onSeekPercent: (percent: number) => void;
};

export default function Controls({
  hasWords,
  isPlaying,
  wpm,
  chunkSize,
  currentIndex,
  totalWords,
  progress,
  onTogglePlayPause,
  onReset,
  onWpmChange,
  onChunkSizeChange,
  onRewind10,
  onForward10,
  onSeekPercent,
}: ControlsProps) {
  const percentLabel = useMemo(() => `${progress.toFixed(1)}%`, [progress]);

  return (
    <section className="space-y-4 rounded-xl border border-slate-800 bg-slate-900/60 p-4">
      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={onTogglePlayPause}
          disabled={!hasWords}
          className="rounded-md bg-slate-100 px-4 py-2 text-sm font-semibold text-slate-900 disabled:cursor-not-allowed disabled:opacity-40"
        >
          {isPlaying ? "Pause" : "Play"}
        </button>
        <button
          type="button"
          onClick={onReset}
          disabled={!hasWords}
          className="rounded-md border border-slate-500 px-4 py-2 text-sm font-semibold text-slate-100 disabled:cursor-not-allowed disabled:opacity-40"
        >
          Reset
        </button>
        <button
          type="button"
          onClick={onRewind10}
          disabled={!hasWords}
          className="rounded-md border border-slate-500 px-4 py-2 text-sm font-semibold text-slate-100 disabled:cursor-not-allowed disabled:opacity-40"
        >
          Rewind 10
        </button>
        <button
          type="button"
          onClick={onForward10}
          disabled={!hasWords}
          className="rounded-md border border-slate-500 px-4 py-2 text-sm font-semibold text-slate-100 disabled:cursor-not-allowed disabled:opacity-40"
        >
          Forward 10
        </button>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <label className="space-y-2 text-sm">
          <span className="block text-slate-300">WPM</span>
          <input
            type="range"
            min={100}
            max={1200}
            value={wpm}
            onChange={(e) => onWpmChange(Number(e.target.value))}
            className="w-full"
          />
        </label>
        <label className="space-y-2 text-sm">
          <span className="block text-slate-300">WPM (numeric)</span>
          <input
            type="number"
            min={100}
            max={1200}
            value={wpm}
            onChange={(e) => onWpmChange(Number(e.target.value))}
            className="w-full rounded-md border border-slate-700 bg-slate-950 px-3 py-2 text-slate-100"
          />
        </label>
        <label className="space-y-2 text-sm">
          <span className="block text-slate-300">Chunk Size</span>
          <select
            value={chunkSize}
            onChange={(e) => onChunkSizeChange(Number(e.target.value))}
            className="w-full rounded-md border border-slate-700 bg-slate-950 px-3 py-2 text-slate-100"
          >
            {[1, 2, 3, 4, 5].map((value) => (
              <option key={value} value={value}>
                {value}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div>
        <button
          type="button"
          onClick={(e) => {
            const rect = e.currentTarget.getBoundingClientRect();
            const percent = ((e.clientX - rect.left) / rect.width) * 100;
            onSeekPercent(percent);
          }}
          disabled={!hasWords}
          className="h-3 w-full overflow-hidden rounded-full bg-slate-800 disabled:cursor-not-allowed"
          aria-label="Seek progress"
        >
          <div
            className="h-full rounded-full bg-cyan-400 transition-[width] duration-75"
            style={{ width: `${Math.max(0, Math.min(100, progress))}%` }}
          />
        </button>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 text-sm text-slate-300">
        <span>
          Index: {currentIndex} / {Math.max(totalWords - 1, 0)}
        </span>
        <span>Total words: {totalWords}</span>
        <span>Complete: {percentLabel}</span>
      </div>
    </section>
  );
}

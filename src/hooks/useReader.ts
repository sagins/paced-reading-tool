import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { loadProgress, saveProgress } from "../utils/storage";

const MIN_WPM = 100;
const MAX_WPM = 1200;
const MIN_CHUNK = 1;
const MAX_CHUNK = 5;

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

export function useReader() {
  const [words, setWords] = useState<string[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [chunkSize, setChunkSize] = useState(1);
  const [wpm, setWpm] = useState(400);
  const [isPlaying, setIsPlaying] = useState(false);
  const [documentId, setDocumentId] = useState("");

  const timerRef = useRef<number | null>(null);
  const expectedAtRef = useRef<number>(0);

  const currentIndexRef = useRef(currentIndex);
  const chunkSizeRef = useRef(chunkSize);
  const wpmRef = useRef(wpm);
  const isPlayingRef = useRef(isPlaying);
  const wordsLenRef = useRef(words.length);

  useEffect(() => {
    currentIndexRef.current = currentIndex;
  }, [currentIndex]);

  useEffect(() => {
    chunkSizeRef.current = chunkSize;
  }, [chunkSize]);

  useEffect(() => {
    wpmRef.current = wpm;
  }, [wpm]);

  useEffect(() => {
    isPlayingRef.current = isPlaying;
  }, [isPlaying]);

  useEffect(() => {
    wordsLenRef.current = words.length;
  }, [words.length]);

  const stepMs = useMemo(() => (chunkSize / wpm) * 60000, [chunkSize, wpm]);

  const clearTimer = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const pause = useCallback(() => {
    setIsPlaying(false);
  }, []);

  const play = useCallback(() => {
    if (wordsLenRef.current === 0) return;
    setIsPlaying(true);
  }, []);

  const togglePlayPause = useCallback(() => {
    setIsPlaying((prev) => {
      if (!prev && wordsLenRef.current === 0) return false;
      return !prev;
    });
  }, []);

  const reset = useCallback(() => {
    clearTimer();
    setIsPlaying(false);
    setCurrentIndex(0);
  }, [clearTimer]);

  const seekToIndex = useCallback((nextIndex: number) => {
    const len = wordsLenRef.current;
    if (len === 0) return;
    const safe = clamp(Math.floor(nextIndex), 0, len - 1);
    setCurrentIndex(safe);
  }, []);

  const moveByChunks = useCallback((chunks: number) => {
    const delta = chunks * chunkSizeRef.current;
    seekToIndex(currentIndexRef.current + delta);
  }, [seekToIndex]);

  const rewindChunks = useCallback((chunks: number) => {
    moveByChunks(-Math.abs(chunks));
  }, [moveByChunks]);

  const forwardChunks = useCallback((chunks: number) => {
    moveByChunks(Math.abs(chunks));
  }, [moveByChunks]);

  const setChunk = useCallback((value: number) => {
    setChunkSize(clamp(Math.floor(value), MIN_CHUNK, MAX_CHUNK));
  }, []);

  const setWpmSafe = useCallback((value: number) => {
    if (!Number.isFinite(value)) return;
    setWpm(clamp(Math.floor(value), MIN_WPM, MAX_WPM));
  }, []);

  const loadDocument = useCallback((nextWords: string[], nextDocumentId: string) => {
    clearTimer();
    setIsPlaying(false);
    setDocumentId(nextDocumentId);
    setWords(nextWords);
    if (nextWords.length === 0) {
      setCurrentIndex(0);
      return;
    }
    const restored = clamp(loadProgress(nextDocumentId), 0, nextWords.length - 1);
    setCurrentIndex(restored);
  }, [clearTimer]);

  useEffect(() => {
    if (!documentId || words.length === 0) return;
    saveProgress(documentId, currentIndex);
  }, [documentId, words.length, currentIndex]);

  useEffect(() => {
    clearTimer();
    if (!isPlaying || words.length === 0) return;

    const scheduleNext = (delayMs: number) => {
      timerRef.current = window.setTimeout(() => {
        if (!isPlayingRef.current) return;

        const len = wordsLenRef.current;
        const chunk = chunkSizeRef.current;
        const next = currentIndexRef.current + chunk;
        if (next >= len) {
          setCurrentIndex(Math.max(len - chunk, 0));
          setIsPlaying(false);
          return;
        }

        setCurrentIndex(next);
        expectedAtRef.current += (chunkSizeRef.current / wpmRef.current) * 60000;
        const drift = performance.now() - expectedAtRef.current;
        const nextDelay = Math.max(
          0,
          (chunkSizeRef.current / wpmRef.current) * 60000 - drift
        );
        scheduleNext(nextDelay);
      }, delayMs);
    };

    expectedAtRef.current = performance.now() + stepMs;
    scheduleNext(stepMs);

    return clearTimer;
  }, [isPlaying, stepMs, words.length, clearTimer]);

  useEffect(() => clearTimer, [clearTimer]);

  const progress =
    words.length === 0
      ? 0
      : currentIndex >= Math.max(words.length - chunkSize, 0)
        ? 100
        : (currentIndex / words.length) * 100;

  return {
    words,
    currentIndex,
    chunkSize,
    wpm,
    isPlaying,
    documentId,
    stepMs,
    progress,
    setChunkSize: setChunk,
    setWpm: setWpmSafe,
    play,
    pause,
    togglePlayPause,
    reset,
    seekToIndex,
    rewindChunks,
    forwardChunks,
    loadDocument,
  };
}

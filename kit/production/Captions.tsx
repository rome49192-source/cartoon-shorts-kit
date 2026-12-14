// KIT · PRODUCTION CAPTIONS: word-by-word Shorts subtitles driven by Word[] timings.
// Automatically groups words into punchy 2-4 word chunks and stays inside the vertical 9:16 Shorts safe zone.
// Pass `enabled={false}` when rendering a clean pass for `checkers/flaw_scan.py`.
import React, { useMemo } from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import type { Word } from "../character/motion";

export interface CaptionsProps {
  words: Word[];
  /** Disable captions for clean renders (`flaw_scan.py` or multi-language master video). */
  enabled?: boolean;
  /** Maximum words per on-screen chunk (default: 3). */
  wordsPerChunk?: number;
  /** Gap in frames that forces a new subtitle chunk (default: 10 frames = 0.33s). */
  pauseSplitFrames?: number;
  /** Distance from bottom edge in px at 1080x1920 (default: 520, safely above Shorts UI). */
  bottomPx?: number;
  /** Highlight colour for the active spoken word (default: "#FFE14A"). */
  accentColor?: string;
}

type Chunk = { words: Word[]; f0: number; f1: number };

function buildChunks(words: Word[], wordsPerChunk: number, pauseSplitFrames: number): Chunk[] {
  const chunks: Chunk[] = [];
  let cur: Word[] = [];
  for (let i = 0; i < words.length; i++) {
    const w = words[i];
    const prev = cur[cur.length - 1];
    const gap = prev ? w.f0 - prev.f1 : 0;
    const prevEndsSentence = prev ? /[.!?]$/.test(prev.t) : false;
    if (cur.length > 0 && (cur.length >= wordsPerChunk || gap >= pauseSplitFrames || prevEndsSentence)) {
      chunks.push({ words: cur, f0: cur[0].f0, f1: cur[cur.length - 1].f1 });
      cur = [];
    }
    cur.push(w);
  }
  if (cur.length > 0) chunks.push({ words: cur, f0: cur[0].f0, f1: cur[cur.length - 1].f1 });
  return chunks;
}

export const Captions: React.FC<CaptionsProps> = ({
  words,
  enabled = true,
  wordsPerChunk = 3,
  pauseSplitFrames = 10,
  bottomPx = 520,
  accentColor = "#FFE14A",
}) => {
  const F = useCurrentFrame();
  const chunks = useMemo(() => buildChunks(words, wordsPerChunk, pauseSplitFrames), [words, wordsPerChunk, pauseSplitFrames]);
  if (!enabled || chunks.length === 0) return null;

  const active = chunks.find((c) => F >= c.f0 - 2 && F < c.f1 + 6);
  if (!active) return null;

  return (
    <AbsoluteFill style={{ justifyContent: "flex-end", alignItems: "center", paddingBottom: bottomPx, pointerEvents: "none" }}>
      <div
        style={{
          maxWidth: 920,
          padding: "0 48px",
          textAlign: "center",
          fontFamily: "Poppins, 'Arial Black', Arial, sans-serif",
          fontSize: 78,
          lineHeight: 1.14,
          fontWeight: 900,
          textTransform: "uppercase",
          letterSpacing: "0.01em",
        }}
      >
        {active.words.map((w, i) => {
          const isCurrent = F >= w.f0 && F < w.f1 + 2;
          const isSpoken = F >= w.f0;
          return (
            <span
              key={`${w.f0}-${i}`}
              style={{
                display: "inline-block",
                margin: "0 10px",
                color: isCurrent ? accentColor : isSpoken ? "#FFFFFF" : "rgba(255,255,255,0.55)",
                transform: isCurrent ? "scale(1.09)" : "scale(1)",
                WebkitTextStroke: "4px #1B120C",
                paintOrder: "stroke fill",
                textShadow: "0 6px 0 rgba(20, 12, 8, 0.85)",
              }}
            >
              {w.t}
            </span>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

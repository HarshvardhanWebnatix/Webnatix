/*
From Uiverse.io by dexter-st - https://uiverse.io/dexter-st/bright-lizard-8
MIT License, Copyright (c) dexter-st
*/

interface AiOrbLoaderProps {
  /** Animated label displayed across the glowing orb. Defaults to "Generating". */
  label?: string;
  /** Visual diameter in pixels (internally scales the 180px Uiverse orb cleanly). */
  sizePx?: number;
  /** Use larger, higher-legibility letter sizing when scaled down as a compact button. */
  compactText?: boolean;
  className?: string;
}

export function AiOrbLoader({
  label = "Generating",
  sizePx = 180,
  compactText = false,
  className = "",
}: AiOrbLoaderProps) {
  const scale = sizePx / 180;
  const letters = Array.from(label);

  return (
    <span
      className={`webnatix-ai-orb-stage ${className}`}
      style={{ width: sizePx, height: sizePx }}
      aria-hidden="true"
    >
      <span
        className={`webnatix-ai-orb-wrapper ${compactText ? "webnatix-ai-orb-wrapper-compact" : ""}`}
        style={scale !== 1 ? { transform: `scale(${scale})` } : undefined}
      >
        {letters.map((char, idx) => (
          <span
            key={idx}
            className={`webnatix-ai-orb-letter ${char === " " ? "webnatix-ai-orb-letter-space" : ""}`}
            style={{ animationDelay: `${idx * 0.1}s` }}
          >
            {char === " " ? "\u00A0" : char}
          </span>
        ))}
        <span className="webnatix-ai-orb-ring" />
      </span>
    </span>
  );
}

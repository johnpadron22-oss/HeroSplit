import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface CharacterEmblemProps {
  slug: string;
  name: string;
  className?: string;
}

/**
 * One-color character marks, drawn on a 200×200 grid in currentColor.
 * Original artwork: angular shapes and slanted cuts that match the H app icon.
 * Eyes and gaps are cut-outs (evenodd), so any background shows through.
 */
const EMBLEMS: Record<string, ReactNode> = {
  "night-acrobat": (
    <>
      <path d="M64 0 56 66M132 0 124 66" stroke="currentColor" strokeWidth="5" />
      <path d="M40 62h102v11H40z" />
      <path d="M68 70 80 116M114 70 110 114" stroke="currentColor" strokeWidth="13" />
      <circle cx="94" cy="94" r="12" />
      <path d="M72 112 119 110 109 150 91 152z" />
      <path d="M92 148 108 144 150 158 194 142 156 176 100 166z" />
      <path d="M91 148 107 158 86 184 34 190 72 170z" />
    </>
  ),
  "agile-climber": (
    <>
      <path d="M240 0V210H196L172 160 182 118 150 88 164 54 112 34 104 0z" />
      <path d="M126 40 100 92M156 98 108 112" stroke="currentColor" strokeWidth="13" />
      <circle cx="82" cy="78" r="13" />
      <path d="M78 96 114 90 108 140 80 144z" />
      <path d="M80 140 106 134 138 128 168 140 162 152 136 144 100 160z" />
      <path d="M80 138 102 148 78 166 60 196 44 192 62 156z" />
    </>
  ),
  "night-detective": (
    <>
      <path d="M60 72 70 26 98 36 128 22 142 66z" />
      <path d="M14 92 58 80 144 74 188 58 156 94 62 104z" />
      <path
        fillRule="evenodd"
        d="M62 112 140 104 136 134 103 164 72 138zM70 119 93 127 74 129zM134 114 109 125 130 125z"
      />
      <path d="M34 196 26 116 58 144 98 180 96 196zM168 196 178 106 148 140 106 180 104 196z" />
    </>
  ),
  "solar-sentinel": (
    <>
      <path d="M94 8 108 8 112 46 90 46zM40 26 52 18 76 50 60 62zM150 18 162 26 142 62 126 50zM4 74 10 60 48 76 42 94zM190 60 196 74 158 94 152 76z" />
      <path
        fillRule="evenodd"
        d="M101 56 138 72 142 118 122 148 80 148 60 118 64 72zM74 96 96 102 96 110 76 106zM128 96 106 102 106 110 126 106zM96 116h10v32H96z"
      />
      <path d="M16 196 26 146 54 130 74 156 96 164 86 196zM100 196 110 164 128 156 148 130 176 146 186 196z" />
    </>
  ),
  "banished-prince": (
    <>
      <path d="M28 146 14 62 58 102 94 22 108 66 76 146z" />
      <path d="M90 146 118 74 140 102 188 58 174 146z" />
      <path d="M30 157h42l-9 25H34zM86 157h86l-4 25H77z" />
    </>
  ),
  "shield-soldier": (
    <path
      fillRule="evenodd"
      d="M100 22 C149 22 178 53 178 96 C178 139 149 167 100 185 C51 167 22 139 22 96 C22 53 51 22 100 22Z M100 54 L113 90 151 100 113 110 100 148 87 110 49 100 87 90Z"
    />
  ),
  "feral-brawler": (
    <>
      <path d="M150 28 C154 40 146 58 116 102 C92 138 76 156 62 172 C68 154 74 138 98 104 C126 60 144 40 150 28Z" transform="translate(-46 8)" />
      <path d="M150 28 C154 40 146 58 116 102 C92 138 76 156 62 172 C68 154 74 138 98 104 C126 60 144 40 150 28Z" />
      <path d="M150 28 C154 40 146 58 116 102 C92 138 76 156 62 172 C68 154 74 138 98 104 C126 60 144 40 150 28Z" transform="translate(46 -8)" />
    </>
  ),
};

/** Character mark for a workout; characters without artwork yet get their initial. */
export function CharacterEmblem({ slug, name, className }: CharacterEmblemProps) {
  return (
    <svg viewBox="0 0 200 200" fill="currentColor" overflow="visible" aria-hidden="true" className={className}>
      {EMBLEMS[slug] ?? (
        <text
          x="100"
          y="178"
          textAnchor="middle"
          transform="skewX(-10) translate(26 0)"
          className="font-poster font-extrabold"
          fontSize="216"
        >
          {name.trim().charAt(0).toUpperCase()}
        </text>
      )}
    </svg>
  );
}

interface EmblemPanelProps extends CharacterEmblemProps {
  /** Accent token, e.g. "var(--hero)". */
  accent: string;
  emblemClassName?: string;
  children?: ReactNode;
}

/** Ink emblem panel: flat accent, halftone, one character mark, slanted edge. */
export function EmblemPanel({ slug, name, accent, className, emblemClassName, children }: EmblemPanelProps) {
  return (
    <div
      className={cn("relative shrink-0 text-background", className)}
      style={{ background: `hsl(${accent})`, clipPath: "polygon(0 0, 100% 0, 100% 80%, 0 100%)" }}
    >
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-50"
        style={{
          backgroundImage: "radial-gradient(hsl(var(--background)) 2.6px, transparent 3px)",
          backgroundSize: "11px 11px",
          WebkitMaskImage: "linear-gradient(200deg, transparent 45%, #000)",
          maskImage: "linear-gradient(200deg, transparent 45%, #000)",
        }}
      />
      <CharacterEmblem slug={slug} name={name} className={cn("pointer-events-none absolute top-0", emblemClassName)} />
      {children}
    </div>
  );
}

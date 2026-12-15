import * as React from "react";

/*
Avatar (Rollover, direction A: geometric).
Flat shapes, no outlines, soft blush. The choice set is limited on purpose
so every avatar looks consistent across devices: male or female, 5 skin
tones (older saves may hold s3 or s5, which still render), 3 hair styles each, 5 hair colours, blush on or off, and none,
beanie or glasses. No facial hair.
*/

export type AvatarBody = "male" | "female";
export type AvatarHair = "buzz" | "side_part" | "afro" | "long" | "short" | "bangs";
export type AvatarHairColour = "black" | "brown" | "auburn" | "blonde" | "grey";
export type AvatarAccessory = "none" | "beanie" | "glasses";
export type AvatarSkin = "s1" | "s2" | "s3" | "s4" | "s5" | "s6" | "s7";

export interface AvatarConfig {
  body: AvatarBody;
  skin: AvatarSkin;
  hair: AvatarHair;
  hair_colour: AvatarHairColour;
  blush: boolean;
  accessory: AvatarAccessory;
}

export const DEFAULT_AVATAR: AvatarConfig = {
  body: "male",
  skin: "s4",
  hair: "side_part",
  hair_colour: "brown",
  blush: true,
  accessory: "none",
};

export const SKIN_TONES: Record<AvatarSkin, string> = {
  s1: "#f6d8c6",
  s2: "#efc0a4",
  s3: "#e2a283",
  s4: "#c98666",
  s5: "#a6694c",
  s6: "#7e4b34",
  s7: "#583423",
};

/** The tones offered in the picker. s3 and s5 stay in SKIN_TONES so older saves still render. */
export const SKIN_CHOICES: AvatarSkin[] = ["s1", "s2", "s4", "s6", "s7"];

export const HAIR_COLOURS: Record<AvatarHairColour, string> = {
  black: "#2b2220",
  brown: "#5b3a29",
  auburn: "#a3482c",
  blonde: "#d8b26c",
  grey: "#9d9b96",
};

export const HAIR_BY_BODY: Record<AvatarBody, { id: AvatarHair; label: string }[]> = {
  male: [
    { id: "buzz", label: "Buzz cut" },
    { id: "side_part", label: "Side part" },
    { id: "afro", label: "Afro" },
  ],
  female: [
    { id: "long", label: "Long" },
    { id: "short", label: "Short" },
    { id: "bangs", label: "Bangs" },
  ],
};

const INK = "#1c1c1c";
const CORAL = "#ff6467";

/** Hair drawn behind the head (long styles and the afro). */
function HairBack({ hair, colour }: { hair: AvatarHair; colour: string }) {
  switch (hair) {
    case "afro":
      return <circle cx="60" cy="50" r="33" fill={colour} />;
    case "long":
      return <path d="M31 60 Q29 23 60 23 Q91 23 89 60 L91 100 L29 100 Z" fill={colour} />;
    case "short":
      return <path d="M32 62 Q30 25 60 25 Q90 25 88 62 L88 82 Q60 88 32 82 Z" fill={colour} />;
    case "bangs":
      return <path d="M32 60 Q30 25 60 25 Q90 25 88 60 L89 92 L31 92 Z" fill={colour} />;
    default:
      return null;
  }
}

/** Hair drawn over the top of the head. */
function HairFront({ hair, colour }: { hair: AvatarHair; colour: string }) {
  switch (hair) {
    case "buzz":
      // Arcs follow the head's own curve (r24 at 60,58) so the hair sits on it.
      return <path d="M35.5 58 A24.5 24.5 0 0 1 84.5 58 Q83 46 60 43 Q37 46 35.5 58 Z" fill={colour} />;
    case "side_part":
      return (
        <path
          d="M35 59 A25 25 0 0 1 85 59 Q83 48 76 44 Q64 47 52 41 Q44 38 41 45 Q37 51 35 59 Z"
          fill={colour}
        />
      );
    case "afro":
      return <path d="M36 52 Q38 34 60 33 Q82 34 84 52 Q74 44 60 44 Q46 44 36 52 Z" fill={colour} />;
    case "long":
    case "short":
      return <path d="M35 56 Q36 30 60 30 Q84 30 85 56 Q78 40 62 39 Q58 46 48 48 Q40 50 35 56 Z" fill={colour} />;
    case "bangs":
      return <path d="M35 52 Q35 29 60 29 Q85 29 85 52 L85 53 Q60 49 35 53 Z" fill={colour} />;
    default:
      return null;
  }
}

export interface AvatarProps extends React.SVGProps<SVGSVGElement> {
  config: AvatarConfig;
  /** Tile colour behind the avatar. */
  background?: string;
  shirt?: string;
  title?: string;
}

export function Avatar({ config, background = "#b8b0f4", shirt = "#d4f36b", title, ...props }: AvatarProps) {
  const skin = SKIN_TONES[config.skin] ?? SKIN_TONES.s3;
  const hair = HAIR_COLOURS[config.hair_colour] ?? HAIR_COLOURS.brown;
  const titleId = React.useId();
  return (
    <svg
      viewBox="0 0 120 120"
      role="img"
      aria-labelledby={title ? titleId : undefined}
      aria-hidden={title ? undefined : true}
      {...props}
    >
      {title && <title id={titleId}>{title}</title>}
      <rect width="120" height="120" rx="34" fill={background} />
      <HairBack hair={config.hair} colour={hair} />
      {/* shoulders and neck */}
      <path d="M22 120 Q22 94 60 94 Q98 94 98 120 Z" fill={shirt} />
      <rect x="52" y="76" width="16" height="22" rx="8" fill={skin} />
      <rect x="52" y="76" width="16" height="22" rx="8" fill={INK} opacity="0.12" />
      {/* head */}
      <rect x="36" y="34" width="48" height="52" rx="24" fill={skin} />
      <HairFront hair={config.hair} colour={hair} />
      {/* sheen on the hair */}
      {config.accessory !== "beanie" && (
        <path d="M47 38.5 Q53 35 61 35.5" fill="none" stroke="#ffffff" strokeOpacity="0.35" strokeWidth="2.4" strokeLinecap="round" />
      )}
      {/* face */}
      <ellipse cx="50.5" cy="62" rx="2.6" ry="3.6" fill={INK} />
      <ellipse cx="69.5" cy="62" rx="2.6" ry="3.6" fill={INK} />
      <path d="M53.5 72 Q60 77 66.5 72" fill="none" stroke={INK} strokeWidth="2.4" strokeLinecap="round" />
      {config.blush && (
        <>
          <circle cx="44.5" cy="69" r="4" fill={CORAL} opacity="0.35" />
          <circle cx="75.5" cy="69" r="4" fill={CORAL} opacity="0.35" />
        </>
      )}
      {config.accessory === "glasses" && (
        <g fill="none" stroke={INK} strokeWidth="2.4">
          <circle cx="50.5" cy="62" r="7" />
          <circle cx="69.5" cy="62" r="7" />
          <path d="M57.5 62 L62.5 62 M43.5 61 L37 59 M76.5 61 L83 59" strokeLinecap="round" />
        </g>
      )}
      {config.accessory === "beanie" && (
        <g>
          <path d="M33 52 Q33 21 60 21 Q87 21 87 52 Z" fill={CORAL} />
          <rect x="31" y="46" width="58" height="11" rx="5.5" fill="#d9494c" />
          <circle cx="60" cy="19" r="6" fill="#d9494c" />
          <path d="M45 30 Q52 25 61 25" fill="none" stroke="#ffffff" strokeOpacity="0.35" strokeWidth="2.4" strokeLinecap="round" />
        </g>
      )}
    </svg>
  );
}

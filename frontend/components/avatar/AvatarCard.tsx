import { cn } from "@/lib/utils";
import { Avatar, type AvatarConfig } from "./Avatar";

/*
AvatarCard: the user's avatar on a collectible card. Everyone starts with a
real Spark card on day one (endowed progress), with the four frames and the
level that unlocks each shown underneath, so the next step is visible.
*/

export const FRAMES = [
  { id: "spark", label: "Spark", level: 1, swatch: "bg-night" },
  { id: "glow", label: "Glow", level: 4, swatch: "bg-lavender" },
  { id: "blaze", label: "Blaze", level: 8, swatch: "bg-lime" },
  { id: "legend", label: "Legend", level: 15, swatch: "bg-gradient-to-br from-lime via-lavender to-coral" },
];

export function AvatarCard({
  config,
  name,
  className,
}: {
  config: AvatarConfig;
  name: string;
  className?: string;
}) {
  return (
    <div className={cn("flex flex-col gap-4", className)}>
      <figure className="flex w-full max-w-[260px] flex-col gap-4 rounded-[32px] bg-night p-4 text-on-night">
        <div className="flex items-center justify-between px-1 font-mono text-[11px] uppercase tracking-[0.12em] text-on-night-muted">
          <span>Rollover</span>
          <span className="rounded-full bg-surface px-2.5 py-0.5 font-display text-[11px] font-semibold text-ink">Spark</span>
        </div>
        <div className="overflow-hidden rounded-[24px] ring-2 ring-on-night">
          <Avatar config={config} className="block h-auto w-full" title={`${name || "Your"} avatar`} />
        </div>
        <figcaption className="flex flex-col gap-2 px-1">
          <span className="font-display text-title">{name || "Your name"}</span>
          <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-on-night-muted">Level 1 · 0 XP</span>
          <span className="h-1.5 w-full overflow-hidden rounded-full bg-night-raised" aria-hidden="true">
            <span className="block h-full w-[4%] rounded-full bg-lime" />
          </span>
          <span className="text-caption font-normal text-on-night-muted">First check-in: +50 XP</span>
        </figcaption>
      </figure>
      <ul aria-label="Card frames you can unlock" className="flex flex-wrap gap-2">
        {FRAMES.map((f) => (
          <li key={f.id} className="flex items-center gap-2 rounded-full bg-surface-sunken py-1 pl-1 pr-3 text-caption font-normal text-ink">
            <span className={cn("size-5 rounded-full", f.swatch)} aria-hidden="true" />
            {f.label} <span className="text-ink-muted">Lv {f.level}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

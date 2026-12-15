import { cn } from "@/lib/utils";
import { Avatar, type AvatarConfig } from "./Avatar";

/*
AvatarCard: the user's avatar on a collectible card, as others see it (for
example on a leaderboard). Level and XP live on the profile, not the card.
Frames and backgrounds are unlocked later and change the card's look.
*/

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
    <figure className={cn("flex w-full max-w-[260px] flex-col gap-4 rounded-[32px] bg-night p-4 text-on-night", className)}>
      <div className="px-1 font-mono text-[11px] uppercase tracking-[0.12em] text-on-night-muted">Rollover</div>
      <div className="overflow-hidden rounded-[24px] ring-2 ring-on-night">
        <Avatar config={config} className="block h-auto w-full" title={`${name || "Your"} avatar`} />
      </div>
      <figcaption className="px-1 pb-1 font-display text-title">{name || "Your name"}</figcaption>
    </figure>
  );
}

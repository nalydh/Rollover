/**
 * Rollover wordmark. Uses the official logo files in /public/brand.
 * "reverse" is the light-on-dark version for night/zinc-950 backgrounds.
 */
export default function RolloverLogo({
  variant = "default",
  height = 22,
  className = "",
}: {
  variant?: "default" | "reverse";
  height?: number;
  className?: string;
}) {
  const src = variant === "reverse" ? "/brand/rollover-logo-reverse.svg" : "/brand/rollover-logo.svg";
  // Logo artwork is 343 x 78.
  const width = Math.round((height * 343) / 78);
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={src} alt="Rollover" width={width} height={height} className={className} />;
}

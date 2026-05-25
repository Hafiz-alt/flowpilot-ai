import { cn } from "@/lib/utils";

type BrandMarkProps = {
  className?: string;
  framed?: boolean;
  size?: "sm" | "md" | "lg";
};

type BrandLogoProps = BrandMarkProps & {
  compact?: boolean;
  showTagline?: boolean;
};

const markSizes = {
  sm: "size-8 rounded-lg",
  md: "size-11 rounded-xl",
  lg: "size-14 rounded-2xl",
};

export function BrandMark({
  className,
  framed = true,
  size = "md",
}: BrandMarkProps) {
  return (
    <span
      className={cn(
        "relative inline-flex shrink-0 items-center justify-center",
        markSizes[size],
        framed &&
          "border border-white/10 bg-slate-950/75 shadow-lg shadow-cyan-500/15 ring-1 ring-white/[0.03]",
        className,
      )}
    >
      <svg viewBox="0 0 72 72" className="h-[84%] w-[84%]" aria-hidden="true">
        <defs>
          <linearGradient
            id="flowpilot-mark-ribbon"
            x1="26"
            y1="10"
            x2="30"
            y2="61"
            gradientUnits="userSpaceOnUse"
          >
            <stop stopColor="#4168FF" />
            <stop offset="0.5" stopColor="#208CFC" />
            <stop offset="1" stopColor="#09D8ED" />
          </linearGradient>
          <linearGradient
            id="flowpilot-mark-speed"
            x1="3"
            y1="35"
            x2="21"
            y2="35"
            gradientUnits="userSpaceOnUse"
          >
            <stop stopColor="#0BD4EE" />
            <stop offset="1" stopColor="#3574FE" />
          </linearGradient>
          <linearGradient
            id="flowpilot-mark-arrow"
            x1="33"
            y1="47"
            x2="48"
            y2="60"
            gradientUnits="userSpaceOnUse"
          >
            <stop stopColor="#08D7EB" />
            <stop offset="1" stopColor="#06B9EA" />
          </linearGradient>
        </defs>
        <path
          d="M3 32.5c0-1.4 1.1-2.5 2.5-2.5h11c1.4 0 2.5 1.1 2.5 2.5S17.9 35 16.5 35h-11A2.5 2.5 0 0 1 3 32.5Zm-3 9C0 40.1 1.1 39 2.5 39H15a2.5 2.5 0 0 1 0 5H2.5A2.5 2.5 0 0 1 0 41.5Zm6 9C6 49.1 7.1 48 8.5 48h7a2.5 2.5 0 0 1 0 5h-7A2.5 2.5 0 0 1 6 50.5Z"
          fill="url(#flowpilot-mark-speed)"
        />
        <path
          d="M20.6 59.5c-1.4 0-2.2-1.1-1.9-2.5l8.1-35.1c1.4-6.2 6.9-10.6 13.2-10.6h27.1c-.8 7.2-6.5 12.2-13.8 12.2H41.8c-2.2 0-4 1.5-4.5 3.6l-2.1 9.1h24.1C58 42.9 52.6 47 45.8 47H32.7l-1.1 4.8c-1 4.5-5 7.7-9.6 7.7h-1.4Z"
          fill="url(#flowpilot-mark-ribbon)"
        />
        <path
          d="m36.5 51.2 18.7-6.7-3.7 17.9-15-11.2Z"
          fill="url(#flowpilot-mark-arrow)"
        />
      </svg>
    </span>
  );
}

export function BrandLogo({
  className,
  compact = false,
  framed = true,
  showTagline = true,
  size = "md",
}: BrandLogoProps) {
  return (
    <span className={cn("inline-flex items-center gap-3", className)}>
      <BrandMark framed={framed} size={size} />
      {!compact && (
        <span>
          <span className="block whitespace-nowrap font-semibold tracking-tight text-foreground">
            FlowPilot{" "}
            <span className="bg-gradient-to-r from-blue-400 to-cyan-300 bg-clip-text text-transparent">
              AI
            </span>
          </span>
          {showTagline && (
            <span className="block whitespace-nowrap text-[11px] uppercase tracking-[0.18em] text-muted-foreground">
              Intelligent workflow
            </span>
          )}
        </span>
      )}
    </span>
  );
}

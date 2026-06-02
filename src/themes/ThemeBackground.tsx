import { useState } from 'react';
import type { RoomTheme } from '../types';
import { useThemeId } from '../context/ThemeProvider';
import { detectBackgroundKind } from '../utils/backgroundMedia';
import { CustomMediaBackground } from './CustomMediaBackground';
import { OfficialThemeVideo } from './OfficialThemeVideo';

type Props = {
  theme?: RoomTheme;
  /** Room custom URL (Firebase Storage or direct link). */
  customBackgroundUrl?: string | null;
};

export function ThemeBackground({ theme: themeOverride, customBackgroundUrl }: Props = {}) {
  const ctxTheme = useThemeId();
  const theme: RoomTheme =
    themeOverride ?? (ctxTheme === 'custom' ? 'cafe' : ctxTheme);
  const hasCustom = Boolean(customBackgroundUrl?.trim());
  const customKind = hasCustom ? detectBackgroundKind(customBackgroundUrl!) : null;
  const [officialFailed, setOfficialFailed] = useState(false);
  const showOfficial = !hasCustom && !officialFailed;
  const showCssArt = !hasCustom && officialFailed;

  return (
    <div className="theme-bg pointer-events-none fixed inset-0 z-0 overflow-hidden" aria-hidden>
      {hasCustom && customKind && (
        <CustomMediaBackground url={customBackgroundUrl!} kind={customKind} />
      )}

      {showOfficial && (
        <OfficialThemeVideo theme={theme} onFailed={() => setOfficialFailed(true)} />
      )}

      <div
        className={`bg-mesh bg-mesh-${theme} ${hasCustom || showOfficial ? 'bg-mesh-custom' : ''}`}
      />
      <div className="bg-vignette" />
      <div className="bg-grain" />

      {showCssArt && theme === 'rainy' && <RainScene />}
      {showCssArt && theme === 'cafe' && <CafeScene />}
      {showCssArt && theme === 'night' && <NightScene />}
      {showCssArt && theme === 'zen' && <ZenScene />}
    </div>
  );
}

function RainScene() {
  return (
    <>
      <ForestSilhouette className="text-emerald-950/90" />
      <div className="rain-fog absolute inset-x-0 bottom-0 h-2/5 bg-gradient-to-t from-emerald-950/50 via-teal-900/20 to-transparent" />
      <div className="rain-container rain-layer-near absolute inset-0">
        {Array.from({ length: 35 }).map((_, i) => (
          <span
            key={`n-${i}`}
            className="raindrop raindrop-near absolute w-px bg-gradient-to-b from-transparent via-white/50 to-white/20"
            style={{
              left: `${(i * 2.9) % 100}%`,
              height: `${14 + (i % 4) * 4}px`,
              animationDelay: `${(i % 12) * 0.12}s`,
              animationDuration: `${0.55 + (i % 4) * 0.08}s`,
            }}
          />
        ))}
      </div>
      <div className="rain-container rain-layer-far absolute inset-0 opacity-40">
        {Array.from({ length: 45 }).map((_, i) => (
          <span
            key={`f-${i}`}
            className="raindrop raindrop-far absolute h-6 w-px bg-gradient-to-b from-transparent via-white/25 to-transparent"
            style={{
              left: `${(i * 2.2 + 5) % 100}%`,
              animationDelay: `${(i % 15) * 0.18}s`,
              animationDuration: `${1 + (i % 6) * 0.12}s`,
            }}
          />
        ))}
      </div>
      <div className="lightning-flash" />
    </>
  );
}

function CafeScene() {
  return (
    <>
      <div className="cafe-window-glow absolute -right-8 top-0 h-full w-1/2 bg-gradient-to-l from-amber-300/25 via-amber-200/10 to-transparent" />
      <div className="absolute inset-0">
        {Array.from({ length: 18 }).map((_, i) => (
          <span
            key={i}
            className="bokeh-orb absolute rounded-full bg-amber-200/40 blur-3xl"
            style={{
              width: `${50 + (i % 5) * 35}px`,
              height: `${50 + (i % 5) * 35}px`,
              left: `${(i * 11) % 95}%`,
              top: `${(i * 19) % 85}%`,
              animationDelay: `${i * 0.5}s`,
            }}
          />
        ))}
      </div>
      <div className="cafe-steam absolute bottom-[18%] left-[12%] h-24 w-16 opacity-50" />
      <div className="cafe-steam cafe-steam-2 absolute bottom-[22%] left-[28%] h-20 w-12 opacity-40" />
      <div className="string-lights absolute inset-x-0 top-[8%] flex justify-around px-[8%]">
        {Array.from({ length: 14 }).map((_, i) => (
          <span
            key={i}
            className="string-light h-2 w-2 rounded-full"
            style={{ animationDelay: `${i * 0.35}s` }}
          />
        ))}
      </div>
    </>
  );
}

function NightScene() {
  return (
    <>
      <div className="aurora-band aurora-1" />
      <div className="aurora-band aurora-2" />
      <div className="moon-glow absolute right-[12%] top-[10%] h-24 w-24 rounded-full bg-indigo-100/15 blur-2xl" />
      <div className="moon absolute right-[14%] top-[12%] h-14 w-14 rounded-full bg-gradient-to-br from-indigo-50/90 to-indigo-200/40 shadow-[0_0_40px_rgba(200,190,255,0.35)]" />
      <div className="absolute inset-0">
        {Array.from({ length: 80 }).map((_, i) => (
          <span
            key={i}
            className={`star absolute rounded-full bg-white ${i % 7 === 0 ? 'h-1.5 w-1.5' : i % 3 === 0 ? 'h-0.5 w-0.5' : 'h-1 w-1'}`}
            style={{
              left: `${(i * 7.3) % 100}%`,
              top: `${(i * 11.1) % 88}%`,
              animationDelay: `${(i % 10) * 0.35}s`,
              animationDuration: `${2 + (i % 5) * 0.6}s`,
            }}
          />
        ))}
      </div>
      <div className="shooting-star" />
    </>
  );
}

function ZenScene() {
  return (
    <>
      <ZenHills />
      <svg
        className="zen-ripple absolute left-1/2 top-[58%] h-[100vmin] w-[100vmin] -translate-x-1/2 -translate-y-1/2 text-stone-600/30"
        viewBox="0 0 200 200"
      >
        {[0, 1, 2, 3].map((i) => (
          <circle
            key={i}
            cx="100"
            cy="100"
            r="25"
            fill="none"
            stroke="currentColor"
            strokeWidth="0.6"
            className={`zen-ripple-ring zen-ripple-ring-${i + 1}`}
          />
        ))}
      </svg>
      <div className="absolute inset-0">
        {Array.from({ length: 16 }).map((_, i) => (
          <span
            key={i}
            className="zen-petal absolute h-2 w-3 rounded-full bg-rose-300/50"
            style={{
              left: `${(i * 13) % 100}%`,
              animationDelay: `${i * 1.2}s`,
              animationDuration: `${14 + (i % 4) * 2}s`,
            }}
          />
        ))}
      </div>
    </>
  );
}

function ForestSilhouette({ className }: { className?: string }) {
  return (
    <svg
      className={`absolute bottom-0 left-0 w-full ${className}`}
      viewBox="0 0 1200 120"
      preserveAspectRatio="none"
      aria-hidden
    >
      <path
        fill="currentColor"
        d="M0,120 L0,70 Q80,40 160,65 T320,55 T480,75 T640,50 T800,68 T960,45 T1120,60 T1200,52 L1200,120 Z"
      />
      <path
        fill="currentColor"
        opacity="0.7"
        d="M0,120 L0,85 Q120,60 240,78 T480,72 T720,88 T960,70 T1200,82 L1200,120 Z"
      />
    </svg>
  );
}

function ZenHills() {
  return (
    <svg
      className="absolute bottom-0 left-0 w-full text-stone-500/25"
      viewBox="0 0 1200 100"
      preserveAspectRatio="none"
      aria-hidden
    >
      <path fill="currentColor" d="M0,100 L0,55 Q200,20 400,50 T800,40 T1200,55 L1200,100 Z" />
    </svg>
  );
}

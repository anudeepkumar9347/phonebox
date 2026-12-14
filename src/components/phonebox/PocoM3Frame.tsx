import React from 'react';

interface PocoM3FrameProps {
  orientation: 'portrait' | 'landscape';
  showSafeAreas?: boolean;
  brightness?: number; // 45..100
  theme: 'light' | 'dark';
  children: React.ReactNode;
}

export const PocoM3Frame: React.FC<PocoM3FrameProps> = ({
  orientation,
  showSafeAreas = false,
  brightness = 100,
  theme,
  children,
}) => {
  const isPortrait = orientation === 'portrait';

  return (
    <div className="relative flex flex-col items-center justify-center select-none">
      {/* Outer POCO M3 Chassis (pure matte black hardware) */}
      <div
        className={`relative bg-[#111111] shadow-2xl ring-1 ring-white/15 transition-all duration-300 ${
          isPortrait
            ? 'w-full max-w-[388px] rounded-[34px] p-[9px] pb-[18px]'
            : 'w-full max-w-[820px] rounded-[34px] p-[9px] pr-[18px]'
        }`}
      >
        {/* Physical Side Buttons */}
        {isPortrait ? (
          <>
            <div className="absolute top-[116px] -right-[3px] h-14 w-[3px] rounded-r bg-neutral-700" />
            <div className="absolute top-[188px] -right-[3px] h-10 w-[3px] rounded-r bg-neutral-700" />
          </>
        ) : (
          <>
            <div className="absolute -top-[3px] left-[132px] h-[3px] w-14 rounded-t bg-neutral-700" />
            <div className="absolute -top-[3px] left-[202px] h-[3px] w-10 rounded-t bg-neutral-700" />
          </>
        )}

        {/* Inner Display Panel (19.5:9 Aspect Ratio: 1080 x 2340) */}
        <div
          className={`relative overflow-hidden rounded-[26px] transition-colors duration-200 ${
            isPortrait ? 'aspect-[1080/2340] w-full' : 'aspect-[2340/1080] w-full'
          } ${theme === 'dark' ? 'bg-[#171C24] text-[#F4F6F9]' : 'bg-[#F2F2F7] text-[#17191D]'}`}
        >
          {/* Waterdrop Notch */}
          {isPortrait ? (
            <div
              className="pointer-events-none absolute top-0 left-1/2 z-40 flex h-[22px] w-[54px] -translate-x-1/2 items-center justify-center rounded-b-[16px] bg-[#111111]"
              aria-hidden="true"
            >
              <div className="h-2.5 w-2.5 rounded-full bg-[#050505] ring-1 ring-neutral-700/70" />
            </div>
          ) : (
            <div
              className="pointer-events-none absolute top-1/2 left-0 z-40 flex h-[54px] w-[22px] -translate-y-1/2 items-center justify-center rounded-r-[16px] bg-[#111111]"
              aria-hidden="true"
            >
              <div className="h-2.5 w-2.5 rounded-full bg-[#050505] ring-1 ring-neutral-700/70" />
            </div>
          )}

          {/* Screen Content */}
          <div
            className="relative h-full w-full overflow-hidden"
            style={{ filter: `brightness(${Math.max(45, brightness)}%)` }}
          >
            {children}
          </div>

          {/* Optional Safe-Area & Hardware Spec Blueprint Overlay */}
          {showSafeAreas && (
            <div className="pointer-events-none absolute inset-0 z-50">
              {isPortrait ? (
                <>
                  <div className="absolute top-0 right-0 left-0 flex h-[30px] items-end justify-between border-b border-dashed border-[#00C878] bg-[#00C878]/15 px-3 pb-0.5 font-mono text-[9px] font-semibold text-[#00C878]">
                    <span>Notch Safe Area</span>
                    <span>32dp / 88px</span>
                  </div>
                  <div className="absolute right-0 bottom-0 left-0 flex h-[22px] items-center justify-between border-t border-dashed border-[#FFCC00] bg-[#FFCC00]/15 px-3 font-mono text-[9px] font-semibold text-[#FFCC00]">
                    <span>Lomiri Gesture / Chin</span>
                    <span>24dp / 66px</span>
                  </div>
                </>
              ) : (
                <>
                  <div className="absolute top-0 bottom-0 left-0 flex w-[28px] flex-col items-center justify-between border-r border-dashed border-[#00C878] bg-[#00C878]/15 py-3 font-mono text-[8px] font-semibold text-[#00C878]">
                    <span className="[writing-mode:vertical-rl]">Notch 32dp</span>
                  </div>
                  <div className="absolute top-0 right-0 bottom-0 flex w-[20px] flex-col items-center justify-center border-l border-dashed border-[#FFCC00] bg-[#FFCC00]/15 font-mono text-[8px] font-semibold text-[#FFCC00]">
                    <span className="[writing-mode:vertical-rl]">Chin 24dp</span>
                  </div>
                </>
              )}
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 rounded-lg border border-white/25 bg-black/90 px-3 py-1.5 text-center font-mono text-[10px] text-white">
                {isPortrait ? '393 × 851 dp (1080 × 2340 px)' : '851 × 393 dp (2340 × 1080 px)'}
                <div>19.5:9 · 60 Hz · Adreno 610</div>
              </div>
            </div>
          )}
        </div>

        {/* Lower Chin Indicator on Chassis */}
        {isPortrait ? (
          <div className="mt-1.5 flex items-center justify-center">
            <span className="h-[3px] w-10 rounded-full bg-neutral-700" />
          </div>
        ) : (
          <div className="absolute top-1/2 right-1.5 -translate-y-1/2">
            <span className="block h-10 w-[3px] rounded-full bg-neutral-700" />
          </div>
        )}
      </div>

      {/* Desk Stand Shadow in Landscape */}
      {!isPortrait && (
        <div className="mt-2 flex flex-col items-center">
          <div className="h-2.5 w-64 rounded-b-xl bg-neutral-300 dark:bg-[#1C1C1E]" />
          <div className="h-1.5 w-80 rounded-full bg-black/25 blur-[2px] dark:bg-black/70" />
        </div>
      )}
    </div>
  );
};

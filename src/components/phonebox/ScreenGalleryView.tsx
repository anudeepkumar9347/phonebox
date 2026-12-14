import React from 'react';
import {
  ORBITNAS_API_ENDPOINTS,
  PHONEBOX_PALETTE_TOKENS,
  POCO_M3_SPECS,
} from '../../data/phoneboxData';
import { MobileScreenId } from './PhoneModeScreens';

interface ScreenGalleryViewProps {
  onJumpToPortraitScreen: (screen: MobileScreenId) => void;
  onJumpToDeskMode: () => void;
  onJumpToControlCentre: () => void;
}

export const ScreenGalleryView: React.FC<ScreenGalleryViewProps> = ({
  onJumpToPortraitScreen,
  onJumpToDeskMode,
  onJumpToControlCentre,
}) => {
  const screenCatalog: {
    code: string;
    name: string;
    mode: string;
    summary: string;
    elements: string[];
    action: () => void;
    actionLabel: string;
  }[] = [
    {
      code: 'Screen A',
      name: 'Home / Phone Mode',
      mode: 'Portrait · 1080 × 2340',
      summary: 'Normal Ubuntu Touch smartphone experience with iOS 10 Today NAS module and standard mobile app icons.',
      elements: ['iOS 10 Today OrbitNAS widget', 'Phone, Messages & client shortcuts', 'Top pull-down Control Centre handle'],
      action: () => onJumpToPortraitScreen('home'),
      actionLabel: 'Inspect Portrait Home',
    },
    {
      code: 'Screen B',
      name: 'Desk Dashboard (Multi-Face)',
      mode: 'Landscape · 2340 × 1080',
      summary: 'Transforms on a table stand into 4 switchable Desk faces: Ops Telemetry, Sonora Music Player, Nightstand Focus Timer, and SMART Drives & Clients.',
      elements: ['Sonora FLAC & Movies Desk Player', 'Nightstand Clock + Focus Timer', 'Ops CPU/RAM/Net & SMART Drives'],
      action: onJumpToDeskMode,
      actionLabel: 'Inspect Desk Mode',
    },
    {
      code: 'Screen C',
      name: 'Top-Pull Control Centre',
      mode: 'Light & Black Frosted Overlay',
      summary: 'Pulls down from the top edge with 2 iOS 10 Control Centre pages: System/NAS controls and Media Now Playing.',
      elements: ['Circular connectivity toggles', 'Brightness, Volume & Light/Dark pill', 'Sonora & Movies media page'],
      action: onJumpToControlCentre,
      actionLabel: 'Pull Down Control Centre',
    },
    {
      code: 'Screen D',
      name: 'NAS Overview',
      mode: 'Portrait · Phonebox App',
      summary: 'Detailed OrbitNAS monitoring for Acer Ubuntu Server LTS with Drive, Sonora, and Movies client health.',
      elements: ['Server identity & route latency', 'CPU & Memory meters', 'Drive, Sonora & Movies status rows'],
      action: () => onJumpToPortraitScreen('nas_overview'),
      actionLabel: 'Inspect Overview',
    },
    {
      code: 'Screen E',
      name: 'Storage Health',
      mode: 'Portrait · Phonebox App',
      summary: 'Authoritative server-reported NVMe, HDD, and MergerFS pool capacities with mount and SMART status.',
      elements: ['OrbitPool MergerFS (12 TB)', 'NVMe App Drive (500 GB)', 'Mount state (rw) & drive temps'],
      action: () => onJumpToPortraitScreen('nas_storage'),
      actionLabel: 'Inspect Storage',
    },
    {
      code: 'Screen F & G',
      name: 'Services & iOS 10 Settings',
      mode: 'Portrait · Phonebox App',
      summary: 'Service logs & restart confirmation alongside iOS 10 grouped Settings with green switches and failover diagnostics.',
      elements: ['iOS 10 green pill toggles', 'LAN -> Tailscale failover test', 'Black (#000000) & Light (#F2F2F7)'],
      action: () => onJumpToPortraitScreen('nas_settings'),
      actionLabel: 'Inspect Settings',
    },
  ];

  return (
    <div className="space-y-8">
      <section className="space-y-4">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-black dark:text-white">
            Phonebox Screen Architecture &amp; iOS 10 Modules
          </h2>
          <p className="text-xs text-[#626161] dark:text-[#A4A3A3]">
            Complete black (#000000) or crisp light (#F2F2F7 / #FFFFFF) contrast — zero grey-blue shades
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {screenCatalog.map((item) => (
            <div
              key={item.code}
              className="flex flex-col justify-between rounded-2xl border border-[#D1D1D6] bg-white p-5 dark:border-[#2C2C2E] dark:bg-[#1C1C1E]"
            >
              <div>
                <div className="text-xs font-medium text-[#626161] dark:text-[#A4A3A3]">
                  {item.code} · {item.mode}
                </div>
                <h3 className="mt-1 text-base font-bold text-black dark:text-white">
                  {item.name}
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-[#626161] dark:text-[#A4A3A3]">
                  {item.summary}
                </p>
                <ul className="mt-3 space-y-1 border-t border-[#E5E5EA] pt-3 text-[11px] text-[#626161] dark:border-[#2C2C2E] dark:text-[#A4A3A3]">
                  {item.elements.map((el) => (
                    <li key={el}>· {el}</li>
                  ))}
                </ul>
              </div>
              <button
                onClick={item.action}
                className="mt-4 w-full rounded-xl bg-black py-2 text-xs font-semibold text-white transition-opacity hover:opacity-85 dark:bg-white dark:text-black"
              >
                {item.actionLabel}
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* POCO M3 Hardware Spec & API Contract */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <section className="rounded-2xl border border-[#D1D1D6] bg-white p-5 dark:border-[#2C2C2E] dark:bg-[#1C1C1E]">
          <h3 className="mb-4 text-sm font-bold text-black dark:text-white">
            Target Hardware Specification — POCO M3 (citrus)
          </h3>
          <div className="divide-y divide-[#E5E5EA] text-xs dark:divide-[#2C2C2E]">
            {POCO_M3_SPECS.map((row) => (
              <div key={row.label} className="py-2.5">
                <div className="flex items-center justify-between gap-4">
                  <span className="text-[#626161] dark:text-[#A4A3A3]">{row.label}</span>
                  <span className="font-mono font-semibold text-black dark:text-white">
                    {row.value}
                  </span>
                </div>
                <div className="mt-0.5 text-[11px] text-[#7D7C7C]">{row.detail}</div>
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-2xl border border-[#D1D1D6] bg-white p-5 dark:border-[#2C2C2E] dark:bg-[#1C1C1E]">
          <h3 className="mb-4 text-sm font-bold text-black dark:text-white">
            OrbitNAS REST API Contract &amp; Failover Order
          </h3>
          <div className="divide-y divide-[#E5E5EA] text-xs dark:divide-[#2C2C2E]">
            {ORBITNAS_API_ENDPOINTS.map((ep) => (
              <div key={ep.path} className="flex items-center justify-between gap-3 py-2.5">
                <span className="font-mono font-semibold text-[#0788F9]">
                  {ep.method} {ep.path}
                </span>
                <span className="text-right text-[#626161] dark:text-[#A4A3A3]">
                  {ep.responsibility}
                </span>
              </div>
            ))}
          </div>
          <div className="mt-4 rounded-xl bg-[#F2F2F7] p-3 text-xs text-[#626161] dark:bg-[#000000] dark:text-[#A4A3A3]">
            Route selection: 1. Probe LAN endpoint → 2. Fallback to Tailscale MagicDNS → 3. Surface explicit stale-data notice if both fail.
          </div>
        </section>
      </div>

      {/* High-Contrast Black / Light Palette Tokens */}
      <section className="rounded-2xl border border-[#D1D1D6] bg-white p-5 dark:border-[#2C2C2E] dark:bg-[#1C1C1E]">
        <h3 className="mb-4 text-sm font-bold text-black dark:text-white">
          High-Contrast Colour System (Complete Black &amp; Crisp Light)
        </h3>
        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {(
            [
              ['Dark Mode (Complete Black)', PHONEBOX_PALETTE_TOKENS.dark],
              ['Light Mode (iOS 10 Light)', PHONEBOX_PALETTE_TOKENS.light],
              ['Ecosystem Accent Tokens', PHONEBOX_PALETTE_TOKENS.appAccents],
            ] as const
          ).map(([title, list]) => (
            <div key={title} className="space-y-2.5">
              <div className="text-xs font-semibold text-[#626161] dark:text-[#A4A3A3]">
                {title}
              </div>
              <div className="space-y-2">
                {list.map((c) => (
                  <div key={c.token} className="flex items-center gap-3 text-xs">
                    <span
                      className="h-6 w-6 shrink-0 rounded-md border border-[#D1D1D6] dark:border-[#2C2C2E]"
                      style={{ backgroundColor: c.hex }}
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between">
                        <span className="font-semibold text-black dark:text-white">
                          {c.token}
                        </span>
                        <span className="font-mono text-[11px] text-[#7D7C7C]">{c.hex}</span>
                      </div>
                      <div className="truncate text-[11px] text-[#626161] dark:text-[#A4A3A3]">
                        {c.purpose}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};

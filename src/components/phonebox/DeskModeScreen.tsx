import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  ArrowDown,
  ArrowUp,
  ChevronDown,
  Clock,
  Cpu,
  Disc,
  Film,
  HardDrive,
  Moon,
  Pause,
  Play,
  Power,
  RefreshCw,
  Repeat,
  RotateCcw,
  Server,
  ShieldCheck,
  Shuffle,
  SkipBack,
  SkipForward,
  Smartphone,
  Speaker,
  Sun,
  Volume2,
  Wifi,
  X,
} from 'lucide-react';
import {
  ACTIVE_CLIENT_SESSIONS,
  AUDIO_OUTPUT_TARGETS,
  ConnectionRoute,
  DESK_MEDIA_TRACKS,
  NasAlert,
  NasServiceItem,
  StorageVolume,
} from '../../data/phoneboxData';
import { Ios10ControlCentre } from './Ios10ControlCentre';

export type DeskFaceId = 'telemetry' | 'music' | 'nightstand' | 'storage';

interface DeskModeScreenProps {
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  route: ConnectionRoute;
  onCycleRoute: () => void;
  cpuPct: number;
  ramUsedGb: number;
  ramTotalGb: number;
  netDownMbps: number;
  netUpMbps: number;
  cpuHistory: number[];
  netHistory: number[];
  volumes: StorageVolume[];
  services: NasServiceItem[];
  alerts: NasAlert[];
  lastUpdated: string;
  brightness: number;
  onChangeBrightness: (v: number) => void;
  volume: number;
  onChangeVolume: (v: number) => void;
  mediaPlaying: boolean;
  onToggleMediaPlaying: () => void;
  onSetMediaPlaying: (playing: boolean) => void;
  trackIndex: number;
  onSelectTrack: (idx: number) => void;
  trackProgressSec: number;
  onSeekTrack: (sec: number) => void;
  activeFace: DeskFaceId;
  onChangeFace: (face: DeskFaceId) => void;
  onRefresh: () => void;
  onRestartService: (id: string) => void;
  onExitDeskMode: () => void;
}

const formatDuration = (totalSec: number) => {
  const hrs = Math.floor(totalSec / 3600);
  const mins = Math.floor((totalSec % 3600) / 60);
  const secs = Math.floor(totalSec % 60);
  if (hrs > 0) {
    return `${hrs}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  }
  return `${mins}:${String(secs).padStart(2, '0')}`;
};

export const DeskModeScreen: React.FC<DeskModeScreenProps> = ({
  theme,
  onToggleTheme,
  route,
  onCycleRoute,
  cpuPct,
  ramUsedGb,
  ramTotalGb,
  netDownMbps,
  netUpMbps,
  cpuHistory,
  netHistory,
  volumes,
  services,
  alerts,
  lastUpdated,
  brightness,
  onChangeBrightness,
  volume,
  onChangeVolume,
  mediaPlaying,
  onToggleMediaPlaying,
  onSetMediaPlaying,
  trackIndex,
  onSelectTrack,
  trackProgressSec,
  onSeekTrack,
  activeFace,
  onChangeFace,
  onRefresh,
  onRestartService,
  onExitDeskMode,
}) => {
  const [ambientMode, setAmbientMode] = useState(false);
  const [deskControlOpen, setDeskControlOpen] = useState(false);
  const [inspectService, setInspectService] = useState<NasServiceItem | null>(null);
  const [confirmRestartId, setConfirmRestartId] = useState<string | null>(null);

  // Music Player local preferences
  const [shuffleOn, setShuffleOn] = useState(false);
  const [repeatMode, setRepeatMode] = useState<'off' | 'all' | 'one'>('all');
  const [outputIndex, setOutputIndex] = useState(1);

  // Nightstand Focus Timer state
  const [focusPresetMin, setFocusPresetMin] = useState<25 | 15 | 5>(25);
  const [focusRemainingSec, setFocusRemainingSec] = useState(25 * 60);
  const [focusRunning, setFocusRunning] = useState(false);
  const [pairFocusWithMusic, setPairFocusWithMusic] = useState(true);
  const [muteAlertsInFocus, setMuteAlertsInFocus] = useState(true);

  // Storage / Server remote action state
  const [serverActionMsg, setServerActionMsg] = useState<string | null>(null);
  const [confirmReboot, setConfirmReboot] = useState(false);

  useEffect(() => {
    if (!focusRunning) return;
    const timer = setInterval(() => {
      setFocusRemainingSec((prev) => {
        if (prev <= 1) {
          setFocusRunning(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [focusRunning]);

  const isDark = theme === 'dark';
  const pool = volumes[0];
  const nvme = volumes[1];
  const ramPct = Math.round((ramUsedGb / ramTotalGb) * 100);
  const poolPct = Math.round((pool.usedGb / pool.totalGb) * 100);
  const nvmePct = Math.round((nvme.usedGb / nvme.totalGb) * 100);
  const currentTrack = DESK_MEDIA_TRACKS[trackIndex] ?? DESK_MEDIA_TRACKS[0];

  // Pure complete black (#000000 + #1C1C1E) or iOS 10 light (#F2F2F7 + #FFFFFF)
  const bgClass = isDark ? 'bg-[#000000] text-[#FFFFFF]' : 'bg-[#F2F2F7] text-[#000000]';
  const cardClass = isDark
    ? 'bg-[#1C1C1E] border-[#2C2C2E]'
    : 'bg-[#FFFFFF] border-[#D1D1D6]';
  const headerStrip = isDark ? 'bg-[#2C2C2E]/65' : 'bg-[#E5E5EA]/75';
  const subSurface = isDark ? 'bg-[#2C2C2E]' : 'bg-[#E5E5EA]';
  const mutedText = isDark ? 'text-[#A4A3A3]' : 'text-[#626161]';
  const dividerClass = isDark ? 'border-[#2C2C2E]' : 'border-[#D1D1D6]';

  const buildPolyline = (data: number[], maxVal: number) => {
    const w = 140;
    const h = 36;
    return data
      .map((v, i) => {
        const x = (i / Math.max(data.length - 1, 1)) * w;
        const y = h - (Math.min(v, maxVal) / maxVal) * (h - 6) - 3;
        return `${x.toFixed(1)},${y.toFixed(1)}`;
      })
      .join(' ');
  };

  const handleToggleFocus = () => {
    const next = !focusRunning;
    setFocusRunning(next);
    if (next && pairFocusWithMusic && !mediaPlaying) {
      onSetMediaPlaying(true);
    }
  };

  const handleSelectFocusPreset = (min: 25 | 15 | 5) => {
    setFocusPresetMin(min);
    setFocusRunning(false);
    setFocusRemainingSec(min * 60);
  };

  const renderIos10Switch = (checked: boolean, onChange: () => void, label: string) => (
    <button
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={onChange}
      className={`relative h-[20px] w-[36px] shrink-0 rounded-full transition-colors ${
        checked ? 'bg-[#34C759]' : isDark ? 'bg-[#3A3A3C]' : 'bg-[#D1D1D6]'
      }`}
    >
      <span
        className={`absolute top-[2px] h-[16px] w-[16px] rounded-full bg-white shadow-sm transition-transform ${
          checked ? 'left-[18px]' : 'left-[2px]'
        }`}
      />
    </button>
  );

  if (ambientMode) {
    return (
      <div
        onClick={() => setAmbientMode(false)}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => e.key === 'Enter' && setAmbientMode(false)}
        className="flex h-full w-full cursor-pointer flex-col justify-between bg-[#000000] py-5 pr-7 pl-9 text-[#FFFFFF]"
      >
        <div className="flex items-center justify-between text-[11px] text-[#A4A3A3]">
          <span>OrbitNAS Ambient Desk Display</span>
          <span>Tap anywhere to wake controls</span>
        </div>

        <div className="flex items-end justify-between gap-8">
          <div>
            <div className="font-display text-7xl font-normal tracking-tight tabular-nums">
              14:25
            </div>
            <div className="mt-1 text-sm text-[#A4A3A3]">Saturday, 12 December 2026</div>
          </div>

          <div className="space-y-2 text-right font-mono text-xs tabular-nums">
            <div className="font-sans text-sm font-medium">
              {route === 'lan'
                ? 'Connected · LAN (192.168.1.42)'
                : route === 'tailscale'
                ? 'Connected · Tailscale Mesh'
                : 'NAS Offline · Cached 14:21'}
            </div>
            <div className="text-[#A4A3A3]">
              CPU {cpuPct.toFixed(1)}% · RAM {ramUsedGb.toFixed(1)}/{ramTotalGb} GB · Pool {poolPct}%
            </div>
            {mediaPlaying && (
              <div className="text-[#FB0808]">
                Playing: {currentTrack.title} — {currentTrack.artist}
              </div>
            )}
            {alerts[0] && !muteAlertsInFocus && (
              <div className="text-[#FFCC00]">Notice: {alerts[0].title}</div>
            )}
          </div>
        </div>

        <div className="flex items-center justify-between border-t border-[#2C2C2E] pt-2.5 text-[11px] text-[#7D7C7C]">
          <span>Acer Ubuntu Server · 11/12 Docker healthy</span>
          <span>60 Hz low-redraw idle view</span>
        </div>
      </div>
    );
  }

  return (
    <div className={`relative flex h-full w-full flex-col pt-1 pb-2.5 pr-5 pl-7 ${bgClass}`}>
      {/* Top Pull-Down Control Centre Grabber */}
      <button
        onClick={() => setDeskControlOpen(true)}
        aria-label="Pull down Control Centre"
        className="mb-1 flex w-full shrink-0 items-center justify-center gap-1 py-0.5 text-[9px] font-medium opacity-70 hover:opacity-100"
      >
        <span className={`h-[3px] w-12 rounded-full ${isDark ? 'bg-white/40' : 'bg-black/30'}`} />
        <ChevronDown className="h-2.5 w-2.5" />
      </button>

      {/* Landscape Header: Face Switcher + Quick Actions */}
      <div className="mb-2 flex shrink-0 items-center justify-between gap-2 text-[10px] font-medium">
        <div className="flex items-center gap-1.5">
          {/* Interactive Desk Face Switcher */}
          <div className={`flex items-center gap-0.5 rounded-lg p-0.5 ${subSurface}`}>
            {(
              [
                ['telemetry', 'Ops', Server],
                ['music', 'Music', Disc],
                ['nightstand', 'Focus', Clock],
                ['storage', 'Drives', HardDrive],
              ] as const
            ).map(([id, label, Icon]) => {
              const active = activeFace === id;
              return (
                <button
                  key={id}
                  onClick={() => onChangeFace(id)}
                  className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[10px] font-semibold transition-colors ${
                    active
                      ? isDark
                        ? 'bg-[#000000] text-white'
                        : 'bg-white text-black shadow-xs'
                      : `${mutedText} hover:opacity-85`
                  }`}
                >
                  <Icon className="h-2.5 w-2.5" />
                  <span>{label}</span>
                </button>
              );
            })}
          </div>

          <span
            className={`hidden font-mono sm:inline ${
              route === 'offline'
                ? 'text-[#FF3B30]'
                : route === 'tailscale'
                ? 'text-[#00C878]'
                : 'text-[#34C759]'
            }`}
          >
            {route === 'lan'
              ? 'LAN · 4ms'
              : route === 'tailscale'
              ? 'TS · 28ms'
              : 'OFFLINE'}
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          {activeFace !== 'music' && (
            <button
              onClick={() => onChangeFace('music')}
              className={`flex h-6 items-center gap-1 rounded-md px-2 text-[10px] font-semibold ${subSurface}`}
              title="Switch to Desk Music Player"
            >
              <Disc className={`h-3 w-3 ${mediaPlaying ? 'text-[#FB0808]' : ''}`} />
              <span className="max-w-[96px] truncate">{currentTrack.title}</span>
            </button>
          )}
          <button
            onClick={() => setAmbientMode(true)}
            className={`flex h-6 items-center gap-1 rounded-md px-2 text-[10px] font-medium ${subSurface}`}
            title="Ambient Idle Screen"
          >
            <Moon className="h-3 w-3" />
            <span>Ambient</span>
          </button>
          <button
            onClick={onToggleTheme}
            className={`flex h-6 w-6 items-center justify-center rounded-md ${subSurface}`}
            title="Toggle Light / Dark appearance"
          >
            {isDark ? <Sun className="h-3 w-3" /> : <Moon className="h-3 w-3" />}
          </button>
          <button
            onClick={() => setDeskControlOpen(true)}
            className={`flex h-6 items-center gap-1 rounded-md px-2 text-[10px] font-medium ${subSurface}`}
          >
            <ChevronDown className="h-3 w-3" />
            <span>Control</span>
          </button>
          <button
            onClick={onExitDeskMode}
            className="flex h-6 items-center gap-1 rounded-md bg-[#007AFF] px-2 text-[10px] font-semibold text-white"
          >
            <Smartphone className="h-3 w-3" />
            <span>Phone</span>
          </button>
        </div>
      </div>

      {/* Offline Banner */}
      {route === 'offline' && (
        <div className="mb-1.5 flex shrink-0 items-center justify-between rounded-lg border border-[#FF3B30]/40 bg-[#FF3B30]/12 px-3 py-1 text-[10px] text-[#FF3B30]">
          <span className="flex items-center gap-1.5 font-semibold">
            <AlertTriangle className="h-3.5 w-3.5" />
            Both LAN &amp; Tailscale unreachable — cached state ({lastUpdated})
          </span>
          <button onClick={onRefresh} className="font-semibold underline">
            Retry
          </button>
        </div>
      )}

      {/* FACE 1: OPS & TELEMETRY */}
      {activeFace === 'telemetry' && (
        <div className="grid min-h-0 flex-1 grid-cols-12 gap-3">
          {/* Left Zone: Clock, Date & NAS Identity */}
          <div className={`col-span-4 flex flex-col justify-between overflow-hidden rounded-[18px] border ${cardClass}`}>
            <div className={`flex items-center justify-between px-4 py-2 text-[10px] font-semibold ${headerStrip}`}>
              <span>ORBITNAS · UBUNTU LTS</span>
              <ShieldCheck className="h-3.5 w-3.5 text-[#34C759]" />
            </div>

            <div className="px-4 py-2">
              <div className="font-display text-[50px] leading-none font-normal tracking-tight tabular-nums">
                14:25
              </div>
              <div className={`mt-1.5 text-xs font-medium ${mutedText}`}>
                Saturday, 12 Dec 2026
              </div>
            </div>

            <div className={`space-y-1.5 border-t px-4 py-2.5 text-[11px] ${dividerClass}`}>
              <div className="flex items-center justify-between">
                <span className={`inline-flex items-center gap-1.5 ${mutedText}`}>
                  <Wifi className="h-3.5 w-3.5" />
                  Route
                </span>
                <span className="font-mono font-semibold">
                  {route === 'lan' ? 'Home LAN' : route === 'tailscale' ? 'Tailscale' : 'Disconnected'}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className={mutedText}>Uptime</span>
                <span className="font-mono font-semibold tabular-nums">14d 06h 22m</span>
              </div>
              <div className="flex items-center justify-between">
                <span className={mutedText}>Last Sync</span>
                <span className="font-mono tabular-nums">{lastUpdated}</span>
              </div>
            </div>
          </div>

          {/* Center Zone: iOS 10 Telemetry Widgets */}
          <div className="col-span-4 flex min-h-0 flex-col gap-2">
            <div className={`overflow-hidden rounded-[16px] border ${cardClass}`}>
              <div className={`flex items-center justify-between px-3 py-1.5 text-[10px] font-semibold ${headerStrip}`}>
                <span className="inline-flex items-center gap-1.5">
                  <Cpu className="h-3 w-3 text-[#0788F9]" />
                  PROCESSOR &amp; MEMORY
                </span>
                <span className={`font-mono ${mutedText}`}>46°C</span>
              </div>

              <div className="grid grid-cols-2 gap-3 p-2.5">
                <div>
                  <div className="flex items-baseline justify-between">
                    <span className={`text-[10px] ${mutedText}`}>CPU</span>
                    <span className="font-mono text-sm font-semibold tabular-nums">
                      {cpuPct.toFixed(1)}%
                    </span>
                  </div>
                  <svg viewBox="0 0 140 36" className="mt-1 h-5 w-full overflow-visible">
                    <polyline
                      fill="none"
                      stroke="#0788F9"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      points={buildPolyline(cpuHistory, 100)}
                    />
                  </svg>
                </div>

                <div>
                  <div className="flex items-baseline justify-between">
                    <span className={`text-[10px] ${mutedText}`}>RAM</span>
                    <span className="font-mono text-sm font-semibold tabular-nums">{ramPct}%</span>
                  </div>
                  <div className={`mt-1.5 h-2 overflow-hidden rounded-full ${subSurface}`}>
                    <div
                      className="h-full rounded-full bg-[#34C759]"
                      style={{ width: `${ramPct}%` }}
                    />
                  </div>
                  <div className={`mt-1 font-mono text-[9px] tabular-nums ${mutedText}`}>
                    {ramUsedGb.toFixed(1)} / {ramTotalGb} GB
                  </div>
                </div>
              </div>
            </div>

            <div className={`overflow-hidden rounded-[16px] border ${cardClass}`}>
              <div className={`flex items-center justify-between px-3 py-1.5 text-[10px] font-semibold ${headerStrip}`}>
                <span className="inline-flex items-center gap-1.5">
                  <HardDrive className="h-3 w-3 text-[#FFBE23]" />
                  DRIVE &amp; MERGERFS POOL
                </span>
                <span className={`font-mono ${mutedText}`}>rw</span>
              </div>

              <div className="space-y-1.5 p-2.5">
                <div>
                  <div className="flex justify-between text-[10px]">
                    <span className="font-medium">OrbitPool</span>
                    <span className="font-mono tabular-nums">
                      {(pool.usedGb / 1000).toFixed(2)} / {(pool.totalGb / 1000).toFixed(0)} TB ({poolPct}%)
                    </span>
                  </div>
                  <div className={`mt-1 h-1.5 overflow-hidden rounded-full ${subSurface}`}>
                    <div className="h-full rounded-full bg-[#0788F9]" style={{ width: `${poolPct}%` }} />
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-[10px]">
                    <span className="font-medium">NVMe Apps</span>
                    <span className="font-mono tabular-nums">
                      {nvme.usedGb} / {nvme.totalGb} GB ({nvmePct}%)
                    </span>
                  </div>
                  <div className={`mt-1 h-1.5 overflow-hidden rounded-full ${subSurface}`}>
                    <div className="h-full rounded-full bg-[#34C759]" style={{ width: `${nvmePct}%` }} />
                  </div>
                </div>
              </div>
            </div>

            <div className={`flex min-h-0 flex-1 flex-col justify-between overflow-hidden rounded-[16px] border ${cardClass}`}>
              <div className={`flex items-center justify-between px-3 py-1.5 text-[10px] font-semibold ${headerStrip}`}>
                <span>NETWORK I/O</span>
                <div className="flex items-center gap-2 font-mono tabular-nums">
                  <span className="inline-flex items-center gap-0.5 text-[#34C759]">
                    <ArrowDown className="h-3 w-3" />
                    {netDownMbps.toFixed(1)}
                  </span>
                  <span className="inline-flex items-center gap-0.5 text-[#0788F9]">
                    <ArrowUp className="h-3 w-3" />
                    {netUpMbps.toFixed(1)} MB/s
                  </span>
                </div>
              </div>
              <div className="px-3 py-1">
                <svg viewBox="0 0 140 36" className="h-5 w-full overflow-visible">
                  <polyline
                    fill="none"
                    stroke="#34C759"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    points={buildPolyline(netHistory, 80)}
                  />
                </svg>
              </div>
            </div>
          </div>

          {/* Right Zone: Services & Alerts Modules */}
          <div className="col-span-4 flex min-h-0 flex-col gap-2">
            <div className={`flex min-h-0 flex-1 flex-col overflow-hidden rounded-[16px] border ${cardClass}`}>
              <div className={`flex items-center justify-between px-3 py-1.5 text-[10px] font-semibold ${headerStrip}`}>
                <span className="inline-flex items-center gap-1.5">
                  <Server className="h-3 w-3 text-[#0788F9]" />
                  SERVICES &amp; CLIENTS
                </span>
                <span className={`font-mono ${mutedText}`}>
                  {services.filter((s) => s.status === 'Running').length}/{services.length} OK
                </span>
              </div>

              <div className={`thin-scroll flex-1 divide-y overflow-y-auto px-3 py-1 ${dividerClass}`}>
                {services.map((svc) => (
                  <button
                    key={svc.id}
                    onClick={() => setInspectService(svc)}
                    className="flex w-full items-center justify-between py-1.5 text-left transition-opacity hover:opacity-80"
                  >
                    <div className="min-w-0 pr-2">
                      <div className="truncate text-[11px] font-semibold">{svc.name}</div>
                      <div className={`truncate font-mono text-[9px] ${mutedText}`}>
                        :{svc.port} · {svc.cpuPct}% CPU
                      </div>
                    </div>
                    <span
                      className={`shrink-0 text-[10px] font-semibold ${
                        svc.status === 'Running'
                          ? 'text-[#34C759]'
                          : svc.status === 'Warning'
                          ? 'text-[#FFCC00]'
                          : 'text-[#FF3B30]'
                      }`}
                    >
                      {svc.status}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            <div className={`overflow-hidden rounded-[16px] border ${cardClass}`}>
              <div className={`px-3 py-1.5 text-[10px] font-semibold ${headerStrip}`}>
                RECENT ALERTS
              </div>
              <div className="space-y-1 px-3 py-2">
                {alerts.slice(0, 2).map((al) => (
                  <div key={al.id} className="flex items-center justify-between gap-2 text-[10px]">
                    <span
                      className={`truncate font-medium ${
                        al.severity === 'warning' ? 'text-[#FFCC00]' : ''
                      }`}
                    >
                      {al.title}
                    </span>
                    <span className={`shrink-0 font-mono text-[9px] ${mutedText}`}>
                      {al.timestamp}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* FACE 2: SONORA & MOVIES DESK MUSIC PLAYER */}
      {activeFace === 'music' && (
        <div className="grid min-h-0 flex-1 grid-cols-12 gap-3">
          {/* Left Zone: Editorial Cover Art + Codec + Output Target */}
          <div className={`col-span-5 flex min-h-0 flex-col justify-between overflow-hidden rounded-[18px] border ${cardClass}`}>
            <div className={`flex items-center justify-between px-3.5 py-1.5 text-[10px] font-semibold ${headerStrip}`}>
              <span>{currentTrack.source.toUpperCase()}</span>
              <span className="font-mono tabular-nums">14:25</span>
            </div>

            <div className="flex flex-1 items-center justify-center p-3">
              <div
                className="relative flex aspect-square h-full max-h-[175px] w-full max-w-[175px] flex-col items-center justify-center overflow-hidden rounded-[18px] border border-white/15 bg-[#000000] p-4 text-white shadow-lg"
              >
                {/* Custom SVG Motif per Track */}
                {currentTrack.coverMotif === 'vinyl' && (
                  <svg viewBox="0 0 120 120" className="h-24 w-24">
                    <circle cx="60" cy="60" r="52" fill="#111111" stroke="#2C2C2E" strokeWidth="2" />
                    <circle cx="60" cy="60" r="40" fill="none" stroke="#2C2C2E" strokeWidth="1" />
                    <circle cx="60" cy="60" r="28" fill="none" stroke="#2C2C2E" strokeWidth="1" />
                    <circle cx="60" cy="60" r="18" fill={currentTrack.accentHex} />
                    <circle cx="60" cy="60" r="4" fill="#000000" />
                  </svg>
                )}
                {currentTrack.coverMotif === 'waves' && (
                  <svg viewBox="0 0 120 80" className="h-20 w-28">
                    {[12, 24, 36, 48, 60, 72, 84, 96, 108].map((x, idx) => {
                      const heights = [18, 36, 52, 30, 62, 44, 54, 28, 20];
                      const h = heights[idx];
                      return (
                        <rect
                          key={x}
                          x={x - 3}
                          y={(80 - h) / 2}
                          width="6"
                          height={h}
                          rx="3"
                          fill={idx % 2 === 0 ? currentTrack.accentHex : '#FFFFFF'}
                        />
                      );
                    })}
                  </svg>
                )}
                {currentTrack.coverMotif === 'prism' && (
                  <svg viewBox="0 0 120 120" className="h-24 w-24">
                    <polygon points="60,16 104,96 16,96" fill="none" stroke="#FFFFFF" strokeWidth="3" />
                    <polygon points="60,34 88,88 32,88" fill={currentTrack.accentHex} opacity="0.85" />
                  </svg>
                )}
                {currentTrack.coverMotif === 'cinema' && (
                  <div className="flex flex-col items-center gap-2">
                    <Film className="h-12 w-12 text-[#00C878]" />
                    <span className="font-mono text-[10px] tracking-wider text-[#A4A3A3]">
                      4K HDR10 STREAM
                    </span>
                  </div>
                )}

                <div className="mt-2 font-mono text-[9px] text-[#A4A3A3]">
                  {currentTrack.codec}
                </div>
              </div>
            </div>

            <div className={`flex items-center justify-between border-t px-3.5 py-2 text-[10px] ${dividerClass}`}>
              <span className={`inline-flex items-center gap-1 ${mutedText}`}>
                <Speaker className="h-3 w-3" />
                Output
              </span>
              <button
                onClick={() => setOutputIndex((i) => (i + 1) % AUDIO_OUTPUT_TARGETS.length)}
                className="font-semibold text-[#0788F9] hover:underline"
              >
                {AUDIO_OUTPUT_TARGETS[outputIndex]}
              </button>
            </div>
          </div>

          {/* Right Zone: Transport Controls + Scrubbing + Up Next Queue */}
          <div className="col-span-7 flex min-h-0 flex-col gap-2">
            <div className={`rounded-[18px] border p-3.5 ${cardClass}`}>
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="truncate text-base font-bold">{currentTrack.title}</div>
                  <div className={`truncate text-xs ${mutedText}`}>
                    {currentTrack.artist} · {currentTrack.album}
                  </div>
                </div>
                <div className="flex shrink-0 items-center gap-1">
                  <button
                    onClick={() => setShuffleOn((s) => !s)}
                    aria-label="Toggle shuffle"
                    className={`rounded-lg p-1.5 transition-colors ${
                      shuffleOn ? 'text-[#FB0808]' : mutedText
                    }`}
                  >
                    <Shuffle className="h-3.5 w-3.5" />
                  </button>
                  <button
                    onClick={() =>
                      setRepeatMode((m) => (m === 'off' ? 'all' : m === 'all' ? 'one' : 'off'))
                    }
                    aria-label="Cycle repeat mode"
                    className={`inline-flex items-center gap-0.5 rounded-lg px-1.5 py-1 text-[9px] font-bold transition-colors ${
                      repeatMode !== 'off' ? 'text-[#FB0808]' : mutedText
                    }`}
                  >
                    <Repeat className="h-3.5 w-3.5" />
                    {repeatMode === 'one' && <span>1</span>}
                  </button>
                </div>
              </div>

              {/* Interactive Timeline Scrubber */}
              <div className="mt-2.5">
                <input
                  type="range"
                  min={0}
                  max={currentTrack.durationSec}
                  value={Math.min(trackProgressSec, currentTrack.durationSec)}
                  onChange={(e) => onSeekTrack(Number(e.target.value))}
                  aria-label="Track playback position"
                  className="h-1.5 w-full accent-[#FB0808]"
                />
                <div className={`mt-1 flex justify-between font-mono text-[9px] tabular-nums ${mutedText}`}>
                  <span>{formatDuration(trackProgressSec)}</span>
                  <span>
                    -{formatDuration(Math.max(0, currentTrack.durationSec - trackProgressSec))}
                  </span>
                </div>
              </div>

              {/* Transport + Volume Row */}
              <div className="mt-2 flex items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <button
                    onClick={() =>
                      onSelectTrack(
                        (trackIndex - 1 + DESK_MEDIA_TRACKS.length) % DESK_MEDIA_TRACKS.length
                      )
                    }
                    className="p-1.5 hover:opacity-75"
                    aria-label="Previous track"
                  >
                    <SkipBack className="h-4 w-4 fill-current" />
                  </button>
                  <button
                    onClick={onToggleMediaPlaying}
                    className="flex h-10 w-10 items-center justify-center rounded-full text-white transition-transform active:scale-95"
                    style={{ backgroundColor: currentTrack.accentHex }}
                    aria-label={mediaPlaying ? 'Pause' : 'Play'}
                  >
                    {mediaPlaying ? (
                      <Pause className="h-4 w-4" />
                    ) : (
                      <Play className="ml-0.5 h-4 w-4 fill-current" />
                    )}
                  </button>
                  <button
                    onClick={() =>
                      onSelectTrack(
                        shuffleOn
                          ? (trackIndex + 2) % DESK_MEDIA_TRACKS.length
                          : (trackIndex + 1) % DESK_MEDIA_TRACKS.length
                      )
                    }
                    className="p-1.5 hover:opacity-75"
                    aria-label="Next track"
                  >
                    <SkipForward className="h-4 w-4 fill-current" />
                  </button>
                </div>

                <div className={`flex flex-1 items-center gap-2 rounded-xl px-2.5 py-1.5 ${subSurface}`}>
                  <Volume2 className={`h-3.5 w-3.5 shrink-0 ${mutedText}`} />
                  <input
                    type="range"
                    min={0}
                    max={100}
                    value={volume}
                    onChange={(e) => onChangeVolume(Number(e.target.value))}
                    aria-label="Desk speaker volume"
                    className="h-1 flex-1 accent-[#FB0808]"
                  />
                  <span className="w-7 text-right font-mono text-[10px] tabular-nums">{volume}%</span>
                </div>
              </div>
            </div>

            {/* Up Next Queue */}
            <div className={`flex min-h-0 flex-1 flex-col overflow-hidden rounded-[18px] border ${cardClass}`}>
              <div className={`flex items-center justify-between px-3.5 py-1.5 text-[10px] font-semibold ${headerStrip}`}>
                <span>UP NEXT ON ORBITNAS</span>
                <span className={mutedText}>{DESK_MEDIA_TRACKS.length} items</span>
              </div>
              <div className={`thin-scroll flex-1 divide-y overflow-y-auto px-3.5 ${dividerClass}`}>
                {DESK_MEDIA_TRACKS.map((trk, idx) => {
                  const isActive = idx === trackIndex;
                  return (
                    <button
                      key={trk.id}
                      onClick={() => {
                        onSelectTrack(idx);
                        onSetMediaPlaying(true);
                      }}
                      className="flex w-full items-center justify-between py-1.5 text-left transition-opacity hover:opacity-80"
                    >
                      <div className="min-w-0 pr-2">
                        <div
                          className={`truncate text-[11px] font-semibold ${
                            isActive ? 'text-[#FB0808]' : ''
                          }`}
                        >
                          {trk.title}
                        </div>
                        <div className={`truncate text-[9px] ${mutedText}`}>
                          {trk.artist} · {trk.source}
                        </div>
                      </div>
                      <span className={`shrink-0 font-mono text-[10px] tabular-nums ${mutedText}`}>
                        {isActive ? (mediaPlaying ? 'Playing' : 'Paused') : formatDuration(trk.durationSec)}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* FACE 3: NIGHTSTAND CLOCK & FOCUS TIMER */}
      {activeFace === 'nightstand' && (
        <div className="grid min-h-0 flex-1 grid-cols-12 gap-3">
          {/* Left Zone: Giant Low-Glare StandBy Clock */}
          <div className={`col-span-6 flex flex-col justify-between rounded-[18px] border p-5 ${cardClass}`}>
            <div className="flex items-center justify-between text-[10px] font-semibold">
              <span className={mutedText}>NIGHTSTAND · STANDBY</span>
              <span className="text-[#34C759]">
                {route === 'lan' ? 'LAN 4ms · Healthy' : route === 'tailscale' ? 'Tailscale · Ready' : 'Cached'}
              </span>
            </div>

            <div>
              <div className="font-display text-[68px] leading-none font-light tracking-tight tabular-nums">
                14:25
              </div>
              <div className={`mt-2 text-sm font-medium ${mutedText}`}>
                Saturday, 12 December 2026
              </div>
            </div>

            <div className={`flex items-center justify-between border-t pt-3 text-xs ${dividerClass}`}>
              <span className={mutedText}>
                {mediaPlaying ? `Sonora: ${currentTrack.title}` : 'Sonora Paused'}
              </span>
              <span className="font-mono font-semibold tabular-nums">
                CPU {cpuPct.toFixed(0)}% · Pool {poolPct}%
              </span>
            </div>
          </div>

          {/* Right Zone: Desk Focus / Pomodoro Timer */}
          <div className={`col-span-6 flex flex-col justify-between overflow-hidden rounded-[18px] border ${cardClass}`}>
            <div className={`flex items-center justify-between px-4 py-2 text-[10px] font-semibold ${headerStrip}`}>
              <span>DESK FOCUS TIMER</span>
              <div className="flex items-center gap-1">
                {([25, 15, 5] as const).map((min) => (
                  <button
                    key={min}
                    onClick={() => handleSelectFocusPreset(min)}
                    className={`rounded px-1.5 py-0.5 font-mono text-[10px] font-semibold ${
                      focusPresetMin === min
                        ? 'bg-[#0788F9] text-white'
                        : mutedText
                    }`}
                  >
                    {min}m
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center justify-between px-4 py-2">
              <div>
                <div className="font-mono text-4xl font-semibold tracking-tight tabular-nums">
                  {formatDuration(focusRemainingSec)}
                </div>
                <div className={`mt-0.5 text-[10px] ${mutedText}`}>
                  {focusRunning ? 'Focus session active' : 'Ready when docked'}
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={handleToggleFocus}
                  className={`rounded-xl px-4 py-2 text-xs font-semibold text-white ${
                    focusRunning ? 'bg-[#FF9500]' : 'bg-[#34C759]'
                  }`}
                >
                  {focusRunning ? 'Pause' : 'Start'}
                </button>
                <button
                  onClick={() => {
                    setFocusRunning(false);
                    setFocusRemainingSec(focusPresetMin * 60);
                  }}
                  className={`rounded-xl px-3 py-2 text-xs font-semibold ${subSurface}`}
                >
                  Reset
                </button>
              </div>
            </div>

            <div className={`divide-y border-t px-4 text-[11px] ${dividerClass}`}>
              <div className="flex items-center justify-between py-2">
                <span className="font-medium">Auto-Play Sonora FLAC</span>
                {renderIos10Switch(
                  pairFocusWithMusic,
                  () => setPairFocusWithMusic((v) => !v),
                  'Pair Focus Timer with Sonora Music'
                )}
              </div>
              <div className="flex items-center justify-between py-2">
                <span className="font-medium">Mute Non-Critical NAS Alerts</span>
                {renderIos10Switch(
                  muteAlertsInFocus,
                  () => setMuteAlertsInFocus((v) => !v),
                  'Mute Non-Critical Alerts'
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* FACE 4: STORAGE SMART MATRIX & ACTIVE CLIENTS */}
      {activeFace === 'storage' && (
        <div className="grid min-h-0 flex-1 grid-cols-12 gap-3">
          {/* Left Zone: 2x2 Drive SMART Matrix */}
          <div className="col-span-7 grid min-h-0 grid-cols-2 gap-2.5">
            {volumes.map((vol) => {
              const pct = Math.round((vol.usedGb / vol.totalGb) * 100);
              const usedStr =
                vol.totalGb >= 1000
                  ? `${(vol.usedGb / 1000).toFixed(2)} TB`
                  : `${vol.usedGb} GB`;
              const totalStr =
                vol.totalGb >= 1000
                  ? `${(vol.totalGb / 1000).toFixed(0)} TB`
                  : `${vol.totalGb} GB`;

              return (
                <div
                  key={vol.id}
                  className={`flex flex-col justify-between overflow-hidden rounded-[16px] border ${cardClass}`}
                >
                  <div className={`flex items-center justify-between px-3 py-1.5 text-[10px] font-semibold ${headerStrip}`}>
                    <span className="truncate">{vol.name}</span>
                    <span className="font-mono text-[#34C759]">{vol.tempC}°C</span>
                  </div>
                  <div className="p-3">
                    <div className="flex items-baseline justify-between font-mono text-xs tabular-nums">
                      <span className="font-bold">{pct}%</span>
                      <span className={mutedText}>
                        {usedStr} / {totalStr}
                      </span>
                    </div>
                    <div className={`mt-1.5 h-1.5 overflow-hidden rounded-full ${subSurface}`}>
                      <div
                        className="h-full rounded-full bg-[#0788F9]"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <div className={`mt-2 flex items-center justify-between text-[9px] ${mutedText}`}>
                      <span className="font-mono">{vol.mountPoint}</span>
                      <span className="font-semibold text-[#34C759]">{vol.smartHealth}</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Right Zone: Active Clients & Protected Server Actions */}
          <div className="col-span-5 flex min-h-0 flex-col gap-2">
            <div className={`flex min-h-0 flex-1 flex-col overflow-hidden rounded-[16px] border ${cardClass}`}>
              <div className={`flex items-center justify-between px-3 py-1.5 text-[10px] font-semibold ${headerStrip}`}>
                <span>ACTIVE ORBITNAS CLIENTS</span>
                <span className="font-mono text-[#0788F9]">{ACTIVE_CLIENT_SESSIONS.length} online</span>
              </div>
              <div className={`thin-scroll flex-1 divide-y overflow-y-auto px-3 py-1 ${dividerClass}`}>
                {ACTIVE_CLIENT_SESSIONS.map((cli) => (
                  <div key={cli.id} className="flex items-center justify-between py-2">
                    <div className="min-w-0 pr-2">
                      <div className="truncate text-[11px] font-semibold">
                        {cli.client} · {cli.device}
                      </div>
                      <div className={`truncate text-[9px] ${mutedText}`}>{cli.activity}</div>
                    </div>
                    <div className="shrink-0 text-right font-mono text-[9px] tabular-nums">
                      <div className="font-semibold text-[#00C878]">{cli.bandwidthMbps} MB/s</div>
                      <div className={mutedText}>{cli.route}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className={`rounded-[16px] border p-2.5 ${cardClass}`}>
              <div className="mb-1.5 flex items-center justify-between text-[10px] font-semibold">
                <span>SERVER ACTIONS</span>
                {serverActionMsg && (
                  <span className="font-mono text-[9px] text-[#34C759]">{serverActionMsg}</span>
                )}
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  onClick={() => setServerActionMsg('WOL packet sent to Acer MAC')}
                  className={`flex-1 rounded-lg py-1.5 text-[10px] font-semibold ${subSurface}`}
                >
                  Wake-on-LAN
                </button>
                <button
                  onClick={() => {
                    onRefresh();
                    setServerActionMsg('Telemetry refreshed');
                  }}
                  className={`flex-1 rounded-lg py-1.5 text-[10px] font-semibold ${subSurface}`}
                >
                  Sync All
                </button>
                {confirmReboot ? (
                  <button
                    onClick={() => {
                      setConfirmReboot(false);
                      setServerActionMsg('Safe reboot scheduled');
                    }}
                    className="flex-1 rounded-lg bg-[#FF3B30] py-1.5 text-[10px] font-semibold text-white"
                  >
                    Confirm?
                  </button>
                ) : (
                  <button
                    onClick={() => setConfirmReboot(true)}
                    className="inline-flex flex-1 items-center justify-center gap-1 rounded-lg bg-[#FF3B30]/15 py-1.5 text-[10px] font-semibold text-[#FF3B30]"
                  >
                    <Power className="h-3 w-3" />
                    Reboot
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Top-Pull iOS 10 Control Centre inside Landscape Desk Mode */}
      <Ios10ControlCentre
        open={deskControlOpen}
        onClose={() => setDeskControlOpen(false)}
        orientation="landscape"
        theme={theme}
        onToggleTheme={onToggleTheme}
        route={route}
        onCycleRoute={onCycleRoute}
        brightness={brightness}
        onChangeBrightness={onChangeBrightness}
        volume={volume}
        onChangeVolume={onChangeVolume}
        mediaPlaying={mediaPlaying}
        onToggleMediaPlaying={onToggleMediaPlaying}
        trackIndex={trackIndex}
        onSelectTrack={onSelectTrack}
        onRefreshNas={onRefresh}
        onToggleDeskMode={onExitDeskMode}
        isDeskMode={true}
        onOpenStorage={() => onChangeFace('storage')}
        onOpenServices={() => onChangeFace('telemetry')}
        onOpenDeskMusic={() => onChangeFace('music')}
      />

      {/* Service Detail & Restart Confirmation Overlay */}
      {inspectService && (
        <div className="absolute inset-0 z-30 flex items-center justify-center bg-black/70 p-6">
          <div className={`w-full max-w-md rounded-2xl border p-4 shadow-xl ${cardClass}`}>
            <div className="flex items-start justify-between">
              <div>
                <div className="text-sm font-bold">{inspectService.name}</div>
                <div className={`font-mono text-[11px] ${mutedText}`}>
                  Port :{inspectService.port} · Uptime {inspectService.uptime}
                </div>
              </div>
              <button
                onClick={() => {
                  setInspectService(null);
                  setConfirmRestartId(null);
                }}
                className="rounded-lg p-1 hover:bg-black/10"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className={`mt-3 rounded-xl p-2.5 font-mono text-[10px] leading-relaxed ${subSurface}`}>
              {inspectService.recentLogs.map((line, i) => (
                <div key={i} className="truncate">
                  {line}
                </div>
              ))}
            </div>

            <div className="mt-3 flex items-center justify-end gap-2">
              {confirmRestartId === inspectService.id ? (
                <>
                  <span className="mr-auto text-[11px] text-[#FFCC00]">
                    Confirm restart?
                  </span>
                  <button
                    onClick={() => setConfirmRestartId(null)}
                    className={`rounded-lg px-3 py-1.5 text-xs font-medium ${subSurface}`}
                  >
                    Cancel
                  </button>
                  <button
                    onClick={() => {
                      onRestartService(inspectService.id);
                      setConfirmRestartId(null);
                      setInspectService(null);
                    }}
                    className="rounded-lg bg-[#FF3B30] px-3 py-1.5 text-xs font-semibold text-white"
                  >
                    Restart Now
                  </button>
                </>
              ) : (
                <button
                  onClick={() => setConfirmRestartId(inspectService.id)}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#007AFF] px-3 py-1.5 text-xs font-semibold text-white"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Restart Service
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

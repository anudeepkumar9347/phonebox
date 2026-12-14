import React, { useState } from 'react';
import {
  Battery,
  Calendar,
  Camera,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Compass,
  Cpu,
  FileText,
  Film,
  Folder,
  HardDrive,
  Lock,
  MessageSquare,
  Monitor,
  Music,
  Phone,
  PhoneIncoming,
  PhoneMissed,
  PhoneOutgoing,
  RefreshCw,
  RotateCcw,
  Send,
  Server,
  Settings,
  Signal,
  Unlock,
  Wifi,
  X,
} from 'lucide-react';
import {
  ConnectionRoute,
  DESK_MEDIA_TRACKS,
  INITIAL_SMS_THREADS,
  NasAlert,
  NasServiceItem,
  PHONE_CALL_RECORDS,
  PhoneMessageThread,
  StorageVolume,
} from '../../data/phoneboxData';
import { Ios10ControlCentre } from './Ios10ControlCentre';

export type MobileScreenId =
  | 'lock'
  | 'home'
  | 'phone'
  | 'messages'
  | 'nas_overview'
  | 'nas_storage'
  | 'nas_services'
  | 'nas_settings';

interface PhoneModeScreensProps {
  activeScreen: MobileScreenId;
  onNavigate: (screen: MobileScreenId) => void;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  route: ConnectionRoute;
  onSetRoute: (route: ConnectionRoute) => void;
  cpuPct: number;
  ramUsedGb: number;
  ramTotalGb: number;
  netDownMbps: number;
  netUpMbps: number;
  volumes: StorageVolume[];
  services: NasServiceItem[];
  alerts: NasAlert[];
  lastUpdated: string;
  onRefresh: () => void;
  onRestartService: (id: string) => void;
  onEnterDeskMode: () => void;
  onOpenDeskMusic: () => void;
  brightness: number;
  onChangeBrightness: (v: number) => void;
  volume: number;
  onChangeVolume: (v: number) => void;
  mediaPlaying: boolean;
  onToggleMediaPlaying: () => void;
  trackIndex: number;
  onSelectTrack: (idx: number) => void;
  controlCentreOpen: boolean;
  onToggleControlCentre: (open: boolean) => void;
}

export const PhoneModeScreens: React.FC<PhoneModeScreensProps> = ({
  activeScreen,
  onNavigate,
  theme,
  onToggleTheme,
  route,
  onSetRoute,
  cpuPct,
  ramUsedGb,
  ramTotalGb,
  netDownMbps: _netDownMbps,
  netUpMbps: _netUpMbps,
  volumes,
  services,
  alerts,
  lastUpdated,
  onRefresh,
  onRestartService,
  onEnterDeskMode,
  onOpenDeskMusic,
  brightness,
  onChangeBrightness,
  volume,
  onChangeVolume,
  mediaPlaying,
  onToggleMediaPlaying,
  trackIndex,
  onSelectTrack,
  controlCentreOpen,
  onToggleControlCentre,
}) => {
  // Normal phone app local states
  const [dialDigits, setDialDigits] = useState('');
  const [callBanner, setCallBanner] = useState<string | null>(null);
  const [threads, setThreads] = useState<PhoneMessageThread[]>(INITIAL_SMS_THREADS);
  const [activeThreadId, setActiveThreadId] = useState<string | null>(null);
  const [replyDraft, setReplyDraft] = useState('');

  // Phonebox settings & service logs (iOS 10 grouped toggles)
  const [refreshSec, setRefreshSec] = useState<5 | 15 | 30>(15);
  const [lanEndpoint, setLanEndpoint] = useState('http://192.168.1.42:8000');
  const [tsEndpoint, setTsEndpoint] = useState('https://orbitnas.tail8f2a.ts.net:8000');
  const [autoWakeDesk, setAutoWakeDesk] = useState(true);
  const [dockOnCharge, setDockOnCharge] = useState(true);
  const [pushAlerts, setPushAlerts] = useState(true);
  const [diagLog, setDiagLog] = useState<string | null>(null);
  const [selectedService, setSelectedService] = useState<NasServiceItem | null>(null);
  const [confirmRestart, setConfirmRestart] = useState<string | null>(null);

  const currentTrack = DESK_MEDIA_TRACKS[trackIndex] ?? DESK_MEDIA_TRACKS[0];

  const isDark = theme === 'dark';

  // Pure black (#000000 / #1C1C1E) OR crisp iOS 10 light (#F2F2F7 / #FFFFFF)
  const bg = isDark ? 'bg-[#000000] text-[#FFFFFF]' : 'bg-[#F2F2F7] text-[#000000]';
  const card = isDark ? 'bg-[#1C1C1E] border-[#2C2C2E]' : 'bg-[#FFFFFF] border-[#D1D1D6]';
  const sub = isDark ? 'bg-[#2C2C2E]' : 'bg-[#E5E5EA]';
  const muted = isDark ? 'text-[#A4A3A3]' : 'text-[#626161]';
  const divider = isDark ? 'border-[#2C2C2E]' : 'border-[#C6C6C8]';
  const accent = isDark ? 'text-[#0788F9]' : 'text-[#007AFF]';

  const pool = volumes[0];
  const poolPct = Math.round((pool.usedGb / pool.totalGb) * 100);
  const ramPct = Math.round((ramUsedGb / ramTotalGb) * 100);

  const isPhoneboxApp =
    activeScreen === 'nas_overview' ||
    activeScreen === 'nas_storage' ||
    activeScreen === 'nas_services' ||
    activeScreen === 'nas_settings';

  const cycleRoute = () => {
    onSetRoute(route === 'lan' ? 'tailscale' : route === 'tailscale' ? 'offline' : 'lan');
  };

  // Status bar with top-pull Control Centre trigger (pulls down from the top!)
  const renderStatusBar = () => {
    const isWallpaperScreen = activeScreen === 'lock' || activeScreen === 'home';
    const barClasses = isWallpaperScreen
      ? isDark
        ? 'bg-transparent text-white'
        : 'bg-transparent text-black'
      : isDark
      ? 'bg-[#000000] text-[#FFFFFF]'
      : 'bg-[#F2F2F7] text-[#000000]';

    return (
      <div className={`relative z-30 shrink-0 ${barClasses}`}>
        <div className="flex h-[28px] items-center justify-between px-4 pt-1 text-[10px] font-semibold">
          <div className="flex w-[115px] items-center gap-1.5 font-mono">
            <span>14:25</span>
            <Signal className="h-3 w-3" />
            <Wifi className="h-3 w-3" />
          </div>
          <div className="w-[62px]" />
          <div className="flex w-[115px] items-center justify-end gap-1.5 font-mono">
            <span className="text-[9px]">
              {route === 'lan' ? 'LAN' : route === 'tailscale' ? 'TS' : 'OFF'}
            </span>
            <span>86%</span>
            <Battery className="h-3.5 w-3.5" />
          </div>
        </div>

        {/* Top Pull-Down Control Centre Trigger */}
        <button
          onClick={() => onToggleControlCentre(true)}
          aria-label="Pull down Control Centre"
          className="flex w-full items-center justify-center gap-1 py-0.5 text-[9px] font-medium opacity-75 hover:opacity-100"
        >
          <span
            className={`h-[3px] w-9 rounded-full ${
              isDark || (isWallpaperScreen && isDark) ? 'bg-white/40' : 'bg-black/30'
            }`}
          />
          <ChevronDown className="h-2.5 w-2.5" />
        </button>
      </div>
    );
  };

  const renderHomeGestureBar = () => (
    <div
      className={`flex h-[24px] shrink-0 items-center justify-between border-t px-5 ${divider} ${
        isDark ? 'bg-[#000000]' : 'bg-[#F2F2F7]'
      }`}
    >
      <button onClick={() => onNavigate('home')} className={`text-[10px] font-medium ${muted}`}>
        Home
      </button>
      <button
        onClick={() => onNavigate('home')}
        aria-label="Return to Home Screen"
        className={`h-1 w-24 rounded-full ${isDark ? 'bg-white/35' : 'bg-black/25'}`}
      />
      <button
        onClick={() => onToggleControlCentre(true)}
        className={`text-[10px] font-medium ${accent}`}
      >
        Control
      </button>
    </div>
  );

  const renderPhoneboxTabs = () => (
    <div
      className={`grid shrink-0 grid-cols-4 border-t py-1.5 ${divider} ${
        isDark ? 'bg-[#121212]' : 'bg-[#F9F9F9]'
      }`}
    >
      {(
        [
          ['nas_overview', 'Overview', Cpu],
          ['nas_storage', 'Storage', HardDrive],
          ['nas_services', 'Services', Server],
          ['nas_settings', 'Settings', Settings],
        ] as const
      ).map(([id, label, Icon]) => {
        const active = activeScreen === id;
        return (
          <button
            key={id}
            onClick={() => onNavigate(id)}
            className={`flex flex-col items-center justify-center gap-0.5 py-1 ${
              active ? accent : muted
            }`}
          >
            <Icon className="h-4 w-4" />
            <span className="text-[9px] font-medium">{label}</span>
          </button>
        );
      })}
    </div>
  );

  const renderIos10Switch = (checked: boolean, onChange: () => void, label: string) => (
    <button
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={onChange}
      className={`relative h-[26px] w-[44px] rounded-full transition-colors ${
        checked ? 'bg-[#34C759]' : isDark ? 'bg-[#3A3A3C]' : 'bg-[#E5E5EA]'
      }`}
    >
      <span
        className={`absolute top-[2px] h-[22px] w-[22px] rounded-full bg-white shadow-sm transition-transform ${
          checked ? 'left-[20px]' : 'left-[2px]'
        }`}
      />
    </button>
  );

  const runFailoverTest = () => {
    setDiagLog('Testing LAN 192.168.1.42:8000...');
    setTimeout(() => {
      if (route === 'offline') {
        setDiagLog('LAN timeout -> Tailscale timeout -> Offline cached mode');
      } else if (route === 'tailscale') {
        setDiagLog('LAN unreachable -> Tailscale 100.84.12.9 OK (28ms)');
      } else {
        setDiagLog('LAN 192.168.1.42:8000 OK (4ms) · Auth valid');
      }
    }, 350);
  };

  return (
    <div className={`relative flex h-full w-full flex-col ${bg}`}>
      {renderStatusBar()}

      {/* SCREEN: LOCK SCREEN (iOS 10 Two-Tone Notification Modules in Light & Dark) */}
      {activeScreen === 'lock' && (
        <div
          className={`flex flex-1 flex-col justify-between px-4 pt-3 pb-4 ${
            isDark
              ? 'bg-[#000000] text-[#FFFFFF]'
              : 'bg-[#F2F2F7] text-[#000000]'
          }`}
        >
          <div className="text-center">
            <Lock className={`mx-auto mb-1.5 h-3.5 w-3.5 ${muted}`} />
            <div className="font-display text-[54px] leading-none font-light tracking-tight tabular-nums">
              14:25
            </div>
            <div className={`mt-1 text-xs font-medium ${muted}`}>
              Saturday, December 12
            </div>
          </div>

          {/* Authentic iOS 10 Notification Cards (Header strip + body) */}
          <div className="space-y-2.5">
            <button
              onClick={() => onNavigate('nas_overview')}
              className={`w-full overflow-hidden rounded-[14px] border text-left shadow-xs ${card}`}
            >
              <div
                className={`flex items-center justify-between px-3 py-1.5 text-[10px] font-semibold ${
                  isDark ? 'bg-[#2C2C2E]/70' : 'bg-[#E5E5EA]/70'
                }`}
              >
                <span className="flex items-center gap-1.5">
                  <Server className="h-3 w-3 text-[#0788F9]" />
                  PHONEBOX · ORBITNAS
                </span>
                <span className={`font-mono ${muted}`}>now</span>
              </div>
              <div className="px-3 py-2">
                <div className="text-xs font-semibold">
                  {route === 'lan'
                    ? 'Connected via Home LAN'
                    : route === 'tailscale'
                    ? 'Connected via Tailscale'
                    : 'NAS Unreachable · Cached'}
                </div>
                <div className={`mt-0.5 font-mono text-[11px] tabular-nums ${muted}`}>
                  CPU {cpuPct.toFixed(1)}% · RAM {ramPct}% · Pool {poolPct}%
                </div>
              </div>
            </button>

            <button
              onClick={() => onNavigate('messages')}
              className={`w-full overflow-hidden rounded-[14px] border text-left shadow-xs ${card}`}
            >
              <div
                className={`flex items-center justify-between px-3 py-1.5 text-[10px] font-semibold ${
                  isDark ? 'bg-[#2C2C2E]/70' : 'bg-[#E5E5EA]/70'
                }`}
              >
                <span className="flex items-center gap-1.5">
                  <MessageSquare className="h-3 w-3 text-[#34C759]" />
                  MESSAGES
                </span>
                <span className={muted}>13:52</span>
              </div>
              <div className="px-3 py-2">
                <div className="text-xs font-semibold">Arjun Patel</div>
                <div className={`truncate text-[11px] ${muted}`}>
                  Did you stream Solaris Drift from OrbitNAS yet?
                </div>
              </div>
            </button>

            <button
              onClick={() => onNavigate('phone')}
              className={`w-full overflow-hidden rounded-[14px] border text-left shadow-xs ${card}`}
            >
              <div
                className={`flex items-center justify-between px-3 py-1.5 text-[10px] font-semibold ${
                  isDark ? 'bg-[#2C2C2E]/70' : 'bg-[#E5E5EA]/70'
                }`}
              >
                <span className="flex items-center gap-1.5">
                  <Phone className="h-3 w-3 text-[#FF3B30]" />
                  PHONE
                </span>
                <span className={muted}>11:15</span>
              </div>
              <div className="px-3 py-2 text-xs font-semibold">
                Missed Call · Arjun Patel
              </div>
            </button>
          </div>

          <div className="text-center">
            <button
              onClick={() => onNavigate('home')}
              className={`inline-flex items-center gap-2 rounded-full border px-5 py-2 text-xs font-semibold ${card}`}
            >
              <Unlock className="h-3.5 w-3.5" />
              Unlock to Phone Mode
            </button>
          </div>
        </div>
      )}

      {/* SCREEN A: HOME / PHONE MODE (iOS 10 Today NAS Widget + Standard Mobile Apps) */}
      {activeScreen === 'home' && (
        <div
          className={`flex flex-1 flex-col justify-between px-4 pt-2 pb-3 ${
            isDark ? 'bg-[#000000] text-[#FFFFFF]' : 'bg-[#F2F2F7] text-[#000000]'
          }`}
        >
          {/* iOS 10 Today Widget Module: OrbitNAS Compact Status */}
          <div className={`overflow-hidden rounded-[16px] border shadow-xs ${card}`}>
            <div
              className={`flex items-center justify-between px-3 py-1.5 text-[10px] font-semibold ${
                isDark ? 'bg-[#2C2C2E]/65' : 'bg-[#E5E5EA]/75'
              }`}
            >
              <span className="flex items-center gap-1.5">
                <Server className="h-3 w-3 text-[#0788F9]" />
                ORBITNAS · {route.toUpperCase()}
              </span>
              <button onClick={onEnterDeskMode} className={`font-semibold ${accent}`}>
                Desk Mode →
              </button>
            </div>
            <div className="grid grid-cols-3 gap-2 px-3 py-2.5 font-mono text-[11px] tabular-nums">
              <div>
                <div className={`font-sans text-[9px] ${muted}`}>CPU</div>
                <div className="font-bold">{cpuPct.toFixed(1)}%</div>
              </div>
              <div>
                <div className={`font-sans text-[9px] ${muted}`}>Memory</div>
                <div className="font-bold">{ramPct}%</div>
              </div>
              <div>
                <div className={`font-sans text-[9px] ${muted}`}>OrbitPool</div>
                <div className="font-bold">{poolPct}%</div>
              </div>
            </div>
            <div
              className={`flex items-center justify-between border-t px-3 py-1.5 text-[10px] ${divider}`}
            >
              <button
                onClick={onOpenDeskMusic}
                className="truncate font-semibold text-[#FB0808] hover:underline"
              >
                {mediaPlaying ? `Playing: ${currentTrack.title}` : `Paused: ${currentTrack.title}`}
              </button>
              <button
                onClick={onToggleMediaPlaying}
                className={`shrink-0 font-semibold ${accent}`}
              >
                {mediaPlaying ? 'Pause' : 'Play'}
              </button>
            </div>
          </div>

          {/* iOS 10 App Icon Grid (Normal Ubuntu Touch / Mobile Functions) */}
          <div className="grid grid-cols-4 gap-x-3 gap-y-3.5 py-2">
            {[
              { label: 'Phone', icon: Phone, color: '#34C759', action: () => onNavigate('phone') },
              { label: 'Messages', icon: MessageSquare, color: '#30D158', action: () => onNavigate('messages') },
              { label: 'Phonebox', icon: Server, color: '#0788F9', action: () => onNavigate('nas_overview') },
              { label: 'Storage', icon: HardDrive, color: '#FFBE23', action: () => onNavigate('nas_storage') },
              { label: 'Services', icon: Cpu, color: '#1C1C1E', action: () => onNavigate('nas_services') },
              { label: 'Drive', icon: Folder, color: '#0788F9', action: () => onNavigate('nas_storage') },
              { label: 'Sonora', icon: Music, color: '#FB0808', action: onOpenDeskMusic },
              { label: 'Movies', icon: Film, color: '#00C878', action: onOpenDeskMusic },
              { label: 'Browser', icon: Compass, color: '#007AFF', action: () => onNavigate('nas_overview') },
              { label: 'Calendar', icon: Calendar, color: '#FF3B30', action: () => onNavigate('lock') },
              { label: 'Notes', icon: FileText, color: '#FFCC00', action: () => onNavigate('messages') },
              { label: 'Settings', icon: Settings, color: '#7D7C7C', action: () => onNavigate('nas_settings') },
            ].map((app) => {
              const Icon = app.icon;
              return (
                <button
                  key={app.label}
                  onClick={app.action}
                  className="flex flex-col items-center gap-1 transition-transform active:scale-95"
                >
                  <div
                    className="flex h-12 w-12 items-center justify-center rounded-[13px] border border-black/10 shadow-sm"
                    style={{ backgroundColor: app.color }}
                  >
                    <Icon className="h-6 w-6 text-white" />
                  </div>
                  <span className="max-w-[64px] truncate text-[10px] font-medium">
                    {app.label}
                  </span>
                </button>
              );
            })}
          </div>

          {/* iOS 10 Frosted Dock */}
          <div
            className={`grid grid-cols-4 gap-3 rounded-[22px] border p-2.5 backdrop-blur-md ${
              isDark ? 'border-white/12 bg-[#1C1C1E]/85' : 'border-black/10 bg-white/85'
            }`}
          >
            {[
              { label: 'Phone', icon: Phone, color: '#34C759', action: () => onNavigate('phone') },
              { label: 'Messages', icon: MessageSquare, color: '#30D158', action: () => onNavigate('messages') },
              { label: 'Phonebox', icon: Server, color: '#0788F9', action: () => onNavigate('nas_overview') },
              { label: 'Desk Mode', icon: Monitor, color: '#000000', action: onEnterDeskMode },
            ].map((dockApp) => {
              const Icon = dockApp.icon;
              return (
                <button
                  key={dockApp.label}
                  onClick={dockApp.action}
                  aria-label={dockApp.label}
                  className="flex flex-col items-center justify-center"
                >
                  <div
                    className="flex h-11 w-11 items-center justify-center rounded-[12px] border border-white/15 shadow-sm"
                    style={{ backgroundColor: dockApp.color }}
                  >
                    <Icon className="h-5 w-5 text-white" />
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* NORMAL PHONE FUNCTION: PHONE DIALER & RECENTS */}
      {activeScreen === 'phone' && (
        <div className="flex flex-1 flex-col overflow-hidden">
          <div className={`flex items-center justify-between border-b px-4 py-2.5 ${divider}`}>
            <button onClick={() => onNavigate('home')} className={`flex items-center gap-0.5 text-xs font-medium ${accent}`}>
              <ChevronLeft className="h-4 w-4" /> Home
            </button>
            <span className="text-sm font-semibold">Phone</span>
            <span className={`text-[10px] ${muted}`}>SIM 1</span>
          </div>

          <div className="thin-scroll flex-1 overflow-y-auto p-4">
            {callBanner && (
              <div className="mb-3 flex items-center justify-between rounded-xl bg-[#34C759]/15 px-3 py-2 text-xs font-medium text-[#34C759]">
                <span>{callBanner}</span>
                <button onClick={() => setCallBanner(null)}>
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            )}

            <div className={`mb-3 rounded-xl border p-3 ${card}`}>
              <div className="min-h-[28px] text-center font-mono text-xl font-semibold tracking-wider tabular-nums">
                {dialDigits || 'Enter number'}
              </div>
              <div className="mt-3 grid grid-cols-3 gap-2">
                {['1', '2', '3', '4', '5', '6', '7', '8', '9', '*', '0', '#'].map((d) => (
                  <button
                    key={d}
                    onClick={() => setDialDigits((p) => (p.length < 14 ? p + d : p))}
                    className={`flex h-10 items-center justify-center rounded-full font-mono text-base font-semibold transition-transform active:scale-95 ${sub}`}
                  >
                    {d}
                  </button>
                ))}
              </div>
              <div className="mt-3 flex items-center justify-center gap-4">
                <button
                  onClick={() => {
                    if (dialDigits) setCallBanner(`Calling ${dialDigits}...`);
                  }}
                  className="flex h-11 w-28 items-center justify-center gap-1.5 rounded-full bg-[#34C759] text-xs font-semibold text-white"
                >
                  <Phone className="h-4 w-4" /> Call
                </button>
                {dialDigits && (
                  <button
                    onClick={() => setDialDigits((p) => p.slice(0, -1))}
                    className={`rounded-lg px-3 py-2 text-xs font-medium ${sub}`}
                  >
                    Delete
                  </button>
                )}
              </div>
            </div>

            <div className={`mb-1.5 text-[11px] font-semibold ${muted}`}>Recent Calls</div>
            <div className={`divide-y rounded-xl border ${card} ${divider}`}>
              {PHONE_CALL_RECORDS.map((c) => (
                <button
                  key={c.id}
                  onClick={() => setCallBanner(`Calling ${c.name} (${c.number})...`)}
                  className="flex w-full items-center justify-between px-3 py-2.5 text-left"
                >
                  <div className="flex items-center gap-2.5">
                    {c.type === 'Missed' ? (
                      <PhoneMissed className="h-3.5 w-3.5 text-[#FF3B30]" />
                    ) : c.type === 'Incoming' ? (
                      <PhoneIncoming className="h-3.5 w-3.5 text-[#34C759]" />
                    ) : (
                      <PhoneOutgoing className={`h-3.5 w-3.5 ${accent}`} />
                    )}
                    <div>
                      <div
                        className={`text-xs font-semibold ${
                          c.type === 'Missed' ? 'text-[#FF3B30]' : ''
                        }`}
                      >
                        {c.name}
                      </div>
                      <div className={`font-mono text-[10px] ${muted}`}>{c.number}</div>
                    </div>
                  </div>
                  <div className={`text-right text-[10px] ${muted}`}>
                    <div>{c.time}</div>
                    {c.duration && <div>{c.duration}</div>}
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* NORMAL PHONE FUNCTION: MESSAGES */}
      {activeScreen === 'messages' && (
        <div className="flex flex-1 flex-col overflow-hidden">
          <div className={`flex items-center justify-between border-b px-4 py-2.5 ${divider}`}>
            <button
              onClick={() => (activeThreadId ? setActiveThreadId(null) : onNavigate('home'))}
              className={`flex items-center gap-0.5 text-xs font-medium ${accent}`}
            >
              <ChevronLeft className="h-4 w-4" /> {activeThreadId ? 'Inbox' : 'Home'}
            </button>
            <span className="text-sm font-semibold">
              {activeThreadId
                ? threads.find((t) => t.id === activeThreadId)?.sender
                : 'Messages'}
            </span>
            <span className="w-10" />
          </div>

          {!activeThreadId ? (
            <div className={`thin-scroll flex-1 divide-y overflow-y-auto ${divider}`}>
              {threads.map((th) => (
                <button
                  key={th.id}
                  onClick={() => {
                    setThreads((prev) =>
                      prev.map((item) =>
                        item.id === th.id ? { ...item, unread: false } : item
                      )
                    );
                    setActiveThreadId(th.id);
                  }}
                  className="flex w-full items-center gap-3 px-4 py-3 text-left"
                >
                  <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xs font-bold ${sub}`}>
                    {th.initials}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold">{th.sender}</span>
                      <span className={`text-[10px] ${muted}`}>{th.time}</span>
                    </div>
                    <p className={`truncate text-[11px] ${muted}`}>{th.preview}</p>
                  </div>
                  <ChevronRight className={`h-4 w-4 shrink-0 ${muted}`} />
                </button>
              ))}
            </div>
          ) : (
            <div className="flex flex-1 flex-col overflow-hidden">
              <div className="thin-scroll flex-1 space-y-2.5 overflow-y-auto p-3">
                {threads
                  .find((t) => t.id === activeThreadId)
                  ?.messages.map((m) => (
                    <div
                      key={m.id}
                      className={`flex flex-col ${m.fromMe ? 'items-end' : 'items-start'}`}
                    >
                      <div
                        className={`max-w-[82%] rounded-2xl px-3 py-2 text-xs ${
                          m.fromMe
                            ? 'bg-[#0788F9] text-white'
                            : isDark
                            ? 'bg-[#2C2C2E] text-white'
                            : 'bg-[#E5E5EA] text-black'
                        }`}
                      >
                        {m.text}
                      </div>
                      <span className={`mt-0.5 text-[9px] ${muted}`}>{m.time}</span>
                    </div>
                  ))}
              </div>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!replyDraft.trim()) return;
                  setThreads((prev) =>
                    prev.map((th) =>
                      th.id === activeThreadId
                        ? {
                            ...th,
                            preview: replyDraft.trim(),
                            time: 'Now',
                            messages: [
                              ...th.messages,
                              {
                                id: String(Date.now()),
                                fromMe: true,
                                text: replyDraft.trim(),
                                time: 'Now',
                              },
                            ],
                          }
                        : th
                    )
                  );
                  setReplyDraft('');
                }}
                className={`flex items-center gap-2 border-t p-2.5 ${divider}`}
              >
                <input
                  value={replyDraft}
                  onChange={(e) => setReplyDraft(e.target.value)}
                  placeholder="Text Message"
                  className={`flex-1 rounded-full border px-3 py-1.5 text-xs focus:outline-none ${card}`}
                />
                <button
                  type="submit"
                  className="flex h-8 w-8 items-center justify-center rounded-full bg-[#0788F9] text-white"
                  aria-label="Send message"
                >
                  <Send className="h-3.5 w-3.5" />
                </button>
              </form>
            </div>
          )}
        </div>
      )}

      {/* SCREEN D: PHONEBOX NAS OVERVIEW (iOS 10 Grouped Modules) */}
      {activeScreen === 'nas_overview' && (
        <div className="flex flex-1 flex-col overflow-hidden">
          <div className={`flex items-center justify-between border-b px-4 py-2.5 ${divider}`}>
            <button onClick={() => onNavigate('home')} className={`flex items-center gap-0.5 text-xs font-medium ${accent}`}>
              <ChevronLeft className="h-4 w-4" /> Home
            </button>
            <span className="text-sm font-semibold">OrbitNAS</span>
            <button onClick={onEnterDeskMode} className={`text-[11px] font-semibold ${accent}`}>
              Desk Mode
            </button>
          </div>

          <div className="thin-scroll flex-1 space-y-3 overflow-y-auto p-3.5">
            <div className={`flex items-center justify-between rounded-xl border px-3 py-2 text-[10px] ${card}`}>
              <span className="font-semibold">Demo telemetry</span>
              <span className={muted}>
                {route === 'offline' ? 'Cached' : 'Mock'} · Last updated {lastUpdated}
              </span>
            </div>
            <div className={`rounded-2xl border p-3.5 ${card}`}>
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-xs font-bold">Acer Ubuntu Server</div>
                  <div className={`font-mono text-[10px] ${muted}`}>
                    {route === 'lan'
                      ? 'LAN · 192.168.1.42:8000'
                      : route === 'tailscale'
                      ? 'Tailscale · orbitnas.tail8f2a.ts.net'
                      : 'Offline · Cached ' + lastUpdated}
                  </div>
                </div>
                <button
                  onClick={onRefresh}
                  className={`flex h-8 w-8 items-center justify-center rounded-lg ${sub}`}
                  aria-label="Refresh NAS"
                >
                  <RefreshCw className="h-3.5 w-3.5" />
                </button>
              </div>
              <div className={`mt-3 flex items-center justify-between border-t pt-2.5 text-[11px] ${divider}`}>
                <span className={muted}>Uptime: 14d 06h</span>
                <span className={route === 'offline' ? 'font-semibold text-[#FF3B30]' : 'font-semibold text-[#34C759]'}>
                  {route === 'offline' ? 'Unreachable' : 'Healthy'}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div className={`rounded-2xl border p-3 ${card}`}>
                <div className={`text-[10px] ${muted}`}>CPU Usage</div>
                <div className="mt-1 font-mono text-xl font-bold tabular-nums">
                  {cpuPct.toFixed(1)}%
                </div>
                <div className={`mt-2 h-1.5 overflow-hidden rounded-full ${sub}`}>
                  <div className="h-full rounded-full bg-[#0788F9]" style={{ width: `${cpuPct}%` }} />
                </div>
              </div>
              <div className={`rounded-2xl border p-3 ${card}`}>
                <div className={`text-[10px] ${muted}`}>Memory</div>
                <div className="mt-1 font-mono text-xl font-bold tabular-nums">{ramPct}%</div>
                <div className={`mt-2 font-mono text-[10px] tabular-nums ${muted}`}>
                  {ramUsedGb.toFixed(1)} / {ramTotalGb} GB
                </div>
              </div>
            </div>

            {/* NAS App Health Module (Drive, Sonora, Movies) */}
            <div className={`overflow-hidden rounded-2xl border ${card}`}>
              <div
                className={`px-3.5 py-1.5 text-[10px] font-semibold ${
                  isDark ? 'bg-[#2C2C2E]/60' : 'bg-[#E5E5EA]/70'
                }`}
              >
                ORBITNAS CLIENTS
              </div>
              <div className={`divide-y px-3.5 text-xs ${divider}`}>
                <div className="flex items-center justify-between py-2.5">
                  <span className="font-semibold">Mobile Drive</span>
                  <span className="font-mono text-[11px] text-[#0788F9]">7.42 / 12 TB</span>
                </div>
                <div className="flex items-center justify-between py-2.5">
                  <span className="font-semibold">Sonora Music</span>
                  <span className="font-mono text-[11px] text-[#FB0808]">14,280 FLAC</span>
                </div>
                <div className="flex items-center justify-between py-2.5">
                  <span className="font-semibold">Mobile Movies</span>
                  <span className="font-mono text-[11px] text-[#00C878]">1 Direct Play</span>
                </div>
              </div>
            </div>

            <div className={`rounded-2xl border p-3.5 ${card}`}>
              <div className="mb-2 flex items-center justify-between text-xs font-semibold">
                <span>Alerts &amp; Backup</span>
                <span className={`font-mono text-[10px] ${muted}`}>Synced 03:14</span>
              </div>
              <div className="space-y-1.5 text-[11px]">
                {alerts.slice(0, 2).map((a) => (
                  <div key={a.id} className="flex justify-between gap-2">
                    <span className={a.severity === 'warning' ? 'text-[#FFCC00]' : ''}>{a.title}</span>
                    <span className={`shrink-0 font-mono text-[10px] ${muted}`}>{a.timestamp}</span>
                  </div>
                ))}
              </div>
            </div>

            <button
              onClick={onEnterDeskMode}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#007AFF] py-2.5 text-xs font-semibold text-white"
            >
              <Monitor className="h-4 w-4" />
              Switch to Landscape Desk Mode
            </button>
          </div>
          {renderPhoneboxTabs()}
        </div>
      )}

      {/* SCREEN E: STORAGE */}
      {activeScreen === 'nas_storage' && (
        <div className="flex flex-1 flex-col overflow-hidden">
          <div className={`flex items-center justify-between border-b px-4 py-2.5 ${divider}`}>
            <button onClick={() => onNavigate('nas_overview')} className={`flex items-center gap-0.5 text-xs font-medium ${accent}`}>
              <ChevronLeft className="h-4 w-4" /> NAS
            </button>
            <span className="text-sm font-semibold">Storage</span>
            <span className={`font-mono text-[10px] ${muted}`}>SMART OK</span>
          </div>

          <div className="thin-scroll flex-1 space-y-3 overflow-y-auto p-3.5">
            {volumes.map((vol) => {
              const pct = Math.round((vol.usedGb / vol.totalGb) * 100);
              const usedLabel =
                vol.totalGb >= 1000
                  ? `${(vol.usedGb / 1000).toFixed(2)} TB`
                  : `${vol.usedGb} GB`;
              const totalLabel =
                vol.totalGb >= 1000
                  ? `${(vol.totalGb / 1000).toFixed(1)} TB`
                  : `${vol.totalGb} GB`;

              return (
                <div key={vol.id} className={`rounded-2xl border p-3.5 ${card}`}>
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="text-xs font-bold">{vol.name}</div>
                      <div className={`font-mono text-[10px] ${muted}`}>
                        {vol.type} · {vol.mountPoint}
                      </div>
                    </div>
                    <span className="text-[10px] font-semibold text-[#34C759]">
                      {vol.mountStatus}
                    </span>
                  </div>

                  <div className={`mt-2.5 h-2 overflow-hidden rounded-full ${sub}`}>
                    <div
                      className="h-full rounded-full bg-[#0788F9]"
                      style={{ width: `${pct}%` }}
                    />
                  </div>

                  <div className={`mt-1.5 flex items-center justify-between font-mono text-[10px] tabular-nums ${muted}`}>
                    <span>
                      {usedLabel} / {totalLabel} ({pct}%)
                    </span>
                    <span>{vol.tempC}°C · {vol.smartHealth}</span>
                  </div>
                </div>
              );
            })}
          </div>
          {renderPhoneboxTabs()}
        </div>
      )}

      {/* SCREEN F: SERVICES */}
      {activeScreen === 'nas_services' && (
        <div className="flex flex-1 flex-col overflow-hidden">
          <div className={`flex items-center justify-between border-b px-4 py-2.5 ${divider}`}>
            <button onClick={() => onNavigate('nas_overview')} className={`flex items-center gap-0.5 text-xs font-medium ${accent}`}>
              <ChevronLeft className="h-4 w-4" /> NAS
            </button>
            <span className="text-sm font-semibold">Services</span>
            <span className={`font-mono text-[10px] ${muted}`}>{services.length} active</span>
          </div>

          <div className="thin-scroll flex-1 divide-y overflow-y-auto px-3.5 py-2">
            {services.map((svc) => (
              <button
                key={svc.id}
                onClick={() => setSelectedService(svc)}
                className={`flex w-full items-center justify-between border-b py-3 text-left last:border-b-0 ${divider}`}
              >
                <div className="min-w-0 pr-2">
                  <div className="text-xs font-bold">{svc.name}</div>
                  <div className={`truncate font-mono text-[10px] ${muted}`}>
                    Port :{svc.port} · {svc.detail}
                  </div>
                </div>
                <div className="flex shrink-0 items-center gap-1.5">
                  <span
                    className={`text-[11px] font-semibold ${
                      svc.status === 'Running'
                        ? 'text-[#34C759]'
                        : svc.status === 'Warning'
                        ? 'text-[#FFCC00]'
                        : 'text-[#FF3B30]'
                    }`}
                  >
                    {svc.status}
                  </span>
                  <ChevronRight className={`h-3.5 w-3.5 ${muted}`} />
                </div>
              </button>
            ))}
          </div>
          {renderPhoneboxTabs()}
        </div>
      )}

      {/* SCREEN G: SETTINGS (Authentic iOS 10 Grouped Sections & Green Switches) */}
      {activeScreen === 'nas_settings' && (
        <div className="flex flex-1 flex-col overflow-hidden">
          <div className={`flex items-center justify-between border-b px-4 py-2.5 ${divider}`}>
            <button onClick={() => onNavigate('nas_overview')} className={`flex items-center gap-0.5 text-xs font-medium ${accent}`}>
              <ChevronLeft className="h-4 w-4" /> NAS
            </button>
            <span className="text-sm font-semibold">Settings</span>
            <span className="w-10" />
          </div>

          <div className="thin-scroll flex-1 space-y-4 overflow-y-auto p-3.5 text-xs">
            <div>
              <div className={`mb-1.5 px-1 text-[10px] font-semibold uppercase ${muted}`}>
                Appearance &amp; Desk
              </div>
              <div className={`divide-y rounded-2xl border ${card} ${divider}`}>
                <div className="flex items-center justify-between px-3.5 py-2.5">
                  <span className="font-medium">Dark Mode (Complete Black)</span>
                  {renderIos10Switch(isDark, onToggleTheme, 'Toggle Dark Mode')}
                </div>
                <div className="flex items-center justify-between px-3.5 py-2.5">
                  <span className="font-medium">Keep Awake in Desk Mode</span>
                  {renderIos10Switch(autoWakeDesk, () => setAutoWakeDesk((v) => !v), 'Keep Awake')}
                </div>
                <div className="flex items-center justify-between px-3.5 py-2.5">
                  <span className="font-medium">Launch Desk on Charging</span>
                  {renderIos10Switch(dockOnCharge, () => setDockOnCharge((v) => !v), 'Launch Desk on Charging')}
                </div>
                <div className="flex items-center justify-between px-3.5 py-2.5">
                  <span className="font-medium">NAS Alert Banners</span>
                  {renderIos10Switch(pushAlerts, () => setPushAlerts((v) => !v), 'Alert Banners')}
                </div>
              </div>
            </div>

            <div>
              <div className={`mb-1.5 px-1 text-[10px] font-semibold uppercase ${muted}`}>
                OrbitNAS Connectivity
              </div>
              <div className={`space-y-2.5 rounded-2xl border p-3.5 ${card}`}>
                <div>
                  <label className={`block text-[10px] ${muted}`}>LAN Endpoint</label>
                  <input
                    value={lanEndpoint}
                    onChange={(e) => setLanEndpoint(e.target.value)}
                    className={`mt-1 w-full rounded-lg border px-2.5 py-1.5 font-mono text-[10px] ${card}`}
                  />
                </div>
                <div>
                  <label className={`block text-[10px] ${muted}`}>Tailscale Endpoint</label>
                  <input
                    value={tsEndpoint}
                    onChange={(e) => setTsEndpoint(e.target.value)}
                    className={`mt-1 w-full rounded-lg border px-2.5 py-1.5 font-mono text-[10px] ${card}`}
                  />
                </div>
                <div className="flex items-center justify-between pt-1">
                  <span className={muted}>Route Simulation</span>
                  <div className={`flex gap-1 rounded-lg p-0.5 ${sub}`}>
                    {(['lan', 'tailscale', 'offline'] as const).map((r) => (
                      <button
                        key={r}
                        onClick={() => onSetRoute(r)}
                        className={`rounded-md px-2 py-0.5 text-[10px] font-semibold uppercase ${
                          route === r ? 'bg-[#007AFF] text-white' : muted
                        }`}
                      >
                        {r === 'tailscale' ? 'TS' : r}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            <div className={`space-y-2.5 rounded-2xl border p-3.5 ${card}`}>
              <div className="flex items-center justify-between">
                <span className="font-semibold">Refresh Interval</span>
                <div className={`flex gap-1 rounded-lg p-0.5 ${sub}`}>
                  {([5, 15, 30] as const).map((s) => (
                    <button
                      key={s}
                      onClick={() => setRefreshSec(s)}
                      className={`rounded-md px-2 py-0.5 font-mono text-[10px] font-semibold ${
                        refreshSec === s ? 'bg-[#007AFF] text-white' : muted
                      }`}
                    >
                      {s}s
                    </button>
                  ))}
                </div>
              </div>
              <button
                onClick={runFailoverTest}
                className="w-full rounded-xl bg-[#007AFF] py-2 text-[11px] font-semibold text-white"
              >
                Run LAN → Tailscale Diagnostics
              </button>
              {diagLog && (
                <div className={`rounded-lg p-2 font-mono text-[10px] ${sub}`}>{diagLog}</div>
              )}
            </div>
          </div>
          {renderPhoneboxTabs()}
        </div>
      )}

      {/* Service Log & Restart Modal */}
      {selectedService && (
        <div className="absolute inset-0 z-40 flex items-end bg-black/65">
          <div className={`w-full rounded-t-3xl border-t p-4 ${card}`}>
            <div className="mb-2 flex items-start justify-between">
              <div>
                <div className="text-sm font-bold">{selectedService.name}</div>
                <div className={`font-mono text-[10px] ${muted}`}>
                  :{selectedService.port} · Checked {selectedService.lastChecked}
                </div>
              </div>
              <button
                onClick={() => {
                  setSelectedService(null);
                  setConfirmRestart(null);
                }}
                className={`rounded-full p-1 ${sub}`}
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className={`rounded-xl p-2.5 font-mono text-[10px] leading-relaxed ${sub}`}>
              {selectedService.recentLogs.map((l, idx) => (
                <div key={idx} className="truncate">
                  {l}
                </div>
              ))}
            </div>
            <div className="mt-3 flex justify-end gap-2">
              {confirmRestart === selectedService.id ? (
                <>
                  <button
                    onClick={() => setConfirmRestart(null)}
                    className={`rounded-xl px-3 py-2 text-xs font-medium ${sub}`}
                  >
                    Cancel
                  </button>
                  <button
                    onClick={() => {
                      onRestartService(selectedService.id);
                      setConfirmRestart(null);
                      setSelectedService(null);
                    }}
                    className="rounded-xl bg-[#FF3B30] px-3 py-2 text-xs font-semibold text-white"
                  >
                    Confirm Restart
                  </button>
                </>
              ) : (
                <button
                  onClick={() => setConfirmRestart(selectedService.id)}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#007AFF] px-4 py-2 text-xs font-semibold text-white"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Restart Service
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* TOP-PULL iOS 10 CONTROL CENTRE */}
      <Ios10ControlCentre
        open={controlCentreOpen}
        onClose={() => onToggleControlCentre(false)}
        orientation="portrait"
        theme={theme}
        onToggleTheme={onToggleTheme}
        route={route}
        onCycleRoute={cycleRoute}
        brightness={brightness}
        onChangeBrightness={onChangeBrightness}
        volume={volume}
        onChangeVolume={onChangeVolume}
        mediaPlaying={mediaPlaying}
        onToggleMediaPlaying={onToggleMediaPlaying}
        trackIndex={trackIndex}
        onSelectTrack={onSelectTrack}
        onRefreshNas={onRefresh}
        onToggleDeskMode={onEnterDeskMode}
        isDeskMode={false}
        onOpenStorage={() => onNavigate('nas_storage')}
        onOpenServices={() => onNavigate('nas_services')}
        onOpenDeskMusic={onOpenDeskMusic}
      />

      {!isPhoneboxApp && renderHomeGestureBar()}
      {isPhoneboxApp && renderHomeGestureBar()}
    </div>
  );
};

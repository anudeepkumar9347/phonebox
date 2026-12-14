import React, { useEffect, useState } from 'react';
import {
  Layers,
  Moon,
  RefreshCw,
  RotateCw,
  Smartphone,
  Sun,
  Tablet,
} from 'lucide-react';
import {
  ConnectionRoute,
  DESK_MEDIA_TRACKS,
  INITIAL_NAS_ALERTS,
  INITIAL_NAS_SERVICES,
  INITIAL_STORAGE_VOLUMES,
  NasServiceItem,
  POCO_M3_SPECS,
} from './data/phoneboxData';
import { PocoM3Frame } from './components/phonebox/PocoM3Frame';
import { MobileScreenId, PhoneModeScreens } from './components/phonebox/PhoneModeScreens';
import { DeskFaceId, DeskModeScreen } from './components/phonebox/DeskModeScreen';
import { ScreenGalleryView } from './components/phonebox/ScreenGalleryView';

type WorkspaceMode = 'portrait_phone' | 'landscape_desk' | 'gallery';

export default function App() {
  const [workspace, setWorkspace] = useState<WorkspaceMode>('portrait_phone');
  const [theme, setTheme] = useState<'light' | 'dark'>('dark');

  // Shared OrbitNAS live state across Portrait & Landscape Desk Mode
  const [route, setRoute] = useState<ConnectionRoute>('lan');
  const [cpuPct, setCpuPct] = useState(18.5);
  const [ramUsedGb, setRamUsedGb] = useState(5.8);
  const ramTotalGb = 16;
  const [netDownMbps, setNetDownMbps] = useState(42.8);
  const [netUpMbps, setNetUpMbps] = useState(11.4);
  const [cpuHistory, setCpuHistory] = useState([15, 19, 17, 22, 18, 20, 17, 18.5]);
  const [netHistory, setNetHistory] = useState([28, 34, 48, 39, 52, 44, 41, 42.8]);
  const [services, setServices] = useState<NasServiceItem[]>(INITIAL_NAS_SERVICES);
  const [lastUpdated, setLastUpdated] = useState('14:25:08');

  // Phone & Desk shared UI + Media state
  const [portraitScreen, setPortraitScreen] = useState<MobileScreenId>('home');
  const [deskFace, setDeskFace] = useState<DeskFaceId>('telemetry');
  const [showSafeAreas, setShowSafeAreas] = useState(false);
  const [brightness, setBrightness] = useState(100);
  const [volume, setVolume] = useState(68);
  const [mediaPlaying, setMediaPlaying] = useState(true);
  const [trackIndex, setTrackIndex] = useState(0);
  const [trackProgressSec, setTrackProgressSec] = useState(94);
  const [controlCentreOpen, setControlCentreOpen] = useState(false);

  // Sync Tailwind dark class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [theme]);

  // Live Sonora / Movies playback progress ticker (synced across Phone, Control Centre & Desk Player)
  useEffect(() => {
    if (!mediaPlaying) return;
    const current = DESK_MEDIA_TRACKS[trackIndex] ?? DESK_MEDIA_TRACKS[0];
    const timer = setInterval(() => {
      setTrackProgressSec((prev) => {
        if (prev + 1 >= current.durationSec) {
          setTrackIndex((idx) => (idx + 1) % DESK_MEDIA_TRACKS.length);
          return 0;
        }
        return prev + 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [mediaPlaying, trackIndex]);

  useEffect(() => {
    if (route === 'offline') return;
    const interval = setInterval(() => {
      setCpuPct((prev) => {
        const next = Math.max(8, Math.min(62, Number((prev + (Math.random() - 0.48) * 3.2).toFixed(1))));
        setCpuHistory((h) => [...h.slice(-7), next]);
        return next;
      });
      setNetDownMbps((prev) => {
        const next = Math.max(4, Math.min(76, Number((prev + (Math.random() - 0.5) * 6.5).toFixed(1))));
        setNetHistory((h) => [...h.slice(-7), next]);
        return next;
      });
      setNetUpMbps((prev) =>
        Math.max(1.2, Math.min(28, Number((prev + (Math.random() - 0.5) * 2.4).toFixed(1))))
      );
    }, 3500);
    return () => clearInterval(interval);
  }, [route]);

  const handleSelectTrack = (idx: number) => {
    setTrackIndex(idx);
    setTrackProgressSec(0);
  };

  const handleOpenDeskMusic = () => {
    setControlCentreOpen(false);
    setDeskFace('music');
    setWorkspace('landscape_desk');
  };

  const handleRefreshNas = () => {
    const now = new Date();
    const hh = String(now.getHours()).padStart(2, '0');
    const mm = String(now.getMinutes()).padStart(2, '0');
    const ss = String(now.getSeconds()).padStart(2, '0');
    setLastUpdated(`${hh}:${mm}:${ss}`);
    if (route === 'offline') {
      setRoute('lan');
    }
    setCpuPct((p) => Number(Math.max(10, Math.min(48, p + (Math.random() - 0.5) * 4)).toFixed(1)));
    setRamUsedGb((r) => Number(Math.max(4.8, Math.min(9.4, r + (Math.random() - 0.5) * 0.3)).toFixed(1)));
  };

  const handleRestartService = (serviceId: string) => {
    setServices((prev) =>
      prev.map((s) =>
        s.id === serviceId
          ? {
              ...s,
              status: 'Running',
              uptime: '0d 00h',
              lastChecked: 'Just now',
              recentLogs: [
                `${lastUpdated} INFO  Service restarted via Phonebox`,
                ...s.recentLogs.slice(0, 2),
              ],
            }
          : s
      )
    );
  };

  const cycleRoute = () => {
    setRoute((r) => (r === 'lan' ? 'tailscale' : r === 'tailscale' ? 'offline' : 'lan'));
  };

  const navLinks: { id: WorkspaceMode; label: string; icon: React.ReactNode }[] = [
    { id: 'portrait_phone', label: 'Mobile · Phone Mode', icon: <Smartphone className="h-4 w-4" /> },
    { id: 'landscape_desk', label: 'Mobile · Desk Mode', icon: <Tablet className="h-4 w-4" /> },
    { id: 'gallery', label: 'All Screens & Specs', icon: <Layers className="h-4 w-4" /> },
  ];

  const portraitScreensList: {
    id: MobileScreenId;
    label: string;
    group: 'Normal Phone' | 'Phonebox NAS';
  }[] = [
    { id: 'home', label: 'Home (Screen A)', group: 'Normal Phone' },
    { id: 'lock', label: 'Lock & Notifications', group: 'Normal Phone' },
    { id: 'phone', label: 'Phone Dialer', group: 'Normal Phone' },
    { id: 'messages', label: 'Messages', group: 'Normal Phone' },
    { id: 'nas_overview', label: 'NAS Overview (Screen D)', group: 'Phonebox NAS' },
    { id: 'nas_storage', label: 'Storage Health (Screen E)', group: 'Phonebox NAS' },
    { id: 'nas_services', label: 'Services & Logs (Screen F)', group: 'Phonebox NAS' },
    { id: 'nas_settings', label: 'Settings (Screen G)', group: 'Phonebox NAS' },
  ];

  return (
    <div className="min-h-screen bg-[#F2F2F7] text-black transition-colors dark:bg-[#171C24] dark:text-[#F4F6F9]">
      {/* Top Bar — Strict 3-Zone Contract */}
      <header className="sticky top-0 z-40 border-b border-[#D1D1D6] bg-white/95 backdrop-blur-md dark:border-[#293442] dark:bg-[#171C24]/95">
        <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-8 px-4 py-3 sm:px-6">
          {/* Zone 1: Single wordmark */}
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              setWorkspace('portrait_phone');
            }}
            className="font-display text-lg font-bold tracking-tight whitespace-nowrap shrink-0 text-black dark:text-white"
          >
            Phonebox
          </a>

          {/* Zone 2: Single-line navigation links */}
          <nav
            className="flex items-center gap-6 overflow-x-auto text-xs font-semibold sm:text-sm"
            aria-label="Workspace views"
          >
            {navLinks.map((item) => {
              const active = workspace === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setWorkspace(item.id)}
                  className={`inline-flex shrink-0 items-center gap-1.5 border-b-2 py-1 whitespace-nowrap transition-colors ${
                    active
                      ? 'border-black text-black dark:border-white dark:text-white'
                      : 'border-transparent text-[#626161] hover:text-black dark:text-[#A4A3A3] dark:hover:text-white'
                  }`}
                >
                  {item.icon}
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>

          {/* Zone 3: 1 primary action */}
          <div className="shrink-0">
            <button
              onClick={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
              className="inline-flex items-center gap-2 rounded-lg bg-black px-3.5 py-2 text-xs font-semibold whitespace-nowrap text-white transition-opacity hover:opacity-85 dark:bg-white dark:text-black"
            >
              {theme === 'dark' ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
              <span>{theme === 'dark' ? 'Light Mode' : 'Black Dark'}</span>
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[1440px] px-4 py-6 sm:px-6">
        {/* WORKSPACE 1: PORTRAIT PHONE MODE */}
        {workspace === 'portrait_phone' && (
          <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
            <div className="flex flex-col items-center lg:col-span-5">
              <PocoM3Frame
                orientation="portrait"
                showSafeAreas={showSafeAreas}
                brightness={brightness}
                theme={theme}
              >
                <PhoneModeScreens
                  activeScreen={portraitScreen}
                  onNavigate={(s) => setPortraitScreen(s)}
                  theme={theme}
                  onToggleTheme={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
                  route={route}
                  onSetRoute={setRoute}
                  cpuPct={cpuPct}
                  ramUsedGb={ramUsedGb}
                  ramTotalGb={ramTotalGb}
                  netDownMbps={netDownMbps}
                  netUpMbps={netUpMbps}
                  volumes={INITIAL_STORAGE_VOLUMES}
                  services={services}
                  alerts={INITIAL_NAS_ALERTS}
                  lastUpdated={lastUpdated}
                  onRefresh={handleRefreshNas}
                  onRestartService={handleRestartService}
                  onEnterDeskMode={() => setWorkspace('landscape_desk')}
                  onOpenDeskMusic={handleOpenDeskMusic}
                  brightness={brightness}
                  onChangeBrightness={setBrightness}
                  volume={volume}
                  onChangeVolume={setVolume}
                  mediaPlaying={mediaPlaying}
                  onToggleMediaPlaying={() => setMediaPlaying((p) => !p)}
                  trackIndex={trackIndex}
                  onSelectTrack={handleSelectTrack}
                  controlCentreOpen={controlCentreOpen}
                  onToggleControlCentre={setControlCentreOpen}
                />
              </PocoM3Frame>
            </div>

            <div className="space-y-6 lg:col-span-7">
              <div className="rounded-2xl border border-[#D1D1D6] bg-white p-6 dark:border-[#2C2C2E] dark:bg-[#1C1C1E]">
                <div>
                  <div className="text-xs font-medium text-[#626161] dark:text-[#A4A3A3]">
                    POCO M3 (citrus) · Portrait 1080 × 2340 · iOS 10 Modules &amp; Top-Pull Control Centre
                  </div>
                  <h1 className="mt-1 text-2xl font-bold tracking-tight text-black dark:text-white">
                    Normal Phone Mode &amp; OrbitNAS Dashboard
                  </h1>
                  <p className="mt-1.5 text-sm text-[#626161] dark:text-[#A4A3A3]">
                    Tap the top grabber bar inside the screen to pull down the iOS 10 Control Centre (with Light &amp; Complete Black modes and a second Media page), or switch to Landscape Desk Mode when resting on a table.
                  </p>
                </div>

                <div className="mt-5 flex flex-wrap items-center gap-2.5 border-t border-[#E5E5EA] pt-5 dark:border-[#2C2C2E]">
                  <button
                    onClick={() => setWorkspace('landscape_desk')}
                    className="inline-flex items-center gap-2 rounded-xl bg-[#007AFF] px-4 py-2 text-xs font-semibold text-white hover:opacity-90"
                  >
                    <RotateCw className="h-3.5 w-3.5" />
                    Place on Desk (Landscape Mode)
                  </button>
                  <button
                    onClick={() => setControlCentreOpen((o) => !o)}
                    className="rounded-xl border border-[#D1D1D6] bg-[#F2F2F7] px-3.5 py-2 text-xs font-semibold text-black dark:border-[#2C2C2E] dark:bg-[#2C2C2E] dark:text-white"
                  >
                    {controlCentreOpen ? 'Close Control Centre' : 'Pull Down Control Centre'}
                  </button>
                  <button
                    onClick={() => setShowSafeAreas((v) => !v)}
                    className={`rounded-xl border px-3.5 py-2 text-xs font-semibold transition-colors ${
                      showSafeAreas
                        ? 'border-[#00C878] bg-[#00C878]/15 text-[#00C878]'
                        : 'border-[#D1D1D6] bg-[#F2F2F7] text-black dark:border-[#2C2C2E] dark:bg-[#2C2C2E] dark:text-white'
                    }`}
                  >
                    {showSafeAreas ? 'Hide Safe-Area Specs' : 'Inspect Notch & Chin Safe Areas'}
                  </button>
                </div>
              </div>

              <div className="rounded-2xl border border-[#D1D1D6] bg-white p-6 dark:border-[#2C2C2E] dark:bg-[#1C1C1E]">
                <h2 className="mb-4 text-sm font-bold text-black dark:text-white">
                  Interactive Portrait Screens
                </h2>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  {(['Normal Phone', 'Phonebox NAS'] as const).map((group) => (
                    <div key={group} className="space-y-2">
                      <div className="text-xs font-semibold text-[#626161] dark:text-[#A4A3A3]">
                        {group}
                      </div>
                      <div className="space-y-1.5">
                        {portraitScreensList
                          .filter((s) => s.group === group)
                          .map((s) => (
                            <button
                              key={s.id}
                              onClick={() => {
                                setControlCentreOpen(false);
                                setPortraitScreen(s.id);
                              }}
                              className={`flex w-full items-center justify-between rounded-xl border px-3.5 py-2.5 text-left text-xs font-semibold transition-colors ${
                                portraitScreen === s.id
                                  ? 'border-black bg-black text-white dark:border-white dark:bg-white dark:text-black'
                                  : 'border-[#D1D1D6] text-black hover:bg-[#F2F2F7] dark:border-[#2C2C2E] dark:text-white dark:hover:bg-[#2C2C2E]'
                              }`}
                            >
                              <span>{s.label}</span>
                              {portraitScreen === s.id && <span>Active</span>}
                            </button>
                          ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="rounded-2xl border border-[#D1D1D6] bg-white p-6 dark:border-[#2C2C2E] dark:bg-[#1C1C1E]">
                <h2 className="mb-3 text-sm font-bold text-black dark:text-white">
                  POCO M3 Hardware &amp; Geometry Constraints
                </h2>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {POCO_M3_SPECS.map((spec) => (
                    <div
                      key={spec.label}
                      className="border-b border-[#E5E5EA] pb-2.5 text-xs dark:border-[#2C2C2E]"
                    >
                      <div className="text-[#626161] dark:text-[#A4A3A3]">{spec.label}</div>
                      <div className="mt-0.5 font-mono font-semibold text-black dark:text-white">
                        {spec.value}
                      </div>
                      <div className="mt-0.5 text-[11px] text-[#7D7C7C]">{spec.detail}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* WORKSPACE 2: LANDSCAPE DESK MODE (PLACED ON TABLE) */}
        {workspace === 'landscape_desk' && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#D1D1D6] bg-white px-5 py-4 dark:border-[#2C2C2E] dark:bg-[#1C1C1E]">
              <div>
                <div className="text-xs text-[#626161] dark:text-[#A4A3A3]">
                  POCO M3 Desk Stand · Landscape 2340 × 1080 (851 × 393 dp)
                </div>
                <h1 className="text-lg font-bold text-black dark:text-white">
                  Screen B — OrbitNAS Desk Dashboard &amp; Media Stand
                </h1>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <div className="flex items-center gap-1 rounded-lg bg-[#F2F2F7] p-1 dark:bg-[#000000]">
                  {(
                    [
                      ['telemetry', 'Ops & NAS'],
                      ['music', 'Music Player'],
                      ['nightstand', 'Focus Clock'],
                      ['storage', 'SMART & Clients'],
                    ] as const
                  ).map(([faceId, label]) => (
                    <button
                      key={faceId}
                      onClick={() => setDeskFace(faceId)}
                      className={`rounded-md px-2.5 py-1 text-xs font-semibold transition-colors ${
                        deskFace === faceId
                          ? 'bg-[#0788F9] text-white shadow-xs'
                          : 'text-[#626161] hover:text-black dark:text-[#A4A3A3] dark:hover:text-white'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>

                <div className="flex items-center gap-1 rounded-lg bg-[#F2F2F7] p-1 dark:bg-[#000000]">
                  {(
                    [
                      ['lan', 'LAN (4ms)'],
                      ['tailscale', 'Tailscale (28ms)'],
                      ['offline', 'Offline'],
                    ] as const
                  ).map(([r, label]) => (
                    <button
                      key={r}
                      onClick={() => setRoute(r)}
                      className={`rounded-md px-2.5 py-1 text-xs font-semibold transition-colors ${
                        route === r
                          ? 'bg-white text-black shadow-xs dark:bg-[#1C1C1E] dark:text-white'
                          : 'text-[#626161] hover:text-black dark:text-[#A4A3A3] dark:hover:text-white'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>

                <button
                  onClick={() => setShowSafeAreas((v) => !v)}
                  className={`rounded-lg border px-3 py-1.5 text-xs font-semibold ${
                    showSafeAreas
                      ? 'border-[#00C878] bg-[#00C878]/15 text-[#00C878]'
                      : 'border-[#D1D1D6] text-black dark:border-[#2C2C2E] dark:text-white'
                  }`}
                >
                  {showSafeAreas ? 'Hide Safe Areas' : 'Safe Areas'}
                </button>

                <button
                  onClick={handleRefreshNas}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[#D1D1D6] px-3 py-1.5 text-xs font-semibold text-black hover:bg-[#F2F2F7] dark:border-[#2C2C2E] dark:text-white"
                >
                  <RefreshCw className="h-3.5 w-3.5" />
                  Sync
                </button>

                <button
                  onClick={() => setWorkspace('portrait_phone')}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-black px-3.5 py-1.5 text-xs font-semibold text-white dark:bg-white dark:text-black"
                >
                  <Smartphone className="h-3.5 w-3.5" />
                  Pick Up (Phone Mode)
                </button>
              </div>
            </div>

            <div className="flex justify-center py-2">
              <PocoM3Frame
                orientation="landscape"
                showSafeAreas={showSafeAreas}
                brightness={brightness}
                theme={theme}
              >
                <DeskModeScreen
                  theme={theme}
                  onToggleTheme={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
                  route={route}
                  onCycleRoute={cycleRoute}
                  cpuPct={cpuPct}
                  ramUsedGb={ramUsedGb}
                  ramTotalGb={ramTotalGb}
                  netDownMbps={netDownMbps}
                  netUpMbps={netUpMbps}
                  cpuHistory={cpuHistory}
                  netHistory={netHistory}
                  volumes={INITIAL_STORAGE_VOLUMES}
                  services={services}
                  alerts={INITIAL_NAS_ALERTS}
                  lastUpdated={lastUpdated}
                  brightness={brightness}
                  onChangeBrightness={setBrightness}
                  volume={volume}
                  onChangeVolume={setVolume}
                  mediaPlaying={mediaPlaying}
                  onToggleMediaPlaying={() => setMediaPlaying((p) => !p)}
                  onSetMediaPlaying={setMediaPlaying}
                  trackIndex={trackIndex}
                  onSelectTrack={handleSelectTrack}
                  trackProgressSec={trackProgressSec}
                  onSeekTrack={setTrackProgressSec}
                  activeFace={deskFace}
                  onChangeFace={setDeskFace}
                  onRefresh={handleRefreshNas}
                  onRestartService={handleRestartService}
                  onExitDeskMode={() => setWorkspace('portrait_phone')}
                />
              </PocoM3Frame>
            </div>
          </div>
        )}

        {/* WORKSPACE 3: ALL SCREENS & SPECS GALLERY */}
        {workspace === 'gallery' && (
          <ScreenGalleryView
            onJumpToPortraitScreen={(screen) => {
              setControlCentreOpen(false);
              setPortraitScreen(screen);
              setWorkspace('portrait_phone');
            }}
            onJumpToDeskMode={() => setWorkspace('landscape_desk')}
            onJumpToControlCentre={() => {
              setPortraitScreen('home');
              setWorkspace('portrait_phone');
              setControlCentreOpen(true);
            }}
          />
        )}
      </main>
    </div>
  );
}

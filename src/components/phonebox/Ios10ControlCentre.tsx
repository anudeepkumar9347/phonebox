import React, { useState } from 'react';
import {
  Bluetooth,
  Check,
  Disc,
  Film,
  Folder,
  Monitor,
  Moon,
  Pause,
  Plane,
  Play,
  RefreshCw,
  RotateCcw,
  Server,
  Shield,
  SkipBack,
  SkipForward,
  Sun,
  Volume2,
  Wifi,
} from 'lucide-react';
import { ConnectionRoute, DESK_MEDIA_TRACKS } from '../../data/phoneboxData';

interface Ios10ControlCentreProps {
  open: boolean;
  onClose: () => void;
  orientation: 'portrait' | 'landscape';
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  route: ConnectionRoute;
  onCycleRoute: () => void;
  brightness: number;
  onChangeBrightness: (val: number) => void;
  volume: number;
  onChangeVolume: (val: number) => void;
  mediaPlaying: boolean;
  onToggleMediaPlaying: () => void;
  trackIndex: number;
  onSelectTrack: (idx: number) => void;
  onRefreshNas: () => void;
  onToggleDeskMode: () => void;
  isDeskMode: boolean;
  onOpenStorage?: () => void;
  onOpenServices?: () => void;
  onOpenDeskMusic?: () => void;
}

export const Ios10ControlCentre: React.FC<Ios10ControlCentreProps> = ({
  open,
  onClose,
  orientation,
  theme,
  onToggleTheme,
  route,
  onCycleRoute,
  brightness,
  onChangeBrightness,
  volume,
  onChangeVolume,
  mediaPlaying,
  onToggleMediaPlaying,
  trackIndex,
  onSelectTrack,
  onRefreshNas,
  onToggleDeskMode,
  isDeskMode,
  onOpenStorage,
  onOpenServices,
  onOpenDeskMusic,
}) => {
  const [ccPage, setCcPage] = useState<0 | 1>(0);
  const [airplaneOn, setAirplaneOn] = useState(false);
  const [wifiOn, setWifiOn] = useState(true);
  const [btOn, setBtOn] = useState(true);
  const [tailscaleOn, setTailscaleOn] = useState(true);
  const [rotLock, setRotLock] = useState(false);

  const currentTrack = DESK_MEDIA_TRACKS[trackIndex] ?? DESK_MEDIA_TRACKS[0];
  const isDark = theme === 'dark';
  const isLandscape = orientation === 'landscape';

  // Authentic iOS 10 frosted light vs complete-black dark surfaces (no grey-blue!)
  const cardSurface = isDark
    ? 'bg-[#1C1C1E]/92 border-white/12 text-[#FFFFFF]'
    : 'bg-[#FFFFFF]/88 border-black/10 text-[#000000]';
  const tileSurface = isDark ? 'bg-[#2C2C2E]/95' : 'bg-[#E5E5EA]/95';
  const mutedText = isDark ? 'text-[#A4A3A3]' : 'text-[#626161]';

  if (!open) return null;

  return (
    <div
      className="absolute inset-0 z-40 flex flex-col items-center bg-black/45 backdrop-blur-[2px] transition-opacity duration-200"
      onClick={onClose}
    >
      {/* Top-Anchored iOS 10 Control Centre Panel (pulls down from the top) */}
      <div
        onClick={(e) => e.stopPropagation()}
        className={`w-full transition-transform duration-200 ease-out ${
          isLandscape ? 'max-w-[540px] pt-3 px-4' : 'pt-[34px] px-3'
        }`}
      >
        <div
          className={`rounded-[24px] border p-3.5 shadow-2xl backdrop-blur-2xl ${cardSurface}`}
        >
          {/* Card 1: Main System & OrbitNAS Quick Controls */}
          {ccPage === 0 ? (
            <div className="space-y-3">
              {/* Row 1: 5 iOS 10 Circular Connectivity Toggles */}
              <div className="grid grid-cols-5 gap-2">
                {[
                  {
                    label: 'Airplane',
                    icon: Plane,
                    on: airplaneOn,
                    activeBg: '#FF9500',
                    toggle: () => setAirplaneOn((v) => !v),
                  },
                  {
                    label: 'Wi-Fi',
                    icon: Wifi,
                    on: wifiOn,
                    activeBg: '#0788F9',
                    toggle: () => setWifiOn((v) => !v),
                  },
                  {
                    label: 'Bluetooth',
                    icon: Bluetooth,
                    on: btOn,
                    activeBg: '#0788F9',
                    toggle: () => setBtOn((v) => !v),
                  },
                  {
                    label: 'Tailscale',
                    icon: Shield,
                    on: tailscaleOn,
                    activeBg: '#34C759',
                    toggle: () => setTailscaleOn((v) => !v),
                  },
                  {
                    label: 'Rot. Lock',
                    icon: RotateCcw,
                    on: rotLock,
                    activeBg: '#FB0808',
                    toggle: () => setRotLock((v) => !v),
                  },
                ].map((item) => {
                  const Icon = item.icon;
                  return (
                    <button
                      key={item.label}
                      onClick={item.toggle}
                      className="flex flex-col items-center gap-1"
                    >
                      <div
                        className={`flex h-10 w-10 items-center justify-center rounded-full transition-colors ${
                          item.on ? 'text-white' : tileSurface
                        }`}
                        style={item.on ? { backgroundColor: item.activeBg } : undefined}
                      >
                        <Icon className="h-4 w-4" />
                      </div>
                      <span className={`text-[9px] font-medium ${mutedText}`}>
                        {item.label}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Row 2: Brightness & Volume iOS 10 Sliders */}
              <div className={`space-y-2.5 rounded-[16px] px-3 py-2.5 ${tileSurface}`}>
                <div className="flex items-center gap-2.5">
                  <Sun className={`h-3.5 w-3.5 ${mutedText}`} />
                  <input
                    type="range"
                    min={45}
                    max={100}
                    value={brightness}
                    onChange={(e) => onChangeBrightness(Number(e.target.value))}
                    aria-label="Brightness"
                    className="h-1 flex-1 accent-[#0788F9]"
                  />
                  <Sun className="h-4 w-4" />
                </div>
                <div className="flex items-center gap-2.5">
                  <Volume2 className={`h-3.5 w-3.5 ${mutedText}`} />
                  <input
                    type="range"
                    min={0}
                    max={100}
                    value={volume}
                    onChange={(e) => onChangeVolume(Number(e.target.value))}
                    aria-label="Volume"
                    className="h-1 flex-1 accent-[#0788F9]"
                  />
                  <span className="w-7 text-right font-mono text-[10px] tabular-nums">
                    {volume}%
                  </span>
                </div>
              </div>

              {/* Row 3: iOS 10 Wide Pills (Theme Switch + OrbitNAS Route like AirDrop / Night Shift) */}
              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={onToggleTheme}
                  className={`flex items-center gap-2.5 rounded-[14px] px-3 py-2.5 text-left transition-colors ${tileSurface}`}
                >
                  <div
                    className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full ${
                      isDark ? 'bg-white text-black' : 'bg-black text-white'
                    }`}
                  >
                    {isDark ? <Moon className="h-3.5 w-3.5" /> : <Sun className="h-3.5 w-3.5" />}
                  </div>
                  <div className="min-w-0">
                    <div className="truncate text-[11px] font-semibold">
                      {isDark ? 'Dark: Black' : 'Light Mode'}
                    </div>
                    <div className={`truncate text-[9px] ${mutedText}`}>
                      Tap to switch
                    </div>
                  </div>
                </button>

                <button
                  onClick={onCycleRoute}
                  className={`flex items-center gap-2.5 rounded-[14px] px-3 py-2.5 text-left transition-colors ${tileSurface}`}
                >
                  <div
                    className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-white"
                    style={{
                      backgroundColor:
                        route === 'lan'
                          ? '#34C759'
                          : route === 'tailscale'
                          ? '#0788F9'
                          : '#FF3B30',
                    }}
                  >
                    <Server className="h-3.5 w-3.5" />
                  </div>
                  <div className="min-w-0">
                    <div className="truncate text-[11px] font-semibold">
                      {route === 'lan'
                        ? 'Route: LAN'
                        : route === 'tailscale'
                        ? 'Tailscale'
                        : 'NAS Offline'}
                    </div>
                    <div className={`truncate text-[9px] ${mutedText}`}>
                      {route === 'lan' ? '192.168.1.42' : route === 'tailscale' ? 'MagicDNS' : 'Cached'}
                    </div>
                  </div>
                </button>
              </div>

              {/* Row 4: 4 iOS 10 Utility Tiles (Desk Mode, Sync NAS, Drive Storage, Services) */}
              <div className="grid grid-cols-4 gap-2">
                <button
                  onClick={() => {
                    onClose();
                    onToggleDeskMode();
                  }}
                  className={`flex flex-col items-center justify-center gap-1 rounded-[14px] py-2.5 ${
                    isDeskMode ? 'bg-[#0788F9] text-white' : tileSurface
                  }`}
                >
                  <Monitor className="h-4 w-4" />
                  <span className="text-[9px] font-semibold">
                    {isDeskMode ? 'Phone' : 'Desk'}
                  </span>
                </button>

                <button
                  onClick={() => {
                    onRefreshNas();
                    onClose();
                  }}
                  className={`flex flex-col items-center justify-center gap-1 rounded-[14px] py-2.5 ${tileSurface}`}
                >
                  <RefreshCw className="h-4 w-4" />
                  <span className="text-[9px] font-semibold">Sync NAS</span>
                </button>

                <button
                  onClick={() => {
                    onClose();
                    onOpenStorage?.();
                  }}
                  className={`flex flex-col items-center justify-center gap-1 rounded-[14px] py-2.5 ${tileSurface}`}
                >
                  <Folder className="h-4 w-4 text-[#FFBE23]" />
                  <span className="text-[9px] font-semibold">Storage</span>
                </button>

                <button
                  onClick={() => {
                    onClose();
                    onOpenServices?.();
                  }}
                  className={`flex flex-col items-center justify-center gap-1 rounded-[14px] py-2.5 ${tileSurface}`}
                >
                  <Check className="h-4 w-4 text-[#34C759]" />
                  <span className="text-[9px] font-semibold">Services</span>
                </button>
              </div>
            </div>
          ) : (
            /* Card 2: iOS 10 Now Playing Media & OrbitNAS Audio/Video Card */
            <div className="space-y-3">
              <div className="flex items-center justify-between text-[11px] font-semibold">
                <span className={mutedText}>ORBITNAS MEDIA</span>
                <button
                  onClick={() => {
                    onClose();
                    onOpenDeskMusic?.();
                  }}
                  className="text-[#FB0808] hover:underline"
                >
                  Open Desk Player →
                </button>
              </div>

              <div className={`flex items-center gap-3 rounded-[16px] p-3 ${tileSurface}`}>
                <div
                  className="flex h-12 w-12 shrink-0 items-center justify-center rounded-[10px] text-white"
                  style={{ backgroundColor: currentTrack.accentHex }}
                >
                  {currentTrack.source === 'Mobile Movies' ? (
                    <Film className="h-6 w-6" />
                  ) : (
                    <Disc className="h-6 w-6" />
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="truncate text-sm font-semibold">{currentTrack.title}</div>
                  <div className={`truncate text-xs ${mutedText}`}>
                    {currentTrack.artist} · {currentTrack.source}
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-around py-1">
                <button
                  onClick={() =>
                    onSelectTrack(
                      (trackIndex - 1 + DESK_MEDIA_TRACKS.length) % DESK_MEDIA_TRACKS.length
                    )
                  }
                  className="p-2"
                  aria-label="Previous media"
                >
                  <SkipBack className="h-5 w-5 fill-current" />
                </button>
                <button
                  onClick={onToggleMediaPlaying}
                  className="flex h-11 w-11 items-center justify-center rounded-full text-white"
                  style={{ backgroundColor: currentTrack.accentHex }}
                  aria-label={mediaPlaying ? 'Pause' : 'Play'}
                >
                  {mediaPlaying ? (
                    <Pause className="h-5 w-5" />
                  ) : (
                    <Play className="ml-0.5 h-5 w-5 fill-current" />
                  )}
                </button>
                <button
                  onClick={() => onSelectTrack((trackIndex + 1) % DESK_MEDIA_TRACKS.length)}
                  className="p-2"
                  aria-label="Next media"
                >
                  <SkipForward className="h-5 w-5 fill-current" />
                </button>
              </div>

              <div className={`flex items-center gap-2.5 rounded-[14px] px-3 py-2 ${tileSurface}`}>
                <Volume2 className={`h-4 w-4 ${mutedText}`} />
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={volume}
                  onChange={(e) => onChangeVolume(Number(e.target.value))}
                  aria-label="Media volume"
                  className="h-1 flex-1 accent-[#FB0808]"
                />
                <span className="font-mono text-[10px] tabular-nums">{volume}%</span>
              </div>
            </div>
          )}

          {/* Bottom iOS 10 Control Centre Pager Dots & Pull-Up Close Handle */}
          <div className="mt-3 flex flex-col items-center gap-2">
            <div className="flex items-center gap-2">
              <button
                onClick={() => setCcPage(0)}
                className={`h-1.5 rounded-full transition-all ${
                  ccPage === 0
                    ? `w-4 ${isDark ? 'bg-white' : 'bg-black'}`
                    : `w-1.5 ${isDark ? 'bg-white/30' : 'bg-black/25'}`
                }`}
                aria-label="System controls page"
              />
              <button
                onClick={() => setCcPage(1)}
                className={`h-1.5 rounded-full transition-all ${
                  ccPage === 1
                    ? `w-4 ${isDark ? 'bg-white' : 'bg-black'}`
                    : `w-1.5 ${isDark ? 'bg-white/30' : 'bg-black/25'}`
                }`}
                aria-label="Media controls page"
              />
            </div>
            <button
              onClick={onClose}
              aria-label="Close Control Centre"
              className={`h-1 w-10 rounded-full ${
                isDark ? 'bg-white/30' : 'bg-black/25'
              }`}
            />
          </div>
        </div>
      </div>
    </div>
  );
};

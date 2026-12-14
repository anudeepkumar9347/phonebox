export type ConnectionRoute = 'lan' | 'tailscale' | 'offline';

export interface HardwareSpecRow {
  label: string;
  value: string;
  detail: string;
}

export interface StorageVolume {
  id: string;
  name: string;
  type: 'NVMe' | 'HDD' | 'MergerFS Pool';
  mountPoint: string;
  usedGb: number;
  totalGb: number;
  mountStatus: 'Mounted · rw' | 'Mounted · ro' | 'Degraded';
  tempC: number;
  smartHealth: 'Healthy' | 'Warning';
  note: string;
}

export interface NasServiceItem {
  id: string;
  name: string;
  category: 'Core' | 'Docker' | 'Media' | 'Storage';
  port: number;
  status: 'Running' | 'Warning' | 'Stopped';
  uptime: string;
  lastChecked: string;
  cpuPct: number;
  memMb: number;
  detail: string;
  recentLogs: string[];
}

export interface NasAlert {
  id: string;
  severity: 'info' | 'warning' | 'critical';
  title: string;
  detail: string;
  timestamp: string;
}

export interface PhoneCallRecord {
  id: string;
  name: string;
  number: string;
  type: 'Incoming' | 'Outgoing' | 'Missed';
  time: string;
  duration?: string;
}

export interface PhoneMessageThread {
  id: string;
  sender: string;
  initials: string;
  preview: string;
  time: string;
  unread: boolean;
  messages: { id: string; fromMe: boolean; text: string; time: string }[];
}

export interface DeskMediaTrack {
  id: string;
  title: string;
  artist: string;
  album: string;
  source: 'Sonora FLAC' | 'Mobile Movies';
  codec: string;
  durationSec: number;
  accentHex: string;
  coverMotif: 'waves' | 'vinyl' | 'prism' | 'cinema';
}

export interface ActiveClientSession {
  id: string;
  client: string;
  device: string;
  activity: string;
  bandwidthMbps: number;
  route: 'LAN' | 'Tailscale';
}

export const POCO_M3_SPECS: HardwareSpecRow[] = [
  { label: 'Device / Codename', value: 'POCO M3 (citrus)', detail: 'Host OS: Ubuntu Touch / Lomiri' },
  { label: 'Display Panel', value: '6.53" IPS LCD · 60 Hz', detail: 'Waterdrop notch, rounded bottom corners, visible lower chin' },
  { label: 'Physical Resolution', value: '1080 × 2340 px', detail: '19.5:9 aspect ratio (~395 ppi)' },
  { label: 'Logical Coordinates', value: '393 × 851 dp', detail: 'Scale factor ~2.75x (never 1px = 1 QML unit)' },
  { label: 'Safe Area Clearance', value: 'Top 32dp · Bottom 24dp', detail: 'Zero critical UI behind waterdrop notch or bottom gesture chin' },
  { label: 'SoC / GPU', value: 'Snapdragon 662 · Adreno 610', detail: '6 GB RAM · 64 GB storage · Restrained blur for 60 Hz smoothness' },
];

export const PHONEBOX_PALETTE_TOKENS = {
  dark: [
    { token: 'Canvas', hex: '#171C24', purpose: 'Deep charcoal/slate application background' },
    { token: 'Card / Surface', hex: '#222A35', purpose: 'Elevated dark slate panels' },
    { token: 'Elevated Surface', hex: '#293442', purpose: 'Mini-player & floating overlays' },
    { token: 'Divider / Track', hex: 'rgba(255,255,255,0.10)', purpose: 'Subtle neutral hairline borders' },
    { token: 'Primary Text', hex: '#F4F6F9', purpose: 'Soft-white headlines & metrics' },
    { token: 'Secondary Text', hex: '#AAB4C1', purpose: 'Supporting metadata' },
  ],
  light: [
    { token: 'Grouped Canvas', hex: '#F2F2F7', purpose: 'iOS 10-inspired light background' },
    { token: 'Primary Surface', hex: '#FFFFFF', purpose: 'Mobile Drive & elevated light cards' },
    { token: 'Secondary Surface', hex: '#E5E5EA', purpose: 'Search fields & segmented tracks' },
    { token: 'Primary Text', hex: '#000000', purpose: 'High-contrast dark ink' },
    { token: 'Secondary Text', hex: '#626161', purpose: 'Supporting labels' },
    { token: 'Separator', hex: '#D1D1D6', purpose: 'Hairline dividers' },
  ],
  appAccents: [
    { token: 'Mobile Drive', hex: '#0788F9', purpose: 'White #FFFFFF utility · #FFBE23 folders' },
    { token: 'Sonora Music', hex: '#FB0808', purpose: 'Black #000000 / Light #F2F2F7 · Red accent' },
    { token: 'Mobile Movies', hex: '#00C878', purpose: 'Black #000000 cinema · Mint green accent' },
  ],
};

export const INITIAL_STORAGE_VOLUMES: StorageVolume[] = [
  {
    id: 'vol-mergerfs',
    name: 'OrbitPool (MergerFS)',
    type: 'MergerFS Pool',
    mountPoint: '/srv/orbitpool',
    usedGb: 7420,
    totalGb: 12000,
    mountStatus: 'Mounted · rw',
    tempC: 37,
    smartHealth: 'Healthy',
    note: 'Unified media, Drive files, and automated backups across HDD1 + HDD2',
  },
  {
    id: 'vol-nvme',
    name: 'NVMe App & OS Drive',
    type: 'NVMe',
    mountPoint: '/var/lib/docker',
    usedGb: 238,
    totalGb: 500,
    mountStatus: 'Mounted · rw',
    tempC: 44,
    smartHealth: 'Healthy',
    note: 'Ubuntu Server LTS, OrbitNAS Python API, Docker volumes',
  },
  {
    id: 'vol-hdd1',
    name: 'Seagate IronWolf 8 TB (Bay 1)',
    type: 'HDD',
    mountPoint: '/mnt/disk1',
    usedGb: 5120,
    totalGb: 8000,
    mountStatus: 'Mounted · rw',
    tempC: 38,
    smartHealth: 'Healthy',
    note: 'Mobile Movies 4K library & Sonora FLAC archive',
  },
  {
    id: 'vol-hdd2',
    name: 'WD Red Plus 4 TB (Bay 2)',
    type: 'HDD',
    mountPoint: '/mnt/disk2',
    usedGb: 2300,
    totalGb: 4000,
    mountStatus: 'Mounted · rw',
    tempC: 36,
    smartHealth: 'Healthy',
    note: 'Mobile Drive storage & automated nightly snapshots',
  },
];

export const INITIAL_NAS_SERVICES: NasServiceItem[] = [
  {
    id: 'svc-api',
    name: 'OrbitNAS API',
    category: 'Core',
    port: 8000,
    status: 'Running',
    uptime: '14d 06h',
    lastChecked: 'Just now',
    cpuPct: 2.1,
    memMb: 184,
    detail: 'Python REST backend · /api/health OK',
    recentLogs: [
      '14:24:11 INFO  GET /api/system/status 200 (4ms)',
      '14:24:11 INFO  GET /api/storage 200 (6ms)',
      '14:23:56 INFO  Tailscale peer verified (100.84.12.9)',
    ],
  },
  {
    id: 'svc-web',
    name: 'OrbitNAS Web UI',
    category: 'Core',
    port: 4173,
    status: 'Running',
    uptime: '14d 06h',
    lastChecked: 'Just now',
    cpuPct: 0.4,
    memMb: 92,
    detail: 'JavaScript web console · Port 4173',
    recentLogs: [
      '14:20:03 INFO  Static assets served to 192.168.1.18',
      '14:12:41 INFO  Session token refreshed',
    ],
  },
  {
    id: 'svc-drive',
    name: 'Mobile Drive Sync',
    category: 'Storage',
    port: 8080,
    status: 'Warning',
    uptime: '6d 02h',
    lastChecked: '12s ago',
    cpuPct: 3.6,
    memMb: 512,
    detail: 'Upload queue: 1 failed transfer (Holiday_Clip_03.mp4)',
    recentLogs: [
      '14:23:12 WARN  Chunk retry queued for Holiday_Clip_03.mp4',
      '14:21:04 INFO  Camera Roll sync from POCO M3 completed',
    ],
  },
  {
    id: 'svc-music',
    name: 'Sonora Music Server',
    category: 'Media',
    port: 4533,
    status: 'Running',
    uptime: '14d 06h',
    lastChecked: 'Just now',
    cpuPct: 0.7,
    memMb: 145,
    detail: 'FLAC music library indexed · 14,280 tracks',
    recentLogs: [
      '14:10:00 INFO  Subsonic API heartbeat OK',
    ],
  },
  {
    id: 'svc-movies',
    name: 'Mobile Movies Stream',
    category: 'Media',
    port: 8096,
    status: 'Running',
    uptime: '9d 14h',
    lastChecked: 'Just now',
    cpuPct: 11.4,
    memMb: 1240,
    detail: '1 active Direct Play stream · Solaris Drift (4K HDR)',
    recentLogs: [
      '14:18:45 INFO  DirectPlay started: 4K HEVC (28.4 Mbps)',
      '13:55:10 INFO  OMDb metadata sync finished in 8.4s',
    ],
  },
  {
    id: 'svc-docker',
    name: 'Docker Compose Engine',
    category: 'Docker',
    port: 2375,
    status: 'Running',
    uptime: '14d 06h',
    lastChecked: 'Just now',
    cpuPct: 4.8,
    memMb: 640,
    detail: '11 / 12 containers healthy',
    recentLogs: [
      '14:22:00 INFO  Container healthcheck pass: drive, sonora, movies, caddy',
      '14:05:19 WARN  restic-backup container exited 0 (scheduled run complete)',
    ],
  },
];

export const INITIAL_NAS_ALERTS: NasAlert[] = [
  {
    id: 'al-1',
    severity: 'warning',
    title: 'Mobile Drive upload retry pending',
    detail: 'Holiday_Clip_03.mp4 paused on LAN socket reset.',
    timestamp: '12m ago',
  },
  {
    id: 'al-2',
    severity: 'info',
    title: 'Nightly MergerFS snapshot verified',
    detail: 'Acer OrbitNAS backup completed · 0 checksum errors.',
    timestamp: '03:14 today',
  },
  {
    id: 'al-3',
    severity: 'info',
    title: 'Tailscale MagicDNS handshake active',
    detail: 'Failover route orbitnas.tail8f2a.ts.net ready.',
    timestamp: '08:00 today',
  },
];

export const ORBITNAS_API_ENDPOINTS = [
  { method: 'GET', path: '/api/health', responsibility: 'API liveness & route latency' },
  { method: 'GET', path: '/api/system/status', responsibility: 'CPU %, memory used/total, uptime, temp' },
  { method: 'GET', path: '/api/storage', responsibility: 'NVMe, HDDs & MergerFS pool metrics' },
  { method: 'GET', path: '/api/network', responsibility: 'Upload / download throughput Mbps' },
  { method: 'GET', path: '/api/services', responsibility: 'Docker, Drive, Sonora & Movies health' },
  { method: 'GET', path: '/api/alerts', responsibility: 'Warnings, SMART notices & failures' },
];

export const PHONE_CALL_RECORDS: PhoneCallRecord[] = [
  { id: 'c1', name: 'Mom', number: '+91 98400 11204', type: 'Incoming', time: '12:48', duration: '4m 12s' },
  { id: 'c2', name: 'Arjun Patel', number: '+91 98201 44589', type: 'Missed', time: '11:15' },
  { id: 'c3', name: 'OrbitLab Fiber Support', number: '1800-419-2211', type: 'Outgoing', time: 'Yesterday', duration: '7m 04s' },
  { id: 'c4', name: 'Kiran Nair', number: '+91 99001 77320', type: 'Incoming', time: 'Yesterday', duration: '2m 38s' },
];

export const INITIAL_SMS_THREADS: PhoneMessageThread[] = [
  {
    id: 'm1',
    sender: 'Arjun Patel',
    initials: 'AP',
    preview: 'Did you stream Solaris Drift from OrbitNAS yet?',
    time: '13:52',
    unread: true,
    messages: [
      { id: 'sm1', fromMe: false, text: 'Did you stream Solaris Drift from OrbitNAS yet?', time: '13:52' },
      { id: 'sm2', fromMe: true, text: 'Watching it tonight via Mobile Movies on the home LAN.', time: '13:55' },
    ],
  },
  {
    id: 'm2',
    sender: 'Mom',
    initials: 'M',
    preview: 'Uploaded the trip photos to Mobile Drive.',
    time: '12:51',
    unread: false,
    messages: [
      { id: 'sm3', fromMe: false, text: 'Uploaded the trip photos to Mobile Drive.', time: '12:51' },
      { id: 'sm4', fromMe: true, text: 'Saw them land in the Camera Roll folder!', time: '12:54' },
    ],
  },
];

export const DESK_MEDIA_TRACKS: DeskMediaTrack[] = [
  {
    id: 'trk-1',
    title: 'Drawn Into Orbit',
    artist: 'Kiasmos & Nils Frahm',
    album: 'OrbitNAS Acoustic Sessions',
    source: 'Sonora FLAC',
    codec: 'FLAC · 24-bit / 96 kHz',
    durationSec: 274,
    accentHex: '#FB0808',
    coverMotif: 'vinyl',
  },
  {
    id: 'trk-2',
    title: 'Near Light',
    artist: 'Olafur Arnalds',
    album: 'Living Room Songs',
    source: 'Sonora FLAC',
    codec: 'FLAC · 16-bit / 44.1 kHz',
    durationSec: 212,
    accentHex: '#FB0808',
    coverMotif: 'waves',
  },
  {
    id: 'trk-3',
    title: 'Midnight Telemetry',
    artist: 'Rival Consoles',
    album: 'Nightstand Synth Works',
    source: 'Sonora FLAC',
    codec: 'FLAC · 24-bit / 48 kHz',
    durationSec: 308,
    accentHex: '#0788F9',
    coverMotif: 'prism',
  },
  {
    id: 'trk-4',
    title: 'Solaris Drift (Director Cut)',
    artist: 'Mobile Movies Direct Play',
    album: '4K HDR10 Cinema Queue',
    source: 'Mobile Movies',
    codec: '4K HEVC · 28.4 Mbps',
    durationSec: 6420,
    accentHex: '#00C878',
    coverMotif: 'cinema',
  },
];

export const AUDIO_OUTPUT_TARGETS = [
  'POCO M3 Stereo',
  'Desk USB-C DAC',
  'Living Room BT',
] as const;

export const ACTIVE_CLIENT_SESSIONS: ActiveClientSession[] = [
  {
    id: 'cli-1',
    client: 'Mobile Movies',
    device: 'Living Room 4K TV',
    activity: 'Direct Play · Solaris Drift',
    bandwidthMbps: 28.4,
    route: 'LAN',
  },
  {
    id: 'cli-2',
    client: 'Sonora Music',
    device: 'POCO M3 Desk Stand',
    activity: 'FLAC Stream · 24-bit/96kHz',
    bandwidthMbps: 3.2,
    route: 'LAN',
  },
  {
    id: 'cli-3',
    client: 'Mobile Drive',
    device: 'MacBook Pro · Anudeep',
    activity: 'Syncing /Photos/2026-Dec',
    bandwidthMbps: 11.2,
    route: 'Tailscale',
  },
];

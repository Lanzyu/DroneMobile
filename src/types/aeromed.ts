import { Box, History, Home, Navigation, Package } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

export type UserRole = 'Tenaga Medis' | 'Penerima Posko';
export type Page = 'dashboard' | 'order' | 'live' | 'handover' | 'history' | 'settings';
export type MissionPhase = 'Lepas Landas' | 'Jelajah' | 'Pemindaian AI' | 'Hover Titik Antar';
export type HistoryFilter = 'Semua' | 'Selesai' | 'Tersinkron Offline';
export type NetworkMode = '4G LTE' | 'Satelit IoT';

export type UserProfile = {
  id: string;
  name: string;
  organization: string;
  role: UserRole;
  email: string;
  password: string;
};

export type Mission = {
  id: string;
  createdAt: string;
  destination: string;
  coordinates: string;
  category: string;
  coldChain: boolean;
  weight: number;
  platform: string;
  maxRadius: number;
  distance: number;
  progress: number;
  phase: MissionPhase;
  temperature: number;
  latitude: number;
  longitude: number;
  eta: number;
};

export type CompletedMission = Mission & {
  completedAt: string;
  syncStatus: 'Selesai' | 'Tersinkron Offline';
  proofTaken: boolean;
  note: string;
};

export type Toast = { message: string; kind?: 'success' | 'info' | 'warning' };
export type NavItem = { id: Page; label: string; icon: LucideIcon };
export type ExampleDestination = { label: string; destination: string; coordinates: string };

export const navItems: NavItem[] = [
  { id: 'dashboard', label: 'Dashboard', icon: Home },
  { id: 'order', label: 'Order', icon: Package },
  { id: 'live', label: 'Live', icon: Navigation },
  { id: 'handover', label: 'Handover', icon: Box },
  { id: 'history', label: 'Riwayat', icon: History },
];

export const phaseSteps: MissionPhase[] = ['Lepas Landas', 'Jelajah', 'Pemindaian AI', 'Hover Titik Antar'];
export const categories = ['Vaksin & Insulin', 'Obat Darurat', 'Darah & Plasma', 'Perlengkapan Medis'];
export const exampleDestinations: ExampleDestination[] = [
  { label: 'Hutan', destination: 'Posko Hutan Sungai Utara', coordinates: '-7.9426° S, 112.7521° E' },
  { label: 'Posko', destination: 'Puskesmas Kecamatan Sukamaju', coordinates: '-7.9481° S, 112.7390° E' },
];

export const formatTime = (value: string) =>
  new Intl.DateTimeFormat('id-ID', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' }).format(new Date(value));

export const getStored = <T,>(key: string, fallback: T): T => {
  try {
    const value = localStorage.getItem(key);
    return value ? (JSON.parse(value) as T) : fallback;
  } catch {
    return fallback;
  }
};

export const createId = () => `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

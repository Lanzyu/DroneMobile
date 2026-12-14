import { BatteryCharging, ClipboardList, Compass, Gauge, MapPin, Navigation, Plane, Radio, Truck, Zap, ArrowRight, ChevronRight } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import type { CompletedMission, Mission, Page, UserProfile } from '@/types/aeromed';

type DashboardPageProps = { session: UserProfile; activeMission: Mission | null; history: CompletedMission[]; onNavigate: (page: Page) => void };

export default function DashboardPage({ session, activeMission, history, onNavigate }: DashboardPageProps) {
  return <div className="page-stack">
    <div className="page-heading dashboard-heading"><div><span className="eyebrow">BASCAMP KLINIS · SEKTOR UTARA</span><h1>Selamat pagi, {session.name.split(' ')[0]}</h1><p className="muted">Semua sistem berjalan normal dan armada siap bertugas.</p></div><span className="live-status"><span className="pulse-dot" /> Sistem aktif</span></div>
    <div className="hero-card"><div className="hero-copy"><span className="eyebrow light">PENGIRIMAN MEDIS</span><h2>Obat menjangkau<br /><em>lebih jauh.</em></h2><p>Atur misi baru untuk kebutuhan medis di lokasi terpencil.</p><button className="light-button" onClick={() => onNavigate('order')}>Buat Order Baru <ArrowRight size={16} /></button></div><div className="hero-art"><div className="radar-ring one" /><div className="radar-ring two" /><Plane size={30} /><span className="art-label"><MapPin size={12} /> Posko aktif</span></div></div>
    {activeMission ? <button className="active-mission-card" onClick={() => onNavigate('live')}><div className="mission-icon"><Navigation size={20} /></div><div><span className="eyebrow">MISI AKTIF · {activeMission.phase.toUpperCase()}</span><strong>{activeMission.destination}</strong><small>{activeMission.platform} · {activeMission.eta} menit menuju titik antar</small></div><ChevronRight size={19} /></button> : <div className="empty-mission"><div className="empty-icon"><Compass size={21} /></div><div><strong>Belum ada misi aktif</strong><p>Armada Anda siap menerima order pengiriman berikutnya.</p></div><button className="text-button" onClick={() => onNavigate('order')}>Mulai <ArrowRight size={14} /></button></div>}
    <section><div className="section-heading"><h3>Ringkasan hari ini</h3><button className="text-button" onClick={() => onNavigate('history')}>Lihat riwayat <ChevronRight size={14} /></button></div><div className="stats-grid"><StatCard icon={ClipboardList} label="Misi selesai" value={String(history.length).padStart(2, '0')} detail="Bulan ini" tone="teal" /><StatCard icon={Gauge} label="Waktu respons" value="04" suffix="m" detail="Rata-rata" tone="yellow" /><StatCard icon={BatteryCharging} label="Armada siap" value="02" detail="Dari 02 unit" tone="blue" /></div></section>
    <section><div className="section-heading"><h3>Monitor armada</h3><span className="muted small">Diperbarui barusan</span></div><div className="fleet-card"><div className="fleet-map"><div className="map-grid" /><div className="map-route route-a" /><div className="map-route route-b" /><span className="map-pin pin-a"><Plane size={13} /></span><span className="map-pin pin-b"><MapPin size={13} /></span><span className="map-caption">Zona operasional 20 km</span></div><div className="fleet-list"><FleetRow name="Platform A VTOL" status="Siap" detail="Jarak jelajah 20 km" icon={Zap} /><FleetRow name="Platform B Heavy-Lift" status="Siap" detail="Kapasitas 12 kg" icon={Truck} /><FleetRow name="Pusat Kendali" status="Online" detail="Koneksi terenkripsi" icon={Radio} /></div></div></section>
  </div>;
}

function StatCard({ icon: Icon, label, value, suffix, detail, tone }: { icon: LucideIcon; label: string; value: string; suffix?: string; detail: string; tone: string }) {
  return <div className="stat-card"><div className={`stat-icon ${tone}`}><Icon size={17} /></div><span>{label}</span><strong>{value}{suffix && <small>{suffix}</small>}</strong><small>{detail}</small></div>;
}

function FleetRow({ name, status, detail, icon: Icon }: { name: string; status: string; detail: string; icon: LucideIcon }) {
  return <div className="fleet-row"><div className="fleet-icon"><Icon size={16} /></div><div><strong>{name}</strong><span>{detail}</span></div><span className="mini-status"><span className="pulse-dot" />{status}</span></div>;
}

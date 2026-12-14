import { useEffect, useState } from 'react';
import type { LucideIcon } from 'lucide-react';
import { ArrowDown, Camera, Check, CheckCircle2, MapPin, Package, Plane, ShieldCheck, User } from 'lucide-react';
import { EmptyState } from '@/components/shared';
import type { Mission, Page, Toast } from '@/types/aeromed';

type HandoverPageProps = { mission: Mission | null; onFinish: () => void; onNavigate: (page: Page) => void; notify: (message: string, kind?: Toast['kind']) => void };

export default function HandoverPage({ mission, onFinish, onNavigate, notify }: HandoverPageProps) {
  const [winch, setWinch] = useState(0);
  const [lowering, setLowering] = useState(false);
  const [proof, setProof] = useState(false);

  useEffect(() => {
    if (!lowering) return undefined;
    const timer = window.setInterval(() => setWinch((value) => {
      if (value >= 15) {
        window.clearInterval(timer);
        setLowering(false);
        notify('Box obat sudah berada di titik penerima.');
        return 15;
      }
      return Number(Math.min(15, value + 1.5).toFixed(1));
    }), 300);
    return () => window.clearInterval(timer);
  }, [lowering, notify]);

  if (!mission) return <EmptyState icon={Package as LucideIcon} title="Belum ada misi untuk serah terima" description="Selesaikan penerbangan aktif terlebih dahulu." action="Buat Order Baru" onAction={() => onNavigate('order')} />;
  const canFinish = winch >= 15 && proof;
  return <div className="page-stack"><div className="page-heading"><div><span className="eyebrow">SERAH TERIMA · {mission.id.slice(-4).toUpperCase()}</span><h1>Serah terima & winch</h1><p className="muted">Pastikan paket diterima dengan aman oleh petugas di titik tujuan.</p></div><span className="secure-label"><ShieldCheck size={15} /> Protokol aman</span></div><div className="handover-layout"><section className="panel-card winch-card"><div className="card-header"><div><span className="eyebrow">KONTROL KATROL ELEKTRIK</span><h3>Turunkan box obat</h3></div><span className={`winch-status ${winch >= 15 ? 'done' : ''}`}>{winch >= 15 ? 'Box turun' : lowering ? 'Menurunkan' : 'Siap'}</span></div><div className="winch-visual"><div className="winch-drone"><Plane size={18} /></div><div className="winch-line"><span style={{ height: `${(winch / 15) * 100}%` }} /></div><div className="winch-box" style={{ top: `${47 + (winch / 15) * 155}px` }}><Package size={19} /></div><div className="winch-ground"><MapPin size={16} /><span>Zona penerima</span></div><div className="distance-marker top">0 m</div><div className="distance-marker bottom">15 m</div></div><div className="winch-meter"><div><span>Kedalaman tali</span><strong>{winch.toFixed(1)} m <small>/ 15 m</small></strong></div><div className="progress-track"><span style={{ width: `${(winch / 15) * 100}%` }} /></div></div><button className="primary-button full" disabled={lowering || winch >= 15} onClick={() => setLowering(true)}><ArrowDown size={17} />{lowering ? 'Menurunkan box obat...' : winch >= 15 ? 'Box obat sudah turun' : 'Turunkan Box Obat'}</button></section><aside className="handover-side"><section className="panel-card"><div className="card-header"><div><span className="eyebrow">BUKTI SERAH TERIMA</span><h3>Foto penerima AI</h3></div><Camera size={18} className="teal-text" /></div><div className="proof-preview"><div className="proof-scene"><div className="proof-person"><User size={32} /></div><div className="ai-box"><span>Petugas medis</span><b>98,4%</b></div><div className="proof-coordinates">AI verified · {mission.temperature.toFixed(1)}°C</div></div>{proof && <div className="proof-stamp"><CheckCircle2 size={15} /> TERENTIFIKASI AI</div>}</div><button className="secondary-button full" disabled={winch < 15} onClick={() => { setProof(true); notify('Bukti foto AI berhasil diambil.'); }}><Camera size={16} />{proof ? 'Bukti Foto Tersimpan' : 'Ambil Bukti Foto AI'}</button></section><section className="panel-card handover-summary"><span className="eyebrow">RINGKASAN TUJUAN</span><div className="summary-line"><span>Penerima</span><strong>{mission.destination}</strong></div><div className="summary-line"><span>Koordinat GPS</span><strong>{mission.coordinates}</strong></div><div className="summary-line"><span>Muatan</span><strong>{mission.category}</strong></div><div className="summary-line"><span>Suhu terakhir</span><strong className="teal-text">{mission.temperature.toFixed(1)}°C · Aman</strong></div></section></aside></div><div className="finish-bar"><div><ShieldCheck size={18} /><div><strong>Semua data serah terima terenkripsi</strong><span>Konfirmasi hanya setelah paket diterima secara fisik.</span></div></div><button className="primary-button" disabled={!canFinish} onClick={onFinish}><Check size={17} /> Konfirmasi Selesai & Pulangkan Drone (RTL)</button></div></div>;
}

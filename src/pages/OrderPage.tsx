import { useState } from 'react';
import type { FormEvent } from 'react';
import { CheckCircle2, ChevronRight, CircleAlert, Crosshair, LocateFixed, MapPin, Package, Send, ShieldCheck, Thermometer, Truck, Zap } from 'lucide-react';
import { Field } from '@/components/shared';
import { categories, exampleDestinations } from '@/types/aeromed';
import type { ExampleDestination, Mission } from '@/types/aeromed';

type OrderPageProps = { onCreate: (mission: Mission) => void };

export default function OrderPage({ onCreate }: OrderPageProps) {
  const [destination, setDestination] = useState('');
  const [formError, setFormError] = useState('');
  const [coordinates, setCoordinates] = useState('');
  const [category, setCategory] = useState(categories[0]);
  const [coldChain, setColdChain] = useState(true);
  const [weight, setWeight] = useState(1.2);
  const [distance, setDistance] = useState(18.4);
  const platform = weight <= 1.5 ? 'Platform A: VTOL Fixed-Wing' : 'Platform B: Heavy-Lift X8';
  const maxRadius = weight <= 1.5 ? 20 : 10;
  const withinRadius = distance <= maxRadius;

  const chooseExample = (example: ExampleDestination) => {
    setDestination(example.destination);
    setCoordinates(example.coordinates);
    setDistance(example.label === 'Hutan' ? 18.4 : 6.8);
  };

  const createOrder = (event: FormEvent) => {
    event.preventDefault();
    if (!destination.trim() || !coordinates.trim()) {
      setFormError('Isi nama tujuan dan koordinat GPS sebelum mengirim drone.');
      return;
    }
    setFormError('');
    onCreate({ id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`, createdAt: new Date().toISOString(), destination, coordinates, category, coldChain, weight, platform, maxRadius, distance, progress: 4, phase: 'Lepas Landas', temperature: 4.2, latitude: -7.9426, longitude: 112.7521, eta: Math.max(3, Math.ceil(distance / 4)) });
  };

  return <div className="page-stack"><div className="page-heading"><div><span className="eyebrow">PENGIRIMAN MEDIS</span><h1>Buat order pengiriman</h1><p className="muted">Tentukan tujuan dan kebutuhan medis untuk misi baru.</p></div><span className="secure-label"><ShieldCheck size={15} /> Data terenkripsi</span></div><form onSubmit={createOrder} className="order-layout"><div className="order-main"><section className="panel-card"><div className="panel-title"><div className="panel-number">01</div><div><h3>Tentukan tujuan</h3><p>Sharelok atau masukkan koordinat titik antar.</p></div></div><div className="map-preview"><div className="map-grid dense" /><div className="map-contour contour-one" /><div className="map-contour contour-two" /><div className="map-contour contour-three" /><div className="destination-pin"><MapPin size={20} /></div><div className="map-tooltip"><strong>{destination || 'Titik tujuan Anda'}</strong><span>{coordinates || 'Koordinat belum ditentukan'}</span></div><div className="map-controls"><button type="button" onClick={() => chooseExample(exampleDestinations[0])}><LocateFixed size={14} /> Gunakan Titik Contoh Hutan</button><button type="button" onClick={() => chooseExample(exampleDestinations[1])}><Crosshair size={14} /> Posko Terdekat</button></div></div><div className="form-two-col"><Field label="Nama Tujuan / Posko" icon={MapPin} value={destination} onChange={setDestination} placeholder="Contoh: Poskesdes Sukamaju" /><Field label="Koordinat GPS" icon={Crosshair} value={coordinates} onChange={setCoordinates} placeholder="-7.9426° S, 112.7521° E" /></div></section><section className="panel-card"><div className="panel-title"><div className="panel-number">02</div><div><h3>Detail muatan medis</h3><p>Pastikan informasi sesuai dengan isi paket.</p></div></div><div className="form-two-col"><div className="field-group"><label>Kategori obat</label><div className="select-wrap"><Package size={16} /><select value={category} onChange={(event) => setCategory(event.target.value)}>{categories.map((item) => <option key={item}>{item}</option>)}</select><ChevronRight size={15} /></div></div><div className="field-group"><label>Berat paket <span className="label-note">Maks. 20 kg</span></label><div className="weight-control"><input type="range" min="0.1" max="20" step="0.1" value={weight} onChange={(event) => setWeight(Number(event.target.value))} /><div className="weight-value"><strong>{weight.toFixed(1)}</strong><span>kg</span></div></div></div></div><button type="button" className={`toggle-row ${coldChain ? 'on' : ''}`} onClick={() => setColdChain((value) => !value)}><div className="toggle-icon"><Thermometer size={17} /></div><div><strong>Rantai Dingin / Cold-Chain</strong><span>Suhu terjaga 2°C–8°C selama perjalanan</span></div><span className="toggle"><span /></span></button></section></div><aside className="order-aside"><div className="panel-card recommendation-card"><div className="recommendation-head"><div><span className="eyebrow">REKOMENDASI ARMADA</span><h3>Otomatis dipilih</h3></div><span className="auto-badge">Auto-select</span></div><div className={`platform-option ${weight <= 1.5 ? 'selected' : ''}`}><div className="platform-icon"><Zap size={18} /></div><div><strong>Platform A VTOL</strong><span>Jelajah 0,1–20 km · Paket ringan</span></div>{weight <= 1.5 && <CheckCircle2 size={17} />}</div><div className={`platform-option ${weight > 1.5 ? 'selected' : ''}`}><div className="platform-icon heavy"><Truck size={18} /></div><div><strong>Platform B X8</strong><span>Kapasitas hingga 20 kg · Heavy-lift</span></div>{weight > 1.5 && <CheckCircle2 size={17} />}</div><div className={`radius-alert ${withinRadius ? '' : 'warning'}`}><CircleAlert size={15} /><span>{withinRadius ? `Jarak ${distance.toFixed(1)} km berada dalam radius ${maxRadius} km` : `Jarak melebihi radius ${maxRadius} km platform ini`}</span></div></div><div className="order-summary panel-card"><span className="eyebrow">RINGKASAN MISI</span><div className="summary-line"><span>Tujuan</span><strong>{destination || 'Belum dipilih'}</strong></div><div className="summary-line"><span>Muatan</span><strong>{category} · {weight.toFixed(1)} kg</strong></div><div className="summary-line"><span>Estimasi tiba</span><strong>± {Math.max(3, Math.ceil(distance / 4))} menit</strong></div>{formError && <p className="form-error"><CircleAlert size={13} /> {formError}</p>}<button className="primary-button full" type="submit"><Send size={16} /> Kirim Drone Sekarang</button><p className="form-footnote"><ShieldCheck size={13} /> Semua misi dipantau oleh pusat kendali.</p></div></aside></form></div>;
}

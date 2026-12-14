import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import {
  Activity,
  AtSign,
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  BatteryCharging,
  Bell,
  Box,
  Camera,
  Check,
  CheckCircle2,
  ChevronRight,
  CircleAlert,
  ClipboardList,
  Compass,
  Crosshair,
  Gauge,
  HeartPulse,
  History,
  Home,
  KeyRound,
  LocateFixed,
  LockKeyhole,
  LogOut,
  MapPin,
  Mic,
  MicOff,
  Navigation,
  Package,
  Plane,
  Radio,
  Satellite,
  ScanLine,
  Search,
  Send,
  ShieldCheck,
  Smartphone,
  Thermometer,
  Truck,
  User,
  Users,
  Wifi,
  X,
  Zap,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

type UserRole = 'Tenaga Medis' | 'Penerima Posko';
type Page = 'dashboard' | 'order' | 'live' | 'handover' | 'history' | 'settings';
type MissionPhase = 'Lepas Landas' | 'Jelajah' | 'Pemindaian AI' | 'Hover Titik Antar';
type HistoryFilter = 'Semua' | 'Selesai' | 'Tersinkron Offline';
type NetworkMode = '4G LTE' | 'Satelit IoT';

type UserProfile = {
  id: string;
  name: string;
  organization: string;
  role: UserRole;
  email: string;
  password: string;
};

type Mission = {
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

type CompletedMission = Mission & {
  completedAt: string;
  syncStatus: 'Selesai' | 'Tersinkron Offline';
  proofTaken: boolean;
  note: string;
};

type Toast = { message: string; kind?: 'success' | 'info' | 'warning' };

type NavItem = { id: Page; label: string; icon: LucideIcon };

const navItems: NavItem[] = [
  { id: 'dashboard', label: 'Dashboard', icon: Home },
  { id: 'order', label: 'Order', icon: Package },
  { id: 'live', label: 'Live', icon: Navigation },
  { id: 'handover', label: 'Handover', icon: Box },
  { id: 'history', label: 'Riwayat', icon: History },
];

const phaseSteps: MissionPhase[] = ['Lepas Landas', 'Jelajah', 'Pemindaian AI', 'Hover Titik Antar'];
const categories = ['Vaksin & Insulin', 'Obat Darurat', 'Darah & Plasma', 'Perlengkapan Medis'];
const exampleDestinations = [
  { label: 'Hutan', destination: 'Posko Hutan Sungai Utara', coordinates: '-7.9426° S, 112.7521° E' },
  { label: 'Posko', destination: 'Puskesmas Kecamatan Sukamaju', coordinates: '-7.9481° S, 112.7390° E' },
];

const formatTime = (value: string) =>
  new Intl.DateTimeFormat('id-ID', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' }).format(
    new Date(value),
  );

const getStored = <T,>(key: string, fallback: T): T => {
  try {
    const value = localStorage.getItem(key);
    return value ? (JSON.parse(value) as T) : fallback;
  } catch {
    return fallback;
  }
};

const createId = () => `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

function App() {
  const [session, setSession] = useState<UserProfile | null>(() => getStored<UserProfile | null>('aeromed-session', null));
  const [users, setUsers] = useState<UserProfile[]>(() => getStored<UserProfile[]>('aeromed-users', []));
  const [history, setHistory] = useState<CompletedMission[]>(() => getStored<CompletedMission[]>('aeromed-history', []));
  const [activeMission, setActiveMission] = useState<Mission | null>(() => getStored<Mission | null>('aeromed-active', null));
  const [page, setPage] = useState<Page>('dashboard');
  const [toast, setToast] = useState<Toast | null>(null);
  const [network, setNetwork] = useState<NetworkMode>(() => getStored<NetworkMode>('aeromed-network', '4G LTE')); 

  useEffect(() => {
    if (session) localStorage.setItem('aeromed-session', JSON.stringify(session));
    else localStorage.removeItem('aeromed-session');
  }, [session]);

  useEffect(() => localStorage.setItem('aeromed-users', JSON.stringify(users)), [users]);
  useEffect(() => localStorage.setItem('aeromed-history', JSON.stringify(history)), [history]);
  useEffect(() => localStorage.setItem('aeromed-network', network), [network]);
  useEffect(() => {
    if (activeMission) localStorage.setItem('aeromed-active', JSON.stringify(activeMission));
    else localStorage.removeItem('aeromed-active');
  }, [activeMission]);

  useEffect(() => {
    if (!toast) return undefined;
    const timer = window.setTimeout(() => setToast(null), 3600);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const activeMissionId = activeMission?.id;

  useEffect(() => {
    if (!activeMissionId) return undefined;
    const timer = window.setInterval(() => {
      setActiveMission((current) => {
        if (!current) return null;
        const progress = Math.min(100, current.progress + 8);
        const phase = progress < 18 ? 'Lepas Landas' : progress < 48 ? 'Jelajah' : progress < 76 ? 'Pemindaian AI' : 'Hover Titik Antar';
        const temperature = Math.min(4.5, Math.max(3.8, Number((current.temperature + (Math.random() - 0.5) * 0.18).toFixed(1))));
        return {
          ...current,
          progress,
          phase,
          distance: Number(Math.max(0.2, current.distance - 1.45).toFixed(1)),
          eta: Math.max(1, current.eta - 1),
          temperature,
          latitude: Number((current.latitude + 0.00018).toFixed(4)),
          longitude: Number((current.longitude - 0.00012).toFixed(4)),
        };
      });
    }, 2000);
    return () => window.clearInterval(timer);
  }, [activeMissionId]);

  const notify = (message: string, kind: Toast['kind'] = 'success') => setToast({ message, kind });

  const handleLogin = (profile: UserProfile) => {
    setSession(profile);
    setPage('dashboard');
    notify('Selamat datang kembali di AeroMed Logistik.');
  };

  const handleRegister = (profile: UserProfile) => {
    setUsers((current) => [...current, profile]);
    setSession(profile);
    setPage('dashboard');
    notify('Akun berhasil dibuat. Selamat datang di AeroMed.');
  };

  const handleLogout = () => {
    setSession(null);
    setPage('dashboard');
    notify('Anda telah keluar dari akun.', 'info');
  };

  const updateMission = (mission: Mission | null) => setActiveMission(mission);

  const finishMission = () => {
    if (!activeMission) return;
    const completed: CompletedMission = {
      ...activeMission,
      completedAt: new Date().toISOString(),
      syncStatus: network === 'Satelit IoT' ? 'Tersinkron Offline' : 'Selesai',
      proofTaken: true,
      note: `Suhu stabil ${activeMission.temperature.toFixed(1)}°C selama serah terima.`,
      progress: 100,
      phase: 'Hover Titik Antar',
    };
    setHistory((current) => [completed, ...current]);
    setActiveMission(null);
    setPage('history');
    notify('Misi selesai. Drone kembali ke pangkalan dan bukti tersimpan.');
  };

  if (!session) {
    return <AuthScreen users={users} onLogin={handleLogin} onRegister={handleRegister} onResetPassword={(email, password) => setUsers((current) => current.map((user) => (user.email.toLowerCase() === email.toLowerCase() ? { ...user, password } : user)))} notify={notify} toast={toast} />;
  }

  return (
    <div className="app-shell">
      <div className="app-frame">
        <Header session={session} onOpenSettings={() => setPage('settings')} network={network} />
        <main className="screen-content">
          {page === 'dashboard' && (
            <DashboardPage session={session} activeMission={activeMission} history={history} onNavigate={setPage} />
          )}
          {page === 'order' && (
            <OrderPage
              onCreate={(mission) => {
                updateMission(mission);
                setPage('live');
                notify('Order dibuat. Drone sedang menyiapkan penerbangan.');
              }}
            />
          )}
          {page === 'live' && (
            <LivePage
              mission={activeMission}
              onNavigate={setPage}
              onSimulate={() => {
                setActiveMission((current) => (current ? { ...current, progress: 82, phase: 'Hover Titik Antar', distance: 0.2, eta: 1 } : current));
                notify('Drone tiba di titik antar.', 'info');
              }}
            />
          )}
          {page === 'handover' && <HandoverPage mission={activeMission} onFinish={finishMission} onNavigate={setPage} notify={notify} />}
          {page === 'history' && <HistoryPage history={history} onNavigate={setPage} />}
          {page === 'settings' && (
            <SettingsPage
              session={session}
              network={network}
              onNetworkChange={setNetwork}
              onChangePassword={(password) => {
                setSession((current) => (current ? { ...current, password } : current));
                setUsers((current) => current.map((user) => (user.id === session.id ? { ...user, password } : user)));
                notify('Kata sandi berhasil diperbarui.');
              }}
              onLogout={handleLogout}
            />
          )}
        </main>
        {page !== 'settings' && <BottomNav activePage={page} onNavigate={setPage} hasLive={Boolean(activeMission)} />}
      </div>
      {toast && <ToastMessage toast={toast} onClose={() => setToast(null)} />}
    </div>
  );
}

function AuthScreen({
  users,
  onLogin,
  onRegister,
  onResetPassword,
  notify,
  toast,
}: {
  users: UserProfile[];
  onLogin: (profile: UserProfile) => void;
  onRegister: (profile: UserProfile) => void;
  onResetPassword: (email: string, password: string) => void;
  notify: (message: string, kind?: Toast['kind']) => void;
  toast: Toast | null;
}) {
  const [mode, setMode] = useState<'login' | 'register' | 'forgot'>('login');
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [registerForm, setRegisterForm] = useState({ name: '', organization: '', role: 'Tenaga Medis' as UserRole, email: '', password: '' });
  const [forgotStep, setForgotStep] = useState<'email' | 'otp' | 'password'>('email');
  const [forgotEmail, setForgotEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [generatedOtp, setGeneratedOtp] = useState('');
  const [newPassword, setNewPassword] = useState('');

  const submitLogin = (event: FormEvent) => {
    event.preventDefault();
    if (!loginEmail.trim() || !loginPassword.trim()) {
      notify('Isi email dan kata sandi terlebih dahulu.', 'warning');
      return;
    }
    const stored = users.find((user) => user.email.toLowerCase() === loginEmail.toLowerCase());
    const profile = stored ?? {
      id: 'demo-user',
      name: 'dr. Hendrа',
      organization: 'AeroMed Pangkalan Utama',
      role: 'Tenaga Medis' as UserRole,
      email: loginEmail,
      password: loginPassword,
    };
    onLogin(profile);
  };

  const submitRegister = (event: FormEvent) => {
    event.preventDefault();
    if (Object.values(registerForm).some((value) => !String(value).trim())) {
      notify('Lengkapi semua data pendaftaran.', 'warning');
      return;
    }
    onRegister({ ...registerForm, id: createId() });
  };

  const sendOtp = (event: FormEvent) => {
    event.preventDefault();
    if (!forgotEmail.includes('@')) {
      notify('Masukkan email yang valid untuk menerima kode.', 'warning');
      return;
    }
    const code = String(Math.floor(100000 + Math.random() * 900000));
    setGeneratedOtp(code);
    setForgotStep('otp');
    notify(`Kode OTP simulasi Anda adalah ${code}.`, 'info');
  };

  const verifyOtp = (event: FormEvent) => {
    event.preventDefault();
    if (otp !== generatedOtp) {
      notify('Kode OTP belum sesuai. Gunakan kode yang ditampilkan.', 'warning');
      return;
    }
    setForgotStep('password');
  };

  const resetPassword = (event: FormEvent) => {
    event.preventDefault();
    if (newPassword.length < 8) {
      notify('Kata sandi baru minimal 8 karakter.', 'warning');
      return;
    }
    onResetPassword(forgotEmail, newPassword);
    notify('Kata sandi berhasil diubah. Silakan masuk kembali.');
    setMode('login');
    setLoginEmail(forgotEmail);
    setLoginPassword('');
    setForgotStep('email');
    setOtp('');
    setNewPassword('');
  };

  return (
    <div className="auth-layout">
      <section className="auth-brand-panel">
        <div className="brand-mark large"><Plane size={27} /></div>
        <div>
          <p className="brand-name">AeroMed Logistik</p>
          <p className="brand-subtitle">Sistem Logistik Medis Otonom</p>
        </div>
        <div className="brand-copy">
          <span className="status-pill"><ShieldCheck size={13} /> Keselamatan klinis terintegrasi</span>
          <h1>Obat tepat waktu,<br /><em>di setiap medan.</em></h1>
          <p>Platform pengiriman medis cerdas untuk menjangkau pasien di lokasi paling terpencil.</p>
        </div>
        <div className="brand-stats">
          <div><strong>24/7</strong><span>Pemantauan misi</span></div>
          <div><strong>99,8%</strong><span>Keandalan armada</span></div>
        </div>
      </section>
      <section className="auth-panel">
        <div className="auth-mobile-brand"><div className="brand-mark"><Plane size={20} /></div><span>AeroMed Logistik</span></div>
        {mode === 'login' && (
          <div className="auth-card">
            <div className="eyebrow">PUSKESMAS & POSKO KESEHATAN</div>
            <h2>Selamat datang</h2>
            <p className="muted">Masuk untuk mengatur pengiriman medis Anda.</p>
            <form onSubmit={submitLogin} className="form-stack">
              <Field label="Email atau ID Tenaga Medis" icon={User} value={loginEmail} onChange={setLoginEmail} placeholder="nama@instansi.id atau ID-0842" type="email" />
              <Field label="Kata Sandi" icon={LockKeyhole} value={loginPassword} onChange={setLoginPassword} placeholder="Masukkan kata sandi" type="password" />
              <button type="button" className="text-button align-right" onClick={() => setMode('forgot')}>Lupa Kata Sandi?</button>
              <button className="primary-button" type="submit">Masuk <ArrowRight size={16} /></button>
            </form>
            <div className="auth-divider"><span>atau</span></div>
            <button className="secondary-button" onClick={() => { setLoginEmail('demo@aeromed.id'); setLoginPassword('demo1234'); }}>Gunakan Akun Demo</button>
            <p className="auth-switch">Belum memiliki akun? <button onClick={() => setMode('register')}>Daftar Akun Baru</button></p>
          </div>
        )}
        {mode === 'register' && (
          <div className="auth-card wide-card">
            <button className="back-button" onClick={() => setMode('login')}><ArrowLeft size={16} /> Kembali ke Login</button>
            <div className="eyebrow">AKSES TIM MEDIS</div>
            <h2>Buat akun baru</h2>
            <p className="muted">Daftarkan identitas Anda untuk mengakses layanan logistik medis otonom.</p>
            <form onSubmit={submitRegister} className="form-stack">
              <Field label="Nama Lengkap" icon={User} value={registerForm.name} onChange={(value) => setRegisterForm((form) => ({ ...form, name: value }))} placeholder="Contoh: dr. Budi Santoso" />
              <Field label="Nama Fasilitas Kesehatan / Posko" icon={HeartPulse} value={registerForm.organization} onChange={(value) => setRegisterForm((form) => ({ ...form, organization: value }))} placeholder="Contoh: Puskesmas Kec. Sukamaju" />
              <div className="field-group"><label>Peran Anda</label><div className="role-grid">{(['Tenaga Medis', 'Penerima Posko'] as UserRole[]).map((role) => <button type="button" key={role} className={`role-option ${registerForm.role === role ? 'selected' : ''}`} onClick={() => setRegisterForm((form) => ({ ...form, role }))}><div className="role-icon"><Users size={17} /></div><span>{role}</span>{registerForm.role === role && <CheckCircle2 size={15} />}</button>)}</div></div>
              <Field label="Email" icon={AtSign} value={registerForm.email} onChange={(value) => setRegisterForm((form) => ({ ...form, email: value }))} placeholder="nama@instansi.id" type="email" />
              <Field label="Kata Sandi" icon={LockKeyhole} value={registerForm.password} onChange={(value) => setRegisterForm((form) => ({ ...form, password: value }))} placeholder="Minimal 8 karakter" type="password" />
              <button className="primary-button" type="submit">Buat Akun <ArrowRight size={16} /></button>
            </form>
            <p className="auth-switch">Sudah memiliki akun? <button onClick={() => setMode('login')}>Masuk di sini</button></p>
          </div>
        )}
        {mode === 'forgot' && (
          <div className="auth-card">
            <button className="back-button" onClick={() => setMode('login')}><ArrowLeft size={16} /> Kembali ke Login</button>
            <div className="eyebrow">PEMULIHAN AKUN</div>
            <h2>Reset kata sandi</h2>
            {forgotStep === 'email' && <><p className="muted">Masukkan email terdaftar agar kami dapat mengirim kode verifikasi.</p><form onSubmit={sendOtp} className="form-stack"><Field label="Email Terdaftar atau Nomor HP" icon={AtSign} value={forgotEmail} onChange={setForgotEmail} placeholder="nama@instansi.id" type="email" /><button className="primary-button" type="submit">Kirim Kode Verifikasi <Send size={16} /></button></form></>}
            {forgotStep === 'otp' && <><p className="muted">Masukkan kode 6 digit yang dikirim ke <strong>{forgotEmail}</strong>.</p><form onSubmit={verifyOtp} className="form-stack"><Field label="Kode Verifikasi (OTP 6 Digit)" icon={KeyRound} value={otp} onChange={setOtp} placeholder="Contoh: 123456" inputMode="numeric" /><p className="otp-hint">Kode simulasi: <strong>{generatedOtp}</strong></p><button className="primary-button" type="submit">Verifikasi Kode <Check size={16} /></button></form></>}
            {forgotStep === 'password' && <><p className="muted">Buat kata sandi baru yang kuat untuk akun Anda.</p><form onSubmit={resetPassword} className="form-stack"><Field label="Kata Sandi Baru" icon={LockKeyhole} value={newPassword} onChange={setNewPassword} placeholder="Minimal 8 karakter" type="password" /><button className="primary-button" type="submit">Simpan Kata Sandi Baru <Check size={16} /></button></form></>}
          </div>
        )}
        {toast && <ToastMessage toast={toast} onClose={() => undefined} />}
      </section>
    </div>
  );
}

function Field({ label, icon: Icon, value, onChange, placeholder, type = 'text', inputMode }: { label: string; icon: LucideIcon; value: string; onChange: (value: string) => void; placeholder: string; type?: string; inputMode?: 'numeric' | 'text' }) {
  return <div className="field-group"><label>{label}</label><div className="input-wrap"><Icon size={16} /><input type={type} inputMode={inputMode} value={value} onChange={(event) => onChange(event.target.value)} placeholder={placeholder} /></div></div>;
}

function Header({ session, onOpenSettings, network }: { session: UserProfile; onOpenSettings: () => void; network: NetworkMode }) {
  return <header className="topbar"><div className="topbar-brand"><div className="brand-mark"><Plane size={19} /></div><div><strong>AeroMed Logistik</strong><span>{session.organization}</span></div></div><div className="topbar-right"><span className={`network-badge ${network === 'Satelit IoT' ? 'offline' : ''}`}>{network === 'Satelit IoT' ? <Satellite size={13} /> : <Wifi size={13} />}{network}</span><button className="icon-button"><Bell size={18} /></button><button className="avatar-button" onClick={onOpenSettings}><span>{session.name.slice(0, 1).toUpperCase()}</span></button></div></header>;
}

function DashboardPage({ session, activeMission, history, onNavigate }: { session: UserProfile; activeMission: Mission | null; history: CompletedMission[]; onNavigate: (page: Page) => void }) {
  const completedCount = history.length;
  return <div className="page-stack"><div className="page-heading dashboard-heading"><div><span className="eyebrow">BASCAMP KLINIS · SEKTOR UTARA</span><h1>Selamat pagi, {session.name.split(' ')[0]}</h1><p className="muted">Semua sistem berjalan normal dan armada siap bertugas.</p></div><span className="live-status"><span className="pulse-dot" /> Sistem aktif</span></div><div className="hero-card"><div className="hero-copy"><span className="eyebrow light">PENGIRIMAN MEDIS</span><h2>Obat menjangkau<br /><em>lebih jauh.</em></h2><p>Atur misi baru untuk kebutuhan medis di lokasi terpencil.</p><button className="light-button" onClick={() => onNavigate('order')}>Buat Order Baru <ArrowRight size={16} /></button></div><div className="hero-art"><div className="radar-ring one" /><div className="radar-ring two" /><Plane size={30} /><span className="art-label"><MapPin size={12} /> Posko aktif</span></div></div>{activeMission ? <button className="active-mission-card" onClick={() => onNavigate('live')}><div className="mission-icon"><Navigation size={20} /></div><div><span className="eyebrow">MISI AKTIF · {activeMission.phase.toUpperCase()}</span><strong>{activeMission.destination}</strong><small>{activeMission.platform} · {activeMission.eta} menit menuju titik antar</small></div><ChevronRight size={19} /></button> : <div className="empty-mission"><div className="empty-icon"><Compass size={21} /></div><div><strong>Belum ada misi aktif</strong><p>Armada Anda siap menerima order pengiriman berikutnya.</p></div><button className="text-button" onClick={() => onNavigate('order')}>Mulai <ArrowRight size={14} /></button></div>}<section><div className="section-heading"><h3>Ringkasan hari ini</h3><button className="text-button" onClick={() => onNavigate('history')}>Lihat riwayat <ChevronRight size={14} /></button></div><div className="stats-grid"><StatCard icon={ClipboardList} label="Misi selesai" value={String(completedCount).padStart(2, '0')} detail="Bulan ini" tone="teal" /><StatCard icon={Gauge} label="Waktu respons" value="04<small>m</small>" detail="Rata-rata" tone="yellow" /><StatCard icon={BatteryCharging} label="Armada siap" value="02" detail="Dari 02 unit" tone="blue" /></div></section><section><div className="section-heading"><h3>Monitor armada</h3><span className="muted small">Diperbarui barusan</span></div><div className="fleet-card"><div className="fleet-map"><div className="map-grid" /><div className="map-route route-a" /><div className="map-route route-b" /><span className="map-pin pin-a"><Plane size={13} /></span><span className="map-pin pin-b"><MapPin size={13} /></span><span className="map-caption">Zona operasional 20 km</span></div><div className="fleet-list"><FleetRow name="Platform A VTOL" status="Siap" detail="Jarak jelajah 20 km" icon={Zap} /><FleetRow name="Platform B Heavy-Lift" status="Siap" detail="Kapasitas 12 kg" icon={Truck} /><FleetRow name="Pusat Kendali" status="Online" detail="Koneksi terenkripsi" icon={Radio} /></div></div></section></div>;
}

function StatCard({ icon: Icon, label, value, detail, tone }: { icon: LucideIcon; label: string; value: string; detail: string; tone: string }) { return <div className="stat-card"><div className={`stat-icon ${tone}`}><Icon size={17} /></div><span>{label}</span><strong dangerouslySetInnerHTML={{ __html: value }} /><small>{detail}</small></div>; }
function FleetRow({ name, status, detail, icon: Icon }: { name: string; status: string; detail: string; icon: LucideIcon }) { return <div className="fleet-row"><div className="fleet-icon"><Icon size={16} /></div><div><strong>{name}</strong><span>{detail}</span></div><span className="mini-status"><span className="pulse-dot" />{status}</span></div>; }

function OrderPage({ onCreate }: { onCreate: (mission: Mission) => void }) {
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

  const chooseExample = (example: typeof exampleDestinations[number]) => {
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
    const mission: Mission = { id: createId(), createdAt: new Date().toISOString(), destination, coordinates, category, coldChain, weight, platform, maxRadius, distance, progress: 4, phase: 'Lepas Landas', temperature: 4.2, latitude: -7.9426, longitude: 112.7521, eta: Math.max(3, Math.ceil(distance / 4)) };
    onCreate(mission);
  };

  return <div className="page-stack"><div className="page-heading"><div><span className="eyebrow">PENGIRIMAN MEDIS</span><h1>Buat order pengiriman</h1><p className="muted">Tentukan tujuan dan kebutuhan medis untuk misi baru.</p></div><span className="secure-label"><ShieldCheck size={15} /> Data terenkripsi</span></div><form onSubmit={createOrder} className="order-layout"><div className="order-main"><section className="panel-card"><div className="panel-title"><div className="panel-number">01</div><div><h3>Tentukan tujuan</h3><p>Sharelok atau masukkan koordinat titik antar.</p></div></div><div className="map-preview"><div className="map-grid dense" /><div className="map-contour contour-one" /><div className="map-contour contour-two" /><div className="map-contour contour-three" /><div className="destination-pin"><MapPin size={20} /></div><div className="map-tooltip"><strong>{destination || 'Titik tujuan Anda'}</strong><span>{coordinates || 'Koordinat belum ditentukan'}</span></div><div className="map-controls"><button type="button" onClick={() => chooseExample(exampleDestinations[0])}><LocateFixed size={14} /> Gunakan Titik Contoh Hutan</button><button type="button" onClick={() => chooseExample(exampleDestinations[1])}><Crosshair size={14} /> Posko Terdekat</button></div></div><div className="form-two-col"><Field label="Nama Tujuan / Posko" icon={MapPin} value={destination} onChange={setDestination} placeholder="Contoh: Poskesdes Sukamaju" /><Field label="Koordinat GPS" icon={Crosshair} value={coordinates} onChange={setCoordinates} placeholder="-7.9426° S, 112.7521° E" /></div></section><section className="panel-card"><div className="panel-title"><div className="panel-number">02</div><div><h3>Detail muatan medis</h3><p>Pastikan informasi sesuai dengan isi paket.</p></div></div><div className="form-two-col"><div className="field-group"><label>Kategori obat</label><div className="select-wrap"><Package size={16} /><select value={category} onChange={(event) => setCategory(event.target.value)}>{categories.map((item) => <option key={item}>{item}</option>)}</select><ChevronRight size={15} /></div></div><div className="field-group"><label>Berat paket <span className="label-note">Maks. 20 kg</span></label><div className="weight-control"><input type="range" min="0.1" max="20" step="0.1" value={weight} onChange={(event) => setWeight(Number(event.target.value))} /><div className="weight-value"><strong>{weight.toFixed(1)}</strong><span>kg</span></div></div></div></div><button type="button" className={`toggle-row ${coldChain ? 'on' : ''}`} onClick={() => setColdChain((value) => !value)}><div className="toggle-icon"><Thermometer size={17} /></div><div><strong>Rantai Dingin / Cold-Chain</strong><span>Suhu terjaga 2°C–8°C selama perjalanan</span></div><span className="toggle"><span /></span></button></section></div><aside className="order-aside"><div className="panel-card recommendation-card"><div className="recommendation-head"><div><span className="eyebrow">REKOMENDASI ARMADA</span><h3>Otomatis dipilih</h3></div><span className="auto-badge">Auto-select</span></div><div className={`platform-option ${weight <= 1.5 ? 'selected' : ''}`}><div className="platform-icon"><Zap size={18} /></div><div><strong>Platform A VTOL</strong><span>Jelajah 0,1–20 km · Paket ringan</span></div>{weight <= 1.5 && <CheckCircle2 size={17} />}</div><div className={`platform-option ${weight > 1.5 ? 'selected' : ''}`}><div className="platform-icon heavy"><Truck size={18} /></div><div><strong>Platform B X8</strong><span>Kapasitas hingga 20 kg · Heavy-lift</span></div>{weight > 1.5 && <CheckCircle2 size={17} />}</div><div className={`radius-alert ${withinRadius ? '' : 'warning'}`}><CircleAlert size={15} /><span>{withinRadius ? `Jarak ${distance.toFixed(1)} km berada dalam radius ${maxRadius} km` : `Jarak melebihi radius ${maxRadius} km platform ini`}</span></div></div><div className="order-summary panel-card"><span className="eyebrow">RINGKASAN MISI</span><div className="summary-line"><span>Tujuan</span><strong>{destination || 'Belum dipilih'}</strong></div><div className="summary-line"><span>Muatan</span><strong>{category} · {weight.toFixed(1)} kg</strong></div><div className="summary-line"><span>Estimasi tiba</span><strong>± {Math.max(3, Math.ceil(distance / 4))} menit</strong></div>{formError && <p className="form-error"><CircleAlert size={13} /> {formError}</p>}<button className="primary-button full" type="submit"><Send size={16} /> Kirim Drone Sekarang</button><p className="form-footnote"><ShieldCheck size={13} /> Semua misi dipantau oleh pusat kendali.</p></div></aside></form></div>;
}

function LivePage({ mission, onNavigate, onSimulate }: { mission: Mission | null; onNavigate: (page: Page) => void; onSimulate: () => void }) {
  const [intercom, setIntercom] = useState(false);
  if (!mission) return <EmptyState icon={Navigation} title="Belum ada penerbangan aktif" description="Buat order baru untuk mulai memantau drone secara langsung." action="Buat Order" onAction={() => onNavigate('order')} />;
  const phaseIndex = phaseSteps.indexOf(mission.phase);
  return <div className="page-stack"><div className="page-heading live-heading"><div><span className="eyebrow">LIVE TRACKING · {mission.id.slice(-4).toUpperCase()}</span><h1>Drone menuju {mission.destination}</h1><p className="muted"><span className="live-status"><span className="pulse-dot" /> Terbang otonom</span> · Diperbarui setiap 2 detik</p></div><div className="live-heading-actions"><span className="telemetry-badge"><Activity size={14} /> Telemetri aktif</span><button className="secondary-button compact" onClick={onSimulate}>Simulasikan titik antar</button></div></div><div className="tracking-overview"><div className="tracking-map"><div className="map-grid" /><div className="terrain terrain-one" /><div className="terrain terrain-two" /><div className="map-route flight-path" /><div className="drone-pin"><Plane size={17} /></div><div className="goal-pin"><MapPin size={16} /></div><div className="tracking-map-top"><span><span className="pulse-dot" /> Live</span><strong>{mission.distance.toFixed(1)} km tersisa</strong></div><div className="map-legend"><span><i className="legend-drone" /> Drone AM-04</span><span><i className="legend-goal" /> Titik antar</span></div></div><div className="flight-info"><div className="info-row"><span>Status penerbangan</span><strong className="teal-text">{mission.phase}</strong></div><div className="progress-track"><span style={{ width: `${mission.progress}%` }} /></div><div className="phase-track">{phaseSteps.map((phase, index) => <div key={phase} className={index <= phaseIndex ? 'reached' : ''}><span>{index < phaseIndex ? <Check size={11} /> : index + 1}</span><small>{phase}</small></div>)}</div><div className="flight-stats"><div><span>ETA</span><strong>{mission.eta}<small> mnt</small></strong></div><div><span>Kecepatan</span><strong>42<small> km/j</small></strong></div><div><span>Baterai</span><strong>78<small>%</small></strong></div></div></div></div><div className="live-grid"><section className="panel-card camera-card"><div className="card-header"><div><span className="eyebrow">KAMERA FPV AI</span><h3>Pratinjau penerbangan</h3></div><span className="live-status"><span className="pulse-dot" /> LIVE HD</span></div><div className="camera-preview"><div className="camera-sky" /><div className="camera-ground" /><div className="landing-target"><ScanLine size={32} /><span>Landing Zone</span></div><div className="camera-hud top-left">AM-04 · CAM 01</div><div className="camera-hud top-right">1080p · 30 FPS</div><div className="camera-hud bottom-left"><span className="pulse-dot" /> AI vision aktif</div></div></section><section className="panel-card telemetry-card"><div className="card-header"><div><span className="eyebrow">TELEMETRI</span><h3>Kondisi muatan</h3></div><ShieldCheck size={18} className="teal-text" /></div><div className="temperature-readout"><div className="temperature-icon"><Thermometer size={20} /></div><div><span>Suhu Box Obat · DS18B20</span><strong>{mission.temperature.toFixed(1)}°C</strong></div><span className="stable-badge">Stabil</span></div><div className="sensor-title"><span>Sensor obstacle</span><strong>4 / 4 Aman</strong></div><div className="sensor-grid">{['Depan', 'Kanan', 'Kiri', 'Bawah'].map((sensor) => <div key={sensor}><span>{sensor}</span><b>Aman</b></div>)}</div><div className="coordinate-box"><MapPin size={15} /><div><span>Koordinat drone saat ini</span><strong>{mission.latitude.toFixed(4)}° S, {mission.longitude.toFixed(4)}° E</strong></div></div></section></div><div className="live-actions"><button className={`intercom-button ${intercom ? 'active' : ''}`} onClick={() => setIntercom((value) => !value)}>{intercom ? <Mic size={17} /> : <MicOff size={17} />}<span>{intercom ? 'Mikrofon Aktif · Berbicara ke Penerima' : 'Interkom Suara 2 Arah'}</span>{intercom && <div className="sound-waves"><i /><i /><i /><i /><i /></div>}</button>{mission.phase === 'Hover Titik Antar' && <button className="primary-button" onClick={() => onNavigate('handover')}>Lanjut ke Serah Terima <ArrowRight size={16} /></button>}</div></div>;
}

function HandoverPage({ mission, onFinish, onNavigate, notify }: { mission: Mission | null; onFinish: () => void; onNavigate: (page: Page) => void; notify: (message: string, kind?: Toast['kind']) => void }) {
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
  if (!mission) return <EmptyState icon={Box} title="Belum ada misi untuk serah terima" description="Selesaikan penerbangan aktif terlebih dahulu." action="Buat Order Baru" onAction={() => onNavigate('order')} />;
  const canFinish = winch >= 15 && proof;
  return <div className="page-stack"><div className="page-heading"><div><span className="eyebrow">SERAH TERIMA · {mission.id.slice(-4).toUpperCase()}</span><h1>Serah terima & winch</h1><p className="muted">Pastikan paket diterima dengan aman oleh petugas di titik tujuan.</p></div><span className="secure-label"><ShieldCheck size={15} /> Protokol aman</span></div><div className="handover-layout"><section className="panel-card winch-card"><div className="card-header"><div><span className="eyebrow">KONTROL KATROL ELEKTRIK</span><h3>Turunkan box obat</h3></div><span className={`winch-status ${winch >= 15 ? 'done' : ''}`}>{winch >= 15 ? 'Box turun' : lowering ? 'Menurunkan' : 'Siap'}</span></div><div className="winch-visual"><div className="winch-drone"><Plane size={18} /></div><div className="winch-line"><span style={{ height: `${(winch / 15) * 100}%` }} /></div><div className="winch-box" style={{ top: `${47 + (winch / 15) * 155}px` }}><Package size={19} /></div><div className="winch-ground"><MapPin size={16} /><span>Zona penerima</span></div><div className="distance-marker top">0 m</div><div className="distance-marker bottom">15 m</div></div><div className="winch-meter"><div><span>Kedalaman tali</span><strong>{winch.toFixed(1)} m <small>/ 15 m</small></strong></div><div className="progress-track"><span style={{ width: `${(winch / 15) * 100}%` }} /></div></div><button className="primary-button full" disabled={lowering || winch >= 15} onClick={() => setLowering(true)}><ArrowDown size={17} />{lowering ? 'Menurunkan box obat...' : winch >= 15 ? 'Box obat sudah turun' : 'Turunkan Box Obat'}</button></section><aside className="handover-side"><section className="panel-card"><div className="card-header"><div><span className="eyebrow">BUKTI SERAH TERIMA</span><h3>Foto penerima AI</h3></div><Camera size={18} className="teal-text" /></div><div className="proof-preview"><div className="proof-scene"><div className="proof-person"><User size={32} /></div><div className="ai-box"><span>Petugas medis</span><b>98,4%</b></div><div className="proof-coordinates">AI verified · {mission.temperature.toFixed(1)}°C</div></div>{proof && <div className="proof-stamp"><CheckCircle2 size={15} /> TERENTIFIKASI AI</div>}</div><button className="secondary-button full" disabled={winch < 15} onClick={() => { setProof(true); notify('Bukti foto AI berhasil diambil.'); }}><Camera size={16} />{proof ? 'Bukti Foto Tersimpan' : 'Ambil Bukti Foto AI'}</button></section><section className="panel-card handover-summary"><span className="eyebrow">RINGKASAN TUJUAN</span><div className="summary-line"><span>Penerima</span><strong>{mission.destination}</strong></div><div className="summary-line"><span>Koordinat GPS</span><strong>{mission.coordinates}</strong></div><div className="summary-line"><span>Muatan</span><strong>{mission.category}</strong></div><div className="summary-line"><span>Suhu terakhir</span><strong className="teal-text">{mission.temperature.toFixed(1)}°C · Aman</strong></div></section></aside></div><div className="finish-bar"><div><ShieldCheck size={18} /><div><strong>Semua data serah terima terenkripsi</strong><span>Konfirmasi hanya setelah paket diterima secara fisik.</span></div></div><button className="primary-button" disabled={!canFinish} onClick={onFinish}><Check size={17} /> Konfirmasi Selesai & Pulangkan Drone (RTL)</button></div></div>;
}

function HistoryPage({ history, onNavigate }: { history: CompletedMission[]; onNavigate: (page: Page) => void }) {
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<HistoryFilter>('Semua');
  const [selected, setSelected] = useState<CompletedMission | null>(null);
  const filtered = history.filter((mission) => {
    const matchesQuery = `${mission.destination} ${mission.category} ${mission.id}`.toLowerCase().includes(query.toLowerCase());
    const matchesFilter = filter === 'Semua' || mission.syncStatus === filter;
    return matchesQuery && matchesFilter;
  });
  return <div className="page-stack"><div className="page-heading"><div><span className="eyebrow">ARSIP MISI</span><h1>Riwayat & akun</h1><p className="muted">Pantau semua perjalanan medis yang telah diselesaikan.</p></div><span className="history-count"><History size={15} /> {history.length} misi tercatat</span></div><div className="history-toolbar"><div className="search-wrap"><Search size={17} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Cari tujuan, ID misi, atau muatan..." /></div><div className="filter-tabs">{(['Semua', 'Selesai', 'Tersinkron Offline'] as HistoryFilter[]).map((item) => <button key={item} className={filter === item ? 'active' : ''} onClick={() => setFilter(item)}>{item}</button>)}</div></div>{filtered.length === 0 ? <EmptyState icon={History} title={history.length === 0 ? 'Belum ada riwayat misi' : 'Misi tidak ditemukan'} description={history.length === 0 ? 'Misi yang sudah selesai akan muncul di sini dengan bukti lengkap.' : 'Coba ubah kata kunci pencarian atau filter status.'} action={history.length === 0 ? 'Buat Order' : undefined} onAction={history.length === 0 ? () => onNavigate('order') : undefined} /> : <div className="history-list">{filtered.map((mission) => <button className="history-item" key={mission.id} onClick={() => setSelected(mission)}><div className="history-thumb"><div className="history-thumb-map" /><MapPin size={17} /></div><div className="history-item-copy"><div className="history-item-top"><span className="eyebrow">{mission.id.slice(-6).toUpperCase()} · {formatTime(mission.completedAt)}</span><span className={`history-status ${mission.syncStatus === 'Tersinkron Offline' ? 'offline' : ''}`}><CheckCircle2 size={12} /> {mission.syncStatus}</span></div><strong>{mission.destination}</strong><span>{mission.category} · {mission.weight.toFixed(1)} kg · {mission.platform}</span><small><Thermometer size={12} /> Suhu rata-rata: {mission.temperature.toFixed(1)}°C · Bukti foto tersimpan</small></div><ChevronRight size={18} className="history-arrow" /></button>)}</div>}{selected && <HistoryModal mission={selected} onClose={() => setSelected(null)} />}</div>;
}

function HistoryModal({ mission, onClose }: { mission: CompletedMission; onClose: () => void }) { return <div className="modal-backdrop" onClick={onClose}><div className="detail-modal" onClick={(event) => event.stopPropagation()}><div className="modal-header"><div><span className="eyebrow">DETAIL MISI · {mission.id.slice(-6).toUpperCase()}</span><h2>{mission.destination}</h2></div><button className="icon-button" onClick={onClose}><X size={18} /></button></div><div className="modal-proof"><div className="proof-scene"><div className="proof-person"><User size={32} /></div><div className="ai-box"><span>Petugas medis</span><b>98,4%</b></div><div className="proof-coordinates">AI verified · {mission.temperature.toFixed(1)}°C</div></div><div className="proof-stamp"><CheckCircle2 size={15} /> TERENTIFIKASI AI</div></div><div className="detail-grid"><div><span>Waktu selesai</span><strong>{formatTime(mission.completedAt)}</strong></div><div><span>Status</span><strong className="teal-text">{mission.syncStatus}</strong></div><div><span>Koordinat GPS</span><strong>{mission.coordinates}</strong></div><div><span>Platform</span><strong>{mission.platform}</strong></div><div><span>Berat & kategori</span><strong>{mission.weight.toFixed(1)} kg · {mission.category}</strong></div><div><span>Catatan suhu</span><strong>{mission.note}</strong></div></div><button className="primary-button full" onClick={onClose}>Tutup Detail</button></div></div>; }

function SettingsPage({ session, network, onNetworkChange, onChangePassword, onLogout }: { session: UserProfile; network: NetworkMode; onNetworkChange: (mode: NetworkMode) => void; onChangePassword: (password: string) => void; onLogout: () => void }) {
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [saved, setSaved] = useState(false);
  const submitPassword = (event: FormEvent) => { event.preventDefault(); if (password.length < 8 || password !== confirmPassword) return; onChangePassword(password); setPassword(''); setConfirmPassword(''); setSaved(true); window.setTimeout(() => setSaved(false), 2500); };
  return <div className="page-stack settings-page"><div className="page-heading"><div><span className="eyebrow">PREFERENSI AKUN</span><h1>Pengaturan akun</h1><p className="muted">Kelola profil, jaringan, dan keamanan akses Anda.</p></div><div className="settings-avatar"><span>{session.name.slice(0, 1).toUpperCase()}</span></div></div><div className="settings-layout"><section className="panel-card profile-card"><div className="profile-hero"><div className="profile-avatar"><span>{session.name.slice(0, 1).toUpperCase()}</span></div><div><span className="eyebrow">PROFIL AKTIF</span><h2>{session.name}</h2><p>{session.role} · {session.organization}</p></div></div><div className="profile-details"><div><span>Email</span><strong>{session.email}</strong></div><div><span>Instansi / Posko</span><strong>{session.organization}</strong></div><div><span>ID Medis</span><strong>AM-{session.id.slice(-4).toUpperCase()}</strong></div></div></section><section className="panel-card"><div className="card-header"><div><span className="eyebrow">KONEKSI OPERASIONAL</span><h3>Mode jaringan</h3></div><Wifi size={18} className="teal-text" /></div><p className="muted">Pilih jalur komunikasi utama untuk telemetri dan sinkronisasi misi.</p><div className="network-options">{(['4G LTE', 'Satelit IoT'] as NetworkMode[]).map((mode) => <button key={mode} className={`network-option ${network === mode ? 'selected' : ''}`} onClick={() => onNetworkChange(mode)}>{mode === '4G LTE' ? <Smartphone size={18} /> : <Satellite size={18} />}<div><strong>{mode}</strong><span>{mode === '4G LTE' ? 'Koneksi stabil · Sinkron real-time' : 'Blank spot · Sinkron saat jaringan pulih'}</span></div>{network === mode && <CheckCircle2 size={17} />}</button>)}</div></section><section className="panel-card"><div className="card-header"><div><span className="eyebrow">KEAMANAN</span><h3>Ubah kata sandi</h3></div><LockKeyhole size={18} /></div><form onSubmit={submitPassword} className="form-stack"><Field label="Kata Sandi Baru" icon={LockKeyhole} value={password} onChange={setPassword} placeholder="Minimal 8 karakter" type="password" /><Field label="Ulangi Kata Sandi Baru" icon={LockKeyhole} value={confirmPassword} onChange={setConfirmPassword} placeholder="Ketik ulang kata sandi" type="password" />{saved && <p className="success-note"><CheckCircle2 size={14} /> Kata sandi tersimpan.</p>}<button className="secondary-button" type="submit">Simpan Perubahan <Check size={15} /></button></form></section><section className="panel-card danger-card"><div><span className="eyebrow">SESI SAAT INI</span><h3>Keluar dari akun</h3><p className="muted">Anda perlu masuk kembali untuk mengakses misi dan data medis.</p></div><button className="danger-button" onClick={onLogout}><LogOut size={16} /> Keluar</button></section></div></div>;
}

function BottomNav({ activePage, onNavigate, hasLive }: { activePage: Page; onNavigate: (page: Page) => void; hasLive: boolean }) { return <nav className="bottom-nav">{navItems.map(({ id, label, icon: Icon }) => <button key={id} className={activePage === id ? 'active' : ''} onClick={() => onNavigate(id)}><span className="nav-icon"><Icon size={17} />{id === 'live' && hasLive && <i />}</span><span>{label}</span></button>)}</nav>; }
function EmptyState({ icon: Icon, title, description, action, onAction }: { icon: LucideIcon; title: string; description: string; action?: string; onAction?: () => void }) { return <div className="empty-state"><div className="empty-state-icon"><Icon size={28} /></div><h2>{title}</h2><p>{description}</p>{action && onAction && <button className="primary-button" onClick={onAction}>{action} <ArrowRight size={16} /></button>}</div>; }
function ToastMessage({ toast, onClose }: { toast: Toast; onClose: () => void }) { return <div className={`toast ${toast.kind || 'success'}`}><div className="toast-icon">{toast.kind === 'warning' ? <CircleAlert size={17} /> : toast.kind === 'info' ? <Activity size={17} /> : <CheckCircle2 size={17} />}</div><span>{toast.message}</span><button onClick={onClose}><X size={14} /></button></div>; }

export default App;

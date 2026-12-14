import { useCallback, useEffect, useState } from 'react';
import AuthScreen from '@/pages/AuthScreen';
import DashboardPage from '@/pages/DashboardPage';
import HandoverPage from '@/pages/HandoverPage';
import HistoryPage from '@/pages/HistoryPage';
import LivePage from '@/pages/LivePage';
import OrderPage from '@/pages/OrderPage';
import SettingsPage from '@/pages/SettingsPage';
import { BottomNav, Header, ToastMessage } from '@/components/shared';
import { getStored } from '@/types/aeromed';
import type { CompletedMission, Mission, NetworkMode, Page, Toast, UserProfile } from '@/types/aeromed';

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
        return { ...current, progress, phase, distance: Number(Math.max(0.2, current.distance - 1.45).toFixed(1)), eta: Math.max(1, current.eta - 1), temperature, latitude: Number((current.latitude + 0.00018).toFixed(4)), longitude: Number((current.longitude - 0.00012).toFixed(4)) };
      });
    }, 2000);
    return () => window.clearInterval(timer);
  }, [activeMissionId]);

  const notify = useCallback((message: string, kind: Toast['kind'] = 'success') => setToast({ message, kind }), []);
  const handleLogin = (profile: UserProfile) => { setSession(profile); setPage('dashboard'); notify('Selamat datang kembali di AeroMed Logistik.'); };
  const handleRegister = (profile: UserProfile) => { setUsers((current) => [...current, profile]); setSession(profile); setPage('dashboard'); notify('Akun berhasil dibuat. Selamat datang di AeroMed.'); };
  const handleLogout = () => { setSession(null); setPage('dashboard'); notify('Anda telah keluar dari akun.', 'info'); };
  const finishMission = () => {
    if (!activeMission) return;
    const completed: CompletedMission = { ...activeMission, completedAt: new Date().toISOString(), syncStatus: network === 'Satelit IoT' ? 'Tersinkron Offline' : 'Selesai', proofTaken: true, note: `Suhu stabil ${activeMission.temperature.toFixed(1)}°C selama serah terima.`, progress: 100, phase: 'Hover Titik Antar' };
    setHistory((current) => [completed, ...current]);
    setActiveMission(null);
    setPage('history');
    notify('Misi selesai. Drone kembali ke pangkalan dan bukti tersimpan.');
  };

  if (!session) return <AuthScreen users={users} onLogin={handleLogin} onRegister={handleRegister} onResetPassword={(email, password) => setUsers((current) => current.map((user) => user.email.toLowerCase() === email.toLowerCase() ? { ...user, password } : user))} notify={notify} toast={toast} />;

  return <div className="app-shell"><div className="app-frame"><Header session={session} onOpenSettings={() => setPage('settings')} network={network} /><main className="screen-content">{page === 'dashboard' && <DashboardPage session={session} activeMission={activeMission} history={history} onNavigate={setPage} />}{page === 'order' && <OrderPage onCreate={(mission) => { setActiveMission(mission); setPage('live'); notify('Order dibuat. Drone sedang menyiapkan penerbangan.'); }} />}{page === 'live' && <LivePage mission={activeMission} onNavigate={setPage} onSimulate={() => { setActiveMission((current) => current ? { ...current, progress: 82, phase: 'Hover Titik Antar', distance: 0.2, eta: 1 } : current); notify('Drone tiba di titik antar.', 'info'); }} />}{page === 'handover' && <HandoverPage mission={activeMission} onFinish={finishMission} onNavigate={setPage} notify={notify} />}{page === 'history' && <HistoryPage history={history} onNavigate={setPage} />}{page === 'settings' && <SettingsPage session={session} network={network} onNetworkChange={setNetwork} onChangePassword={(password) => { setSession((current) => current ? { ...current, password } : current); setUsers((current) => current.map((user) => user.id === session.id ? { ...user, password } : user)); notify('Kata sandi berhasil diperbarui.'); }} onLogout={handleLogout} />}</main>{page !== 'settings' && <BottomNav activePage={page} onNavigate={setPage} hasLive={Boolean(activeMission)} />}</div>{toast && <ToastMessage toast={toast} onClose={() => setToast(null)} />}</div>;
}

export default App;

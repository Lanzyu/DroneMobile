import { Activity, ArrowRight, Bell, CircleAlert, CheckCircle2, Plane, Satellite, Wifi, X } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { navItems } from '@/types/aeromed';
import type { NetworkMode, Page, Toast, UserProfile } from '@/types/aeromed';

export function Field({ label, icon: Icon, value, onChange, placeholder, type = 'text', inputMode }: { label: string; icon: LucideIcon; value: string; onChange: (value: string) => void; placeholder: string; type?: string; inputMode?: 'numeric' | 'text' }) {
  return <div className="field-group"><label>{label}</label><div className="input-wrap"><Icon size={16} /><input type={type} inputMode={inputMode} value={value} onChange={(event) => onChange(event.target.value)} placeholder={placeholder} /></div></div>;
}

export function Header({ session, onOpenSettings, network }: { session: UserProfile; onOpenSettings: () => void; network: NetworkMode }) {
  return <header className="topbar"><div className="topbar-brand"><div className="brand-mark"><Plane size={19} /></div><div><strong>AeroMed Logistik</strong><span>{session.organization}</span></div></div><div className="topbar-right"><span className={`network-badge ${network === 'Satelit IoT' ? 'offline' : ''}`}>{network === 'Satelit IoT' ? <Satellite size={13} /> : <Wifi size={13} />}{network}</span><button className="icon-button" aria-label="Notifikasi"><Bell size={18} /></button><button className="avatar-button" onClick={onOpenSettings} aria-label="Buka pengaturan akun"><span>{session.name.slice(0, 1).toUpperCase()}</span></button></div></header>;
}

export function BottomNav({ activePage, onNavigate, hasLive }: { activePage: Page; onNavigate: (page: Page) => void; hasLive: boolean }) {
  return <nav className="bottom-nav">{navItems.map(({ id, label, icon: Icon }) => <button key={id} className={activePage === id ? 'active' : ''} onClick={() => onNavigate(id)}><span className="nav-icon"><Icon size={17} />{id === 'live' && hasLive && <i />}</span><span>{label}</span></button>)}</nav>;
}

export function EmptyState({ icon: Icon, title, description, action, onAction }: { icon: LucideIcon; title: string; description: string; action?: string; onAction?: () => void }) {
  return <div className="empty-state"><div className="empty-state-icon"><Icon size={28} /></div><h2>{title}</h2><p>{description}</p>{action && onAction && <button className="primary-button" onClick={onAction}>{action} <ArrowRight size={16} /></button>}</div>;
}

export function ToastMessage({ toast, onClose }: { toast: Toast; onClose: () => void }) {
  return <div className={`toast ${toast.kind || 'success'}`}><div className="toast-icon">{toast.kind === 'warning' ? <CircleAlert size={17} /> : toast.kind === 'info' ? <Activity size={17} /> : <CheckCircle2 size={17} />}</div><span>{toast.message}</span><button onClick={onClose} aria-label="Tutup notifikasi"><X size={14} /></button></div>;
}

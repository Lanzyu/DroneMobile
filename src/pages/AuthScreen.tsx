import { useState } from 'react';
import type { FormEvent } from 'react';
import { ArrowLeft, ArrowRight, AtSign, Check, CheckCircle2, HeartPulse, KeyRound, LockKeyhole, Plane, Send, ShieldCheck, User, Users } from 'lucide-react';
import { Field, ToastMessage } from '@/components/shared';
import { createId } from '@/types/aeromed';
import type { Toast, UserProfile, UserRole } from '@/types/aeromed';

type AuthScreenProps = { users: UserProfile[]; onLogin: (profile: UserProfile) => void; onRegister: (profile: UserProfile) => void; onResetPassword: (email: string, password: string) => void; notify: (message: string, kind?: Toast['kind']) => void; toast: Toast | null };

type RegisterForm = { name: string; organization: string; role: UserRole; email: string; password: string };

export default function AuthScreen({ users, onLogin, onRegister, onResetPassword, notify, toast }: AuthScreenProps) {
  const [mode, setMode] = useState<'login' | 'register' | 'forgot'>('login');
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [registerForm, setRegisterForm] = useState<RegisterForm>({ name: '', organization: '', role: 'Tenaga Medis', email: '', password: '' });
  const [forgotStep, setForgotStep] = useState<'email' | 'otp' | 'password'>('email');
  const [forgotEmail, setForgotEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [generatedOtp, setGeneratedOtp] = useState('');
  const [newPassword, setNewPassword] = useState('');

  const submitLogin = (event: FormEvent) => {
    event.preventDefault();
    if (!loginEmail.trim() || !loginPassword.trim()) return notify('Isi email dan kata sandi terlebih dahulu.', 'warning');
    const stored = users.find((user) => user.email.toLowerCase() === loginEmail.toLowerCase());
    onLogin(stored ?? { id: 'demo-user', name: 'dr. Hendra', organization: 'AeroMed Pangkalan Utama', role: 'Tenaga Medis', email: loginEmail, password: loginPassword });
  };

  const submitRegister = (event: FormEvent) => {
    event.preventDefault();
    if (Object.values(registerForm).some((value) => !String(value).trim())) return notify('Lengkapi semua data pendaftaran.', 'warning');
    onRegister({ ...registerForm, id: createId() });
  };

  const sendOtp = (event: FormEvent) => {
    event.preventDefault();
    if (!forgotEmail.includes('@')) return notify('Masukkan email yang valid untuk menerima kode.', 'warning');
    const code = String(Math.floor(100000 + Math.random() * 900000));
    setGeneratedOtp(code);
    setForgotStep('otp');
    notify(`Kode OTP simulasi Anda adalah ${code}.`, 'info');
  };

  const verifyOtp = (event: FormEvent) => {
    event.preventDefault();
    if (otp !== generatedOtp) return notify('Kode OTP belum sesuai. Gunakan kode yang ditampilkan.', 'warning');
    setForgotStep('password');
  };

  const resetPassword = (event: FormEvent) => {
    event.preventDefault();
    if (newPassword.length < 8) return notify('Kata sandi baru minimal 8 karakter.', 'warning');
    onResetPassword(forgotEmail, newPassword);
    notify('Kata sandi berhasil diubah. Silakan masuk kembali.');
    setMode('login');
    setLoginEmail(forgotEmail);
    setLoginPassword('');
    setForgotStep('email');
    setOtp('');
    setNewPassword('');
  };

  return <div className="auth-layout"><section className="auth-brand-panel"><div className="brand-mark large"><Plane size={27} /></div><div><p className="brand-name">AeroMed Logistik</p><p className="brand-subtitle">Sistem Logistik Medis Otonom</p></div><div className="brand-copy"><span className="status-pill"><ShieldCheck size={13} /> Keselamatan klinis terintegrasi</span><h1>Obat tepat waktu,<br /><em>di setiap medan.</em></h1><p>Platform pengiriman medis cerdas untuk menjangkau pasien di lokasi paling terpencil.</p></div><div className="brand-stats"><div><strong>24/7</strong><span>Pemantauan misi</span></div><div><strong>99,8%</strong><span>Keandalan armada</span></div></div></section><section className="auth-panel"><div className="auth-mobile-brand"><div className="brand-mark"><Plane size={20} /></div><span>AeroMed Logistik</span></div>{mode === 'login' && <div className="auth-card"><div className="eyebrow">PUSKESMAS & POSKO KESEHATAN</div><h2>Selamat datang</h2><p className="muted">Masuk untuk mengatur pengiriman medis Anda.</p><form onSubmit={submitLogin} className="form-stack"><Field label="Email atau ID Tenaga Medis" icon={User} value={loginEmail} onChange={setLoginEmail} placeholder="nama@instansi.id atau ID-0842" type="email" /><Field label="Kata Sandi" icon={LockKeyhole} value={loginPassword} onChange={setLoginPassword} placeholder="Masukkan kata sandi" type="password" /><button type="button" className="text-button align-right" onClick={() => setMode('forgot')}>Lupa Kata Sandi?</button><button className="primary-button" type="submit">Masuk <ArrowRight size={16} /></button></form><div className="auth-divider"><span>atau</span></div><button className="secondary-button" onClick={() => { setLoginEmail('demo@aeromed.id'); setLoginPassword('demo1234'); }}>Gunakan Akun Demo</button><p className="auth-switch">Belum memiliki akun? <button onClick={() => setMode('register')}>Daftar Akun Baru</button></p></div>}{mode === 'register' && <div className="auth-card wide-card"><button className="back-button" onClick={() => setMode('login')}><ArrowLeft size={16} /> Kembali ke Login</button><div className="eyebrow">AKSES TIM MEDIS</div><h2>Buat akun baru</h2><p className="muted">Daftarkan identitas Anda untuk mengakses layanan logistik medis otonom.</p><form onSubmit={submitRegister} className="form-stack"><Field label="Nama Lengkap" icon={User} value={registerForm.name} onChange={(value) => setRegisterForm((form) => ({ ...form, name: value }))} placeholder="Contoh: dr. Budi Santoso" /><Field label="Nama Fasilitas Kesehatan / Posko" icon={HeartPulse} value={registerForm.organization} onChange={(value) => setRegisterForm((form) => ({ ...form, organization: value }))} placeholder="Contoh: Puskesmas Kec. Sukamaju" /><div className="field-group"><label>Peran Anda</label><div className="role-grid">{(['Tenaga Medis', 'Penerima Posko'] as UserRole[]).map((role) => <button type="button" key={role} className={`role-option ${registerForm.role === role ? 'selected' : ''}`} onClick={() => setRegisterForm((form) => ({ ...form, role }))}><div className="role-icon"><Users size={17} /></div><span>{role}</span>{registerForm.role === role && <CheckCircle2 size={15} />}</button>)}</div></div><Field label="Email" icon={AtSign} value={registerForm.email} onChange={(value) => setRegisterForm((form) => ({ ...form, email: value }))} placeholder="nama@instansi.id" type="email" /><Field label="Kata Sandi" icon={LockKeyhole} value={registerForm.password} onChange={(value) => setRegisterForm((form) => ({ ...form, password: value }))} placeholder="Minimal 8 karakter" type="password" /><button className="primary-button" type="submit">Buat Akun <ArrowRight size={16} /></button></form><p className="auth-switch">Sudah memiliki akun? <button onClick={() => setMode('login')}>Masuk di sini</button></p></div>}{mode === 'forgot' && <div className="auth-card"><button className="back-button" onClick={() => setMode('login')}><ArrowLeft size={16} /> Kembali ke Login</button><div className="eyebrow">PEMULIHAN AKUN</div><h2>Reset kata sandi</h2>{forgotStep === 'email' && <><p className="muted">Masukkan email terdaftar agar kami dapat mengirim kode verifikasi.</p><form onSubmit={sendOtp} className="form-stack"><Field label="Email Terdaftar atau Nomor HP" icon={AtSign} value={forgotEmail} onChange={setForgotEmail} placeholder="nama@instansi.id" type="email" /><button className="primary-button" type="submit">Kirim Kode Verifikasi <Send size={16} /></button></form></>}{forgotStep === 'otp' && <><p className="muted">Masukkan kode 6 digit yang dikirim ke <strong>{forgotEmail}</strong>.</p><form onSubmit={verifyOtp} className="form-stack"><Field label="Kode Verifikasi (OTP 6 Digit)" icon={KeyRound} value={otp} onChange={setOtp} placeholder="Contoh: 123456" inputMode="numeric" /><p className="otp-hint">Kode simulasi: <strong>{generatedOtp}</strong></p><button className="primary-button" type="submit">Verifikasi Kode <Check size={16} /></button></form></>}{forgotStep === 'password' && <><p className="muted">Buat kata sandi baru yang kuat untuk akun Anda.</p><form onSubmit={resetPassword} className="form-stack"><Field label="Kata Sandi Baru" icon={LockKeyhole} value={newPassword} onChange={setNewPassword} placeholder="Minimal 8 karakter" type="password" /><button className="primary-button" type="submit">Simpan Kata Sandi Baru <Check size={16} /></button></form></>}</div>}{toast && <ToastMessage toast={toast} onClose={() => undefined} />}</section></div>;
}

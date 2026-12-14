import React, { useEffect, useState } from 'react';
import { useFlamar } from '../../context/FlamarContext';
import { FlamarLogo } from './FlamarLogo';
import { supabase } from '../../lib/supabase';
import {
  Lock,
  User,
  KeyRound,
  LogIn,
  AlertCircle,
  Eye,
  EyeOff,
  ShieldCheck,
  X
} from 'lucide-react';

interface AdminLoginModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export const AdminLoginModal: React.FC<AdminLoginModalProps> = ({
  isOpen,
  onClose,
  onSuccess
}) => {
  const { loginUser } = useFlamar();

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [infoMessage, setInfoMessage] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setErrorMessage('');
    setInfoMessage('');
  }, []);

  if (!isOpen) return null;

  async function handleLoginSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErrorMessage('');
    setLoading(true);

    const res = await loginUser(username, password);
    setLoading(false);

    if (res.success) {
      onSuccess();
    } else {
      setErrorMessage(res.error || 'Falha ao autenticar.');
    }
  }

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-gradient-to-b from-[#1C110E] to-[#2B1813] text-white rounded-3xl max-w-md w-full p-6 sm:p-8 shadow-2xl border border-[#D4AF37]/50 relative animate-scaleUp">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 rounded-full text-gray-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
        >
          <X size={18} />
        </button>

        <div className="text-center space-y-3 pb-2">
          <div className="flex justify-center">
            <FlamarLogo variant="light" size="md" showTagline={false} />
          </div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#82260E]/60 border border-[#D4AF37]/50 text-[#FBF1D6] text-xs font-bold uppercase tracking-wider">
            <Lock size={12} className="text-[#D4AF37]" />
            <span>Área Restrita do Administrador</span>
          </div>
          <p className="text-xs text-gray-300">
            Informe seu e-mail e senha de administrador.
          </p>
        </div>

        {errorMessage && (
          <div className="mt-4 p-3 rounded-xl bg-red-950/80 border border-red-500/60 text-red-200 text-xs font-medium flex items-center gap-2">
            <AlertCircle size={16} className="text-red-400 shrink-0" />
            <span>{errorMessage}</span>
          </div>
        )}
        {infoMessage && (
          <div className="mt-4 p-3 rounded-xl bg-emerald-950/80 border border-emerald-500/60 text-emerald-200 text-xs font-medium flex items-center gap-2">
            <ShieldCheck size={16} className="text-emerald-400 shrink-0" />
            <span>{infoMessage}</span>
          </div>
        )}

        <form onSubmit={handleLoginSubmit} className="mt-5 space-y-4 text-xs">
          <div>
            <label className="block text-gray-300 font-bold uppercase tracking-wider text-[11px] mb-1.5">
              Usuário / Login
            </label>
            <div className="relative">
              <User className="w-4 h-4 text-[#D4AF37] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Seu usuário"
                required
                autoFocus
                className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white/10 border border-white/20 text-white placeholder-gray-400 font-mono text-xs focus:outline-none focus:ring-2 focus:ring-[#D4AF37] focus:border-transparent"
              />
            </div>
          </div>

          <div>
            <label className="block text-gray-300 font-bold uppercase tracking-wider text-[11px] mb-1.5">
              Senha de Acesso
            </label>
            <div className="relative">
              <KeyRound className="w-4 h-4 text-[#D4AF37] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••"
                required
                className="w-full pl-10 pr-10 py-2.5 rounded-xl bg-white/10 border border-white/20 text-white placeholder-gray-400 font-mono text-xs focus:outline-none focus:ring-2 focus:ring-[#D4AF37] focus:border-transparent"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white"
              >
                {showPassword ? <EyeOff size={14} /> : <Eye size={14} />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-xl bg-gradient-to-r from-[#82260E] to-[#B83918] hover:from-[#9B2E11] hover:to-[#DF6442] text-white font-extrabold text-xs uppercase tracking-wider shadow-lg border border-[#D4AF37]/60 flex items-center justify-center gap-2 transition-all cursor-pointer disabled:opacity-50"
          >
            <LogIn size={15} className="text-[#D4AF37]" />
            <span>{loading ? 'Validando...' : 'Acessar Painel'}</span>
          </button>

          <button
            type="button"
            onClick={async () => {
              const targetEmail = username.trim().toLowerCase();
              setInfoMessage('');
              if (!targetEmail) {
                setErrorMessage('Informe seu e-mail no campo abaixo para receber o link de recuperação.');
                return;
              }
              if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(targetEmail)) {
                setErrorMessage('Formato de e-mail inválido. Verifique o endereço digitado.');
                return;
              }
              setLoading(true);
              setErrorMessage('');
              const { error } = await supabase.auth.resetPasswordForEmail(targetEmail, {
                redirectTo: `${window.location.origin}/erp`,
              });
              setLoading(false);
              if (error) {
                const msg = String(error.message || '').toLowerCase();
                if (msg.includes('invalid format') || msg.includes('validate email')) {
                  setErrorMessage('Formato de e-mail inválido.');
                } else if (msg.includes('rate limit') || msg.includes('too many')) {
                  setErrorMessage('Muitas tentativas. Aguarde alguns minutos e tente novamente.');
                } else {
                  setErrorMessage('Não foi possível enviar o e-mail de recuperação.');
                }
              } else {
                setErrorMessage('');
                setInfoMessage(`Se o e-mail ${targetEmail} estiver cadastrado, enviamos o link de recuperação.`);
              }
            }}
            className="w-full text-center text-[11px] text-[#FBF1D6]/80 hover:text-[#D4AF37] underline cursor-pointer pt-1"
          >
            Esqueci minha senha
          </button>
        </form>

      </div>
    </div>
  );
};

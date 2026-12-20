import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Mail, Lock, Mail as MailIcon, AlertCircle } from 'lucide-react';
import { useTranslation } from 'react-i18next';

export function LoginPage() {
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const { login, resetPassword, profile } = useAuth();
  const navigate = useNavigate();
  const { t } = useTranslation();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login({ email: form.email, password: form.password });

      // El login ya cargó el perfil en AuthContext; redirigimos según el rol
      const currentUser = (await import('firebase/auth')).getAuth().currentUser;
      const token = await currentUser?.getIdTokenResult(true);
      const isAdmin = token?.claims?.admin === true;

      if (isAdmin) {
        navigate('/admin');
      } else {
        navigate('/mi-perfil');
      }
    } catch (err: any) {
      setError(err.message || 'Error al iniciar sesión');
    } finally {
      setLoading(false);
    }
  };

  const handleReset = async () => {
    if (!form.email) {
      setError('Ingresa tu correo electrónico');
      return;
    }
    try {
      await resetPassword(form.email);
      setError('Se ha enviado un enlace de recuperación a tu correo');
    } catch (err: any) {
      setError(err.message || 'Error al enviar el enlace');
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FFF9FC]">
      <div className="flex-grow flex items-center justify-center px-4">
        <div className="w-full max-w-md">
          <div className="text-center mb-8">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#D8B6D2] text-white mx-auto mb-4">
              <MailIcon size={24} />
            </div>
            <h1 className="text-3xl font-serif font-bold text-[#29232B] mb-2">
              {t('auth.loginTitle')}
            </h1>
            <p className="text-[#6b5f58]">{t('auth.loginSubtitle')}</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <Input
              label={t('auth.emailLabel')}
              id="email"
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              required
              icon={<Mail size={18} className="text-[#B77DAE]" />}
            />
            <Input
              label={t('auth.passwordLabel')}
              id="password"
              type={showPassword ? 'text' : 'password'}
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              required
              icon={
                <Lock size={18} className="text-[#B77DAE]" />
              }
            />
            <div className="flex items-center justify-between">
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="text-xs text-[#B77DAE] hover:text-[#865477] underline"
              >
                {showPassword ? t('auth.hidePassword') : t('auth.showPassword')}
              </button>
              <button
                type="button"
                onClick={handleReset}
                className="text-xs text-[#B77DAE] hover:text-[#865477] underline"
              >
                {t('auth.forgotPassword')}
              </button>
            </div>
            <Button type="submit" variant="brand" className="w-full" disabled={loading}>
              {loading ? t('common.loading') : t('auth.loginButton')}
            </Button>
            {error && (
              <div className="flex items-start gap-2 text-sm text-red-600 mt-2">
                <AlertCircle size={14} className="mt-1" />
                <span>{error}</span>
              </div>
            )}
          </form>

          <div className="mt-8 text-center">
            <p className="text-sm text-[#6b5f58] mb-2">
              {t('auth.noAccount')}
            </p>
            <Button
              type="button"
              variant="outline"
              onClick={() => navigate('/register')}
              className="w-full"
            >
              {t('auth.registerLink')}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}

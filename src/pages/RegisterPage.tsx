import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Mail, Lock, User, AlertCircle } from 'lucide-react';
import { useTranslation } from 'react-i18next';

export function RegisterPage() {
  const [form, setForm] = useState({
    fullName: '',
    email: '',
    password: '',
    confirmPassword: '',
    acceptTerms: false,
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();
  const { t } = useTranslation();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await register(form);
      navigate('/pending');
    } catch (err: any) {
      setError(err.message || 'Error al registrar');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FFF9FC]">
      <div className="flex-grow flex items-center justify-center px-4">
        <div className="w-full max-w-md">
          <div className="text-center mb-8">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#D8B6D2] text-white mx-auto mb-4">
              <User size={24} />
            </div>
            <h1 className="text-3xl font-serif font-bold text-[#29232B] mb-2">
              {t('auth.registerTitle')}
            </h1>
            <p className="text-[#6b5f58]">{t('auth.registerSubtitle')}</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <Input
              label={t('auth.fullNameLabel')}
              id="fullName"
              type="text"
              value={form.fullName}
              onChange={(e) => setForm({ ...form, fullName: e.target.value })}
              required
              icon={<User size={18} className="text-[#B77DAE]" />}
            />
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
              icon={<Lock size={18} className="text-[#B77DAE]" />}
            />
            <Input
              label={t('auth.confirmPasswordLabel')}
              id="confirmPassword"
              type={showPassword ? 'text' : 'password'}
              value={form.confirmPassword}
              onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })}
              required
              icon={<Lock size={18} className="text-[#B77DAE]" />}
            />
            <div className="flex items-start gap-3">
              <input
                type="checkbox"
                id="acceptTerms"
                checked={form.acceptTerms}
                onChange={(e) =>
                  setForm({ ...form, acceptTerms: e.target.checked })
                }
                className="mt-1 rounded text-[#B77DAE] focus:ring-[#B77DAE]"
              />
              <label
                htmlFor="acceptTerms"
                className="text-sm text-[#6b5f58] leading-none cursor-pointer"
              >
                {t('auth.acceptTerms')}
              </label>
            </div>
            <Button type="submit" variant="brand" className="w-full" disabled={loading}>
              {loading ? t('common.loading') : t('auth.registerButton')}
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
              {t('auth.alreadyHaveAccount')}
            </p>
            <Button
              type="button"
              variant="outline"
              onClick={() => navigate('/login')}
              className="w-full"
            >
              {t('auth.loginLink')}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}

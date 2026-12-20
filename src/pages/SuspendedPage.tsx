import { AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';

export function SuspendedPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { logout } = useAuth();

  const handleBackHome = async () => {
    await logout();
    navigate('/');
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FFF9FC]">
      <div className="flex-grow flex items-center justify-center px-4">
        <div className="w-full max-w-md text-center">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[#F3E8D9] text-[#865477] mx-auto mb-6">
            <AlertCircle size={32} />
          </div>
          <h1 className="text-3xl font-serif font-bold text-[#29232B] mb-4">
            {t('auth.suspendedTitle')}
          </h1>
          <p className="text-lg text-[#6b5f58] leading-relaxed mb-8">
            {t('auth.suspendedMessage')}
          </p>
          <Button type="button" variant="outline" onClick={handleBackHome} className="w-full">
            Volver al inicio
          </Button>
        </div>
      </div>
    </div>
  );
}

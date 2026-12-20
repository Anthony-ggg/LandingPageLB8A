import { AlertCircle, Clock, Mail } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';

export function PendingPage() {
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
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[#F3E8D9] text-[#B77DAE] mx-auto mb-6">
            <Clock size={32} />
          </div>
          <h1 className="text-3xl font-serif font-bold text-[#29232B] mb-4">
            {t('auth.pendingTitle')}
          </h1>
          <p className="text-lg text-[#6b5f58] leading-relaxed mb-8">
            {t('auth.pendingMessage')}
          </p>
          <div className="bg-[#FDF2F0] border border-[#EAD9E8] rounded-xl p-6">
            <div className="flex items-start gap-3 mb-4">
              <Mail size={20} className="text-[#B77DAE] mt-0.5" />
              <div>
                <p className="text-sm font-bold text-[#29232B]">
                  ¿Qué sigue?
                </p>
                <p className="text-sm text-[#6b5f58]">
                  Jossbell revisará tu solicitud y te notificará cuando sea aprobada.
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <AlertCircle size={20} className="text-[#865477] mt-0.5" />
              <div>
                <p className="text-sm font-bold text-[#29232B]">
                  Mientras tanto
                </p>
                <p className="text-sm text-[#6b5f58]">
                  No podrás acceder al portal del estudiante hasta que tu cuenta sea aprobada.
                </p>
              </div>
            </div>
          </div>
          <Button type="button" variant="outline" onClick={handleBackHome} className="w-full">
            Volver al inicio
          </Button>
        </div>
      </div>
    </div>
  );
}

import { useEffect, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { Menu, X, Sparkles, Mail, User, LogOut, Globe } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useAuth } from '@/contexts/AuthContext';
import { useTranslation } from 'react-i18next';
import { ROUTES } from '@/types/auth';

const NAV_LINKS = [
  { id: 'inicio', label: 'Inicio' },
  { id: 'sobre-mi', label: 'Sobre mí' },
  { id: 'tutorias', label: 'Tutorías' },
  { id: 'horarios', label: 'Horarios' },
  { id: 'opiniones', label: 'Opiniones' },
  { id: 'contacto', label: 'Contacto' },
];

const LANGUAGES = [
  { code: 'es', label: 'Español', flag: 'ES' },
  { code: 'en', label: 'English', flag: 'EN' },
];

export function Navbar() {
  const [activeSection, setActiveSection] = useState('inicio');
  const [mobileOpen, setMobileOpen] = useState(false);
  const [langDropdown, setLangDropdown] = useState(false);
  const navigate = useNavigate();
  const { user, profile, logout } = useAuth();
  const { t, i18n } = useTranslation();

  const scrollToSection = useCallback((id: string) => {
    document.getElementById(id)?.scrollIntoView({
      behavior: 'smooth',
    });
    setActiveSection(id);
    setMobileOpen(false);
  }, []);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible.length > 0) {
          setActiveSection(visible[0].target.id);
        }
      },
      { rootMargin: '-100px 0px -55% 0px', threshold: [0, 0.2, 0.5] }
    );
    NAV_LINKS.forEach(({ id }) => {
      const section = document.getElementById(id);
      if (section) observer.observe(section);
    });
    return () => observer.disconnect();
  }, []);

  const scrollToCalendar = useCallback(() => {
    scrollToSection('horarios');
  }, []);

  const handleLanguageChange = (code: string) => {
    i18n.changeLanguage(code);
    setLangDropdown(false);
    localStorage.setItem('jossbell-lang', code);
  };

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  const isAdmin = profile?.role === 'admin';
  const isStudent = profile?.role === 'student';
  const isApproved = profile?.accountStatus === 'approved';

  return (
    <nav className="fixed top-0 z-50 w-full border-b border-[#EAE2DC]/60 bg-[#FFF9FC]/80 shadow-[0_2px_15px_rgba(41,35,43,0.04)] backdrop-blur-xl">
      <div className="container mx-auto flex h-[76px] items-center justify-between px-4 md:px-6">
        {/* Logotipo */}
        <button type="button" onClick={() => scrollToSection('inicio')} className="group flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#EAE2DC] bg-[#FFF9FC] text-[#B77DAE] transition-all duration-300 group-hover:bg-[#F3E8D9]">
            <Sparkles size={19} strokeWidth={1.7} />
          </div>
          <div className="flex flex-col items-start">
            <span className="text-xl font-semibold tracking-tight text-[#29232B] font-serif">Jossbell</span>
            <span className="text-[10px] font-medium uppercase tracking-[0.22em] text-[#B77DAE]">Tutorías de español</span>
          </div>
        </button>

        {/* Navegación escritorio */}
        <div className="hidden items-center gap-8 lg:flex">
          {NAV_LINKS.map((link) => {
            const isActive = activeSection === link.id;
            return (
              <button key={link.id} type="button" onClick={() => scrollToSection(link.id)} className={cn(
                'relative py-2 text-[13px] font-medium transition-colors duration-300',
                isActive ? 'text-[#B77DAE]' : 'text-[#29232B]/80 hover:text-[#B77DAE]'
              )}>
                {link.label}
              </button>
            );
          })}
          <button type="button" onClick={scrollToCalendar} className="ml-2 rounded-full border border-[#B77DAE] bg-[#B77DAE] px-6 py-2.5 text-xs font-semibold tracking-wide text-white shadow-sm transition-all duration-300 hover:bg-[#865477] hover:border-[#865477] hover:shadow-md">
            {t('nav.bookTutoring')}
          </button>
        </div>

        {/* Menú móvil */}
        <button type="button" onClick={() => setMobileOpen((prev) => !prev)} className="rounded-xl border border-[#EAE2DC] bg-[#FFF9FC] p-2.5 text-[#29232B] transition-colors hover:bg-[#FDF2F0] lg:hidden" aria-label={mobileOpen ? 'Cerrar menú' : 'Abrir menú'} aria-expanded={mobileOpen}>
          {mobileOpen ? <X size={21} /> : <Menu size={21} />}
        </button>

        {/* Usuario autenticado (escritorio) */}
        {user && (
          <div className="flex items-center gap-4">
            <div className="relative">
              <button type="button" onClick={() => setLangDropdown((prev) => !prev)} className="flex items-center gap-2 rounded-full border border-[#EAE2DC] bg-[#FFF9FC] px-3 py-2 text-xs font-medium text-[#6b5f58] hover:bg-[#FDF2F0] transition-colors">
                <Globe size={16} className="text-[#B77DAE]" />
                <span>{i18n.language === 'es' ? 'ES' : 'EN'}</span>
              </button>
              {langDropdown && (
                <div className="absolute right-0 mt-2 w-32 rounded-xl border border-[#EAE2DC] bg-[#FFF9FC] shadow-xl py-2 z-50">
                  {LANGUAGES.map((lang) => (
                    <button key={lang.code} type="button" onClick={() => handleLanguageChange(lang.code)} className={`flex items-center gap-2 px-4 py-2 text-sm transition-colors ${i18n.language === lang.code ? 'bg-[#FDF2F0] text-[#B77DAE] font-semibold' : 'text-[#6b5f58] hover:bg-[#FDF2F0]'}`}>
                      {lang.flag}
                      {lang.label}
                    </button>
                  ))}
                </div>
              )}
            </div>
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#EAD9E8]/30 text-[#B77DAE] font-bold text-xs">
                {user.email?.charAt(0) || 'U'}
              </div>
              <div className="hidden md:block">
                <p className="text-sm font-medium text-[#29232B]">{profile?.fullName || user.email}</p>
                <p className="text-xs text-[#6b5f58]">{isAdmin ? 'Administrador' : isApproved ? 'Estudiante' : 'Pendiente'}</p>
              </div>
              <button type="button" onClick={handleLogout} className="flex items-center gap-2 px-3 py-2 rounded-full border border-[#EAE2DC] bg-[#FFF9FC] text-[#6b5f58] text-sm hover:bg-[#FDF2F0] transition-colors">
                <LogOut size={16} />
                <span className="hidden sm:inline">{t('common.logout')}</span>
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Desplegable móvil */}
      {mobileOpen && (
        <div className="md:hidden border-t border-[#EAE2DC] bg-[#FFF9FC]">
          <div className="container px-4 py-4 space-y-3">
            {NAV_LINKS.map((link) => (
              <button key={link.id} type="button" onClick={() => scrollToSection(link.id)} className={cn(
                'block w-full text-left px-4 py-3 rounded-md text-sm font-medium transition-colors',
                activeSection === link.id ? 'bg-[#FDF2F0] text-[#B77DAE]' : 'text-[#29232B]/80 hover:bg-[#FDF2F0]'
              )}>
                {link.label}
              </button>
            ))}
            <hr className="border-[#EAE2DC] my-3" />
            <div className="space-y-2">
              <button type="button" onClick={scrollToCalendar} className="block w-full text-left px-4 py-3 rounded-md text-sm font-medium bg-[#B77DAE] text-white hover:bg-[#865477] transition-colors">
                {t('nav.bookTutoring')}
              </button>
              {user && (
                <>
                  <button type="button" onClick={() => { setMobileOpen(false); navigate(isAdmin ? '/admin' : '/mi-perfil'); }} className="block w-full text-left px-4 py-3 rounded-md text-sm font-medium text-[#6b5f58] hover:bg-[#FDF2F0] transition-colors">
                    {isAdmin ? t('admin.title') : t('student.title')}
                  </button>
                  <button type="button" onClick={handleLogout} className="block w-full text-left px-4 py-3 rounded-md text-sm text-[#6b5f58] hover:bg-[#FDF2F0] transition-colors">
                    {t('common.logout')}
                  </button>
                </>
              )}
              {!user && (
                <div className="space-y-1">
                  <button type="button" onClick={() => { setMobileOpen(false); navigate('/login'); }} className="block w-full text-left px-4 py-3 rounded-md text-sm font-medium text-[#6b5f58] hover:bg-[#FDF2F0] transition-colors">
                    {t('auth.login')}
                  </button>
                  <button type="button" onClick={() => { setMobileOpen(false); navigate('/register'); }} className="block w-full text-left px-4 py-3 rounded-md text-sm font-medium text-[#6b5f58] hover:bg-[#FDF2F0] transition-colors">
                    {t('auth.register')}
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </nav>
  );
}

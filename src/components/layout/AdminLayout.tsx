import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import {
  LayoutDashboard,
  ClipboardList,
  Users,
  CalendarDays,
  CalendarCheck,
  LogOut,
  Sparkles,
} from 'lucide-react';

interface AdminLayoutProps {
  children: React.ReactNode;
}

const navItems = [
  { to: '/admin', label: 'Panel principal', icon: LayoutDashboard, end: true },
  { to: '/admin/solicitudes', label: 'Solicitudes', icon: ClipboardList, end: false },
  { to: '/admin/estudiantes', label: 'Estudiantes', icon: Users, end: false },
  { to: '/admin/calendario', label: 'Disponibilidad', icon: CalendarDays, end: false },
  { to: '/admin/calendario-general', label: 'Calendario general', icon: CalendarCheck, end: false },
];

export function AdminLayout({ children }: AdminLayoutProps) {
  const { user, profile, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  const handleHome = async () => {
    // Si es admin, cerrar sesión al volver al inicio
    await logout();
    navigate('/');
  };

  return (
    <div className="min-h-screen bg-[#FFF9FC] flex">
      {/* Sidebar */}
      <aside className="hidden lg:flex w-64 flex-col border-r border-[#EAD9E8] bg-white fixed h-full">
        <div className="p-6 border-b border-[#EAD9E8]">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#F3E8D9] text-[#B77DAE]">
              <Sparkles size={19} />
            </div>
            <div>
              <p className="font-serif font-bold text-[#29232B]">Jossbell</p>
              <p className="text-[10px] uppercase tracking-widest text-[#B77DAE]">Panel admin</p>
            </div>
          </div>
        </div>

        <nav className="flex-1 p-4 space-y-1">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-[#FDF2F0] text-[#B77DAE] border border-[#EAD9E8]'
                    : 'text-[#6b5f58] hover:bg-[#FDF2F0] hover:text-[#B77DAE]'
                }`
              }
            >
              <item.icon size={18} />
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="p-4 border-t border-[#EAD9E8]">
          <div className="flex items-center gap-3 px-4 py-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#EAD9E8]/30 text-[#B77DAE] font-bold text-xs">
              {user?.email?.charAt(0) || 'J'}
            </div>
            <div className="min-w-0">
              <p className="text-sm font-medium text-[#29232B] truncate">
                {profile?.fullName || user?.email}
              </p>
              <p className="text-xs text-[#6b5f58]">Administradora</p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="flex items-center gap-3 w-full px-4 py-3 rounded-xl text-sm text-[#6b5f58] hover:bg-[#FDF2F0] hover:text-[#B77DAE] transition-colors"
          >
            <LogOut size={18} />
            Cerrar sesión
          </button>
        </div>
      </aside>

      {/* Contenido */}
      <div className="flex-1 lg:ml-64">
        {/* Header móvil / superior */}
        <header className="sticky top-0 z-30 flex items-center justify-between px-6 py-4 bg-[#FFF9FC]/90 backdrop-blur border-b border-[#EAD9E8]">
          <div className="flex items-center gap-2 lg:hidden">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#F3E8D9] text-[#B77DAE]">
              <Sparkles size={16} />
            </div>
            <span className="font-serif font-bold text-[#29232B]">Jossbell</span>
          </div>
          <div className="hidden lg:block">
            <p className="text-sm text-[#6b5f58]">Panel de administración</p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleHome}
              className="px-4 py-2 rounded-lg border border-[#EAD9E8] bg-white text-sm text-[#6b5f58] hover:bg-[#FDF2F0] transition-colors"
            >
              Ir al inicio
            </button>
          </div>
        </header>

        {/* Navegación móvil */}
        <nav className="lg:hidden flex overflow-x-auto gap-2 px-4 py-3 border-b border-[#EAD9E8] bg-white">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `flex items-center gap-2 px-4 py-2 rounded-lg text-sm whitespace-nowrap transition-colors ${
                  isActive
                    ? 'bg-[#FDF2F0] text-[#B77DAE]'
                    : 'text-[#6b5f58] hover:bg-[#FDF2F0]'
                }`
              }
            >
              <item.icon size={16} />
              {item.label}
            </NavLink>
          ))}
        </nav>

        <main>{children}</main>
      </div>
    </div>
  );
}

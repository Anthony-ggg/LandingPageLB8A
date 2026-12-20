import { useAuth } from '@/contexts/AuthContext';
import { AdminCalendar } from '@/components/booking/AdminCalendar';

export function AdminCalendarPage() {
  const { user, profile } = useAuth();

  return (
    <div className="p-6 md:p-10">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-serif font-bold text-[#29232B]">
            Calendario
          </h1>
          <p className="text-[#6b5f58]">
            Gestiona tu disponibilidad, bloques y reservas.
          </p>
        </div>
      </div>
      <AdminCalendar
        adminId={user?.uid || ''}
        adminName={profile?.fullName || ''}
      />
    </div>
  );
}

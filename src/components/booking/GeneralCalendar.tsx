import { useState, useEffect } from 'react';
import { bookingService } from '@/services/calendarService';
import { Button } from '@/components/ui/Button';
import { CalendarDays, User, Clock, Trash2, RefreshCw, CheckCircle2 } from 'lucide-react';

interface GeneralCalendarProps {
  onCancel?: (id: string) => void;
}

export function GeneralCalendar({ onCancel }: GeneralCalendarProps) {
  const [bookings, setBookings] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [cancelId, setCancelId] = useState<string | null>(null);
  const [cancelNote, setCancelNote] = useState('');
  const [completingId, setCompletingId] = useState<string | null>(null);

  useEffect(() => { load(); }, []);

  async function load() {
    setLoading(true);
    setError('');
    try {
      const data = await bookingService.listAll();
      setBookings(data);
    } catch (e: any) {
      setError(e.message || 'Error al cargar reservas');
    } finally {
      setLoading(false);
    }
  }

  async function handleCancel() {
    if (!cancelId) return;
    try {
      await bookingService.cancel(cancelId, cancelNote.trim() || 'Cancelada por administrador');
      setCancelId(null);
      setCancelNote('');
      await load();
      onCancel?.(cancelId);
    } catch (e: any) {
      alert(e.message || 'Error al cancelar');
    }
  }

  async function handleComplete(id: string) {
    if (!window.confirm('¿Confirmas que diste esta clase? Se descontará 1 sesión del plan del estudiante.')) return;
    setCompletingId(id);
    try {
      await bookingService.complete(id);
      await load();
    } catch (e: any) {
      alert(e.message || 'Error al completar la clase');
    } finally {
      setCompletingId(null);
    }
  }

  const grouped = bookings.reduce((acc: any, b) => {
    const d = b.startTime?.toDate?.() ? new Date(b.startTime.toDate()) : null;
    const key = d ? d.toISOString().split('T')[0] : 'sin-fecha';
    (acc[key] = acc[key] || []).push({ ...b, dateObj: d });
    return acc;
  }, {});
  const dates = Object.keys(grouped).sort();

  return (
    <div className="p-6 md:p-10">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-serif font-bold text-[#29232B]">
            Calendario general
          </h1>
          <p className="text-[#6b5f58]">
            Todas las reservas agendadas y quién las realizó.
          </p>
        </div>
        <Button variant="outline" onClick={load}>
          <RefreshCw size={16} className="mr-2" /> Actualizar
        </Button>
      </div>

      {error && (
        <div className="mb-6 p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm">
          {error}
        </div>
      )}

      {loading ? (
        <div className="rounded-xl border border-[#EAD9E8] bg-white p-12 text-center text-[#6b5f58]">
          Cargando reservas...
        </div>
      ) : dates.length === 0 ? (
        <div className="rounded-xl border border-[#EAD9E8] bg-white p-12 text-center">
          <CalendarDays size={32} className="mx-auto mb-3 text-[#B77DAE]" />
          <p className="text-[#6b5f58]">No hay reservas agendadas todavía.</p>
        </div>
      ) : (
        <div className="space-y-6">
          {dates.map((date) => (
            <div key={date} className="rounded-xl border border-[#EAD9E8] bg-white p-6 shadow-sm">
              <h3 className="font-bold text-[#29232B] mb-4 capitalize">
                {date === 'sin-fecha' ? 'Sin fecha' : new Date(date + 'T12:00:00').toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
              </h3>
              <div className="space-y-2">
                {grouped[date].map((b: any) => (
                  <div key={b.id} className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-lg bg-[#FDF2F0] border border-[#EAD9E8]">
                    <div className="flex items-start gap-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#EAD9E8]/40 text-[#865477]">
                        <User size={18} />
                      </div>
                      <div>
                        <p className="font-medium text-[#29232B]">
                          {b.studentName || 'Estudiante'}
                        </p>
                        <p className="text-xs text-[#6b5f58]">{b.email || b.studentId}</p>
                        <div className="flex flex-wrap items-center gap-3 mt-1 text-xs text-[#865477]">
                          <span className="flex items-center gap-1">
                            <Clock size={12} />
                            {b.dateObj?.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' })}
                            {b.endTime?.toDate && ` - ${new Date(b.endTime.toDate()).toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' })}`}
                          </span>
                          <span>Plan: {b.planName || 'Sin plan asignado'}</span>
                          <span className={`px-2 py-0.5 rounded-full ${
                            b.status === 'confirmed' ? 'bg-[#B77DAE] text-white'
                            : b.status === 'completed' ? 'bg-[#5C8A70] text-white'
                            : 'bg-slate-200 text-slate-700'
                          }`}>
                            {b.status}
                          </span>
                        </div>
                        {b.note && (
                          <div className="mt-2 p-2 rounded-lg bg-white/70 border border-[#EAD9E8]">
                            <p className="text-xs font-medium text-[#865477] mb-0.5">Nota del estudiante:</p>
                            <p className="text-xs text-[#6b5f58] italic">"{b.note}"</p>
                          </div>
                        )}
                      </div>
                    </div>
                    <div className="flex gap-2">
                      {b.status === 'confirmed' && (
                        <button
                          type="button"
                          onClick={() => handleComplete(b.id)}
                          disabled={completingId === b.id}
                          className="flex items-center gap-2 px-3 py-2 rounded-lg bg-[#5C8A70] text-white text-xs font-medium hover:bg-[#4E8A68] transition-colors disabled:opacity-50"
                        >
                          <CheckCircle2 size={14} />
                          {completingId === b.id ? 'Procesando...' : 'Marcar como dada'}
                        </button>
                      )}
                      {b.status === 'confirmed' && (
                        <button onClick={() => { setCancelId(b.id); setCancelNote(''); }} className="p-2 text-[#865477] hover:bg-white rounded-lg" aria-label="Cancelar reserva">
                          <Trash2 size={16} />
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal para cancelar con nota */}
      {cancelId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#29232B]/60 backdrop-blur-sm p-4" onClick={() => setCancelId(null)}>
          <div className="bg-[#FFF9FC] rounded-2xl shadow-2xl w-full max-w-md p-6" onClick={(e) => e.stopPropagation()}>
            <h2 className="text-xl font-bold text-[#29232B] mb-2">Cancelar reserva</h2>
            <p className="text-sm text-[#6b5f58] mb-4">
              Puedes dejar una nota explicando el motivo. El estudiante podrá verla en sus sesiones.
            </p>
            <label htmlFor="cancel-note" className="block text-sm font-medium text-[#29232B] mb-1.5">
              Motivo / nota (opcional)
            </label>
            <textarea
              id="cancel-note"
              value={cancelNote}
              onChange={(e) => setCancelNote(e.target.value)}
              rows={3}
              placeholder="Ej: Reprogramamos por motivos personales..."
              className="w-full rounded-md border border-[#EAD9E8] bg-white px-3 py-2 text-sm text-[#29232B] focus:outline-none focus:ring-2 focus:ring-[#B77DAE] focus:border-transparent"
            />
            <div className="flex gap-3 mt-6">
              <Button variant="outline" onClick={() => setCancelId(null)}>
                No cancelar
              </Button>
              <Button variant="brand" onClick={handleCancel}>
                Confirmar cancelación
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

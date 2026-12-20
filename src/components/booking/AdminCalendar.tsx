import { useState, useEffect } from 'react';
import { availabilityService, blocksService, bookingService } from '@/services/calendarService';
import { Button } from '@/components/ui/Button';
import { Plus, Clock, Trash2, X } from 'lucide-react';
import type { Availability, CalendarBlock } from '@/types/auth';

interface CalendarProps {
  adminId: string;
  adminName: string;
}

export function AdminCalendar({ adminId, adminName }: CalendarProps) {
  const [events, setEvents] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [openModal, setOpenModal] = useState(false);
  const [modalType, setModalType] = useState<'availability' | 'block'>('availability');
  const [form, setForm] = useState({
    date: '',
    startTime: '09:00',
    endTime: '10:00',
    duration: 60,
    recurrence: 'none' as 'none' | 'weekly' | 'biweekly' | 'monthly',
    reason: '',
  });

  useEffect(() => { loadData(); }, []);

  async function loadData() {
    setLoading(true);
    try {
      const [avail, blocks, bookings] = await Promise.all([
        availabilityService.list(),
        blocksService.list(),
        bookingService.listAll(),
      ]);
      const items: any[] = [];
      avail.forEach((a: Availability) => items.push({
        id: a.id, type: 'availability', date: a.date,
        start: a.startTime, end: a.endTime, label: 'Disponible',
      }));
      blocks.forEach((b: CalendarBlock) => items.push({
        id: b.id, type: 'block', date: b.date,
        start: b.startTime, end: b.endTime, label: b.reason || 'Bloqueado',
      }));
      bookings.forEach((b: any) => {
        const d = b.startTime?.toDate?.() ? new Date(b.startTime.toDate()) : null;
        if (d) items.push({
          id: b.id, type: 'booking', date: d.toISOString().split('T')[0],
          start: d.toTimeString().slice(0, 5), end: '', label: `Reserva: ${b.studentName}`,
        });
      });
      items.sort((a, b) => (a.date + a.start).localeCompare(b.date + b.start));
      setEvents(items);
    } catch (err) {
      console.error('Error cargando calendario:', err);
    } finally {
      setLoading(false);
    }
  }

  async function handleSave() {
    try {
      if (modalType === 'availability') {
        await availabilityService.create(form);
      } else {
        await blocksService.create({
          date: form.date, startTime: form.startTime, endTime: form.endTime,
          reason: form.reason, adminId, adminName,
        });
      }
      setOpenModal(false);
      await loadData();
    } catch (err) {
      console.error('Error guardando:', err);
      alert('Error al guardar. Revisa las reglas de Firestore.');
    }
  }

  async function handleDelete(item: any) {
    if (!window.confirm(`¿Eliminar "${item.label}"?`)) return;
    try {
      if (item.type === 'availability') await availabilityService.delete(item.id);
      else if (item.type === 'block') await blocksService.delete(item.id);
      await loadData();
    } catch (err) {
      console.error('Error eliminando:', err);
    }
  }

  const grouped = events.reduce((acc: any, e) => {
    (acc[e.date] = acc[e.date] || []).push(e);
    return acc;
  }, {});
  const dates = Object.keys(grouped).sort();

  return (
    <div className="p-6 md:p-10">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-serif font-bold text-[#29232B]">Calendario</h1>
          <p className="text-[#6b5f58]">Gestiona tu disponibilidad, bloques y reservas.</p>
        </div>
        <div className="flex gap-2">
          <Button variant="brand" onClick={() => { setModalType('availability'); setOpenModal(true); }}>
            <Plus size={16} className="mr-2" /> Crear disponibilidad
          </Button>
          <Button variant="outline" onClick={() => { setModalType('block'); setOpenModal(true); }}>
            <Clock size={16} className="mr-2" /> Bloquear tiempo
          </Button>
        </div>
      </div>

      {loading ? (
        <div className="rounded-xl border border-[#EAD9E8] bg-white p-12 text-center text-[#6b5f58]">Cargando...</div>
      ) : dates.length === 0 ? (
        <div className="rounded-xl border border-[#EAD9E8] bg-white p-12 text-center">
          <p className="text-[#6b5f58] mb-4">No hay horarios configurados aún.</p>
          <Button variant="brand" onClick={() => { setModalType('availability'); setOpenModal(true); }}>
            Crear el primer horario
          </Button>
        </div>
      ) : (
        <div className="space-y-6">
          {dates.map((date) => (
            <div key={date} className="rounded-xl border border-[#EAD9E8] bg-white p-6 shadow-sm">
              <h3 className="font-bold text-[#29232B] mb-4 capitalize">
                {new Date(date + 'T12:00:00').toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long' })}
              </h3>
              <div className="space-y-2">
                {grouped[date].map((e: any) => (
                  <div key={e.id} className="flex items-center justify-between p-3 rounded-lg bg-[#FDF2F0] border border-[#EAD9E8]">
                    <div className="flex items-center gap-3">
                      <span className={`w-3 h-3 rounded-full ${e.type === 'availability' ? 'bg-[#B77DAE]' : e.type === 'block' ? 'bg-[#865477]' : 'bg-[#5C8A70]'}`} />
                      <div>
                        <p className="font-medium text-[#29232B]">{e.start} {e.end && `- ${e.end}`} — {e.label}</p>
                        <p className="text-xs text-[#6b5f58] capitalize">{e.type}</p>
                      </div>
                    </div>
                    {e.type !== 'booking' && (
                      <button onClick={() => handleDelete(e)} className="p-2 text-[#865477] hover:bg-white rounded-lg" aria-label="Eliminar">
                        <Trash2 size={16} />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {openModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#29232B]/60 backdrop-blur-sm p-4" onClick={() => setOpenModal(false)}>
          <div className="bg-[#FFF9FC] rounded-2xl shadow-2xl w-full max-w-md p-6" onClick={(e) => e.stopPropagation()}>
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-bold text-[#29232B]">
                {modalType === 'availability' ? 'Crear disponibilidad' : 'Bloquear tiempo'}
              </h2>
              <button onClick={() => setOpenModal(false)} className="p-2 hover:bg-white rounded-lg"><X size={20} /></button>
            </div>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-[#29232B] mb-1">Fecha</label>
                <input type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })}
                  className="w-full rounded-md border border-[#EAD9E8] bg-white px-3 py-2 text-sm text-[#29232B] focus:ring-2 focus:ring-[#B77DAE] focus:border-transparent" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-[#29232B] mb-1">Hora inicio</label>
                  <input type="time" value={form.startTime} onChange={(e) => setForm({ ...form, startTime: e.target.value })}
                    className="w-full rounded-md border border-[#EAD9E8] bg-white px-3 py-2 text-sm text-[#29232B] focus:ring-2 focus:ring-[#B77DAE] focus:border-transparent" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-[#29232B] mb-1">Hora fin</label>
                  <input type="time" value={form.endTime} onChange={(e) => setForm({ ...form, endTime: e.target.value })}
                    className="w-full rounded-md border border-[#EAD9E8] bg-white px-3 py-2 text-sm text-[#29232B] focus:ring-2 focus:ring-[#B77DAE] focus:border-transparent" />
                </div>
              </div>
              {modalType === 'availability' ? (
                <>
                  <div>
                    <label className="block text-sm font-medium text-[#29232B] mb-1">Duración (min)</label>
                    <select value={form.duration} onChange={(e) => setForm({ ...form, duration: Number(e.target.value) })}
                      className="w-full rounded-md border border-[#EAD9E8] bg-white px-3 py-2 text-sm text-[#29232B] focus:ring-2 focus:ring-[#B77DAE] focus:border-transparent">
                      <option value="30">30 min</option>
                      <option value="45">45 min</option>
                      <option value="60">60 min</option>
                      <option value="90">90 min</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-[#29232B] mb-1">Recurrencia</label>
                    <select value={form.recurrence} onChange={(e) => setForm({ ...form, recurrence: e.target.value as any })}
                      className="w-full rounded-md border border-[#EAD9E8] bg-white px-3 py-2 text-sm text-[#29232B] focus:ring-2 focus:ring-[#B77DAE] focus:border-transparent">
                      <option value="none">Ninguna</option>
                      <option value="weekly">Semanal</option>
                      <option value="biweekly">Quincenal</option>
                      <option value="monthly">Mensual</option>
                    </select>
                  </div>
                </>
              ) : (
                <div>
                  <label className="block text-sm font-medium text-[#29232B] mb-1">Razón</label>
                  <input type="text" value={form.reason} onChange={(e) => setForm({ ...form, reason: e.target.value })}
                    placeholder="Ej: Vacaciones..."
                    className="w-full rounded-md border border-[#EAD9E8] bg-white px-3 py-2 text-sm text-[#29232B] focus:ring-2 focus:ring-[#B77DAE] focus:border-transparent" />
                </div>
              )}
            </div>
            <div className="flex gap-3 mt-6">
              <Button variant="outline" onClick={() => setOpenModal(false)}>Cancelar</Button>
              <Button variant="brand" onClick={handleSave}>Guardar</Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

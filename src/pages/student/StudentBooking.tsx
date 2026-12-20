import { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { bookingService, availabilityService, blocksService } from '@/services/calendarService';
import { Button } from '@/components/ui/Button';
import { useTranslation } from 'react-i18next';
import { Calendar as CalendarIcon, Clock, X } from 'lucide-react';
import { Timestamp } from 'firebase/firestore';

interface BookingSlot {
  date: string;
  startTime: string;
  endTime: string;
  available: boolean;
}

export function StudentBooking({ profile }: any) {
  const { t } = useTranslation();
  const { user } = useAuth();
  const [selectedDate, setSelectedDate] = useState<string>('');
  const [slots, setSlots] = useState<BookingSlot[]>([]);
  const [selectedSlot, setSelectedSlot] = useState<BookingSlot | null>(null);
  const [loading, setLoading] = useState(false);
  const [booking, setBooking] = useState<any>(null);
  const [note, setNote] = useState('');

  useEffect(() => {
    if (!user) return;
    const today = new Date().toISOString().split('T')[0];
    setSelectedDate(today);
    loadSlots(today);
  }, [user]);

  async function loadSlots(date: string) {
    setLoading(true);
    try {
      const [avail, blocks] = await Promise.all([
        availabilityService.list(date),
        blocksService.list(date),
      ]);
      const startHour = 9;
      const endHour = 18;
      const generated: BookingSlot[] = [];
      for (let h = startHour; h < endHour; h++) {
        const start = String(h).padStart(2, '0') + ':00';
        const end = String(h + 1).padStart(2, '0') + ':00';
        const isBlocked = blocks.some(
          (b) => b.startTime <= start && b.endTime > start
        );
        const isAvailable = avail.some(
          (a) => a.startTime <= start && a.endTime >= end && !isBlocked
        );
        generated.push({ date, startTime: start, endTime: end, available: isAvailable && !isBlocked });
      }
      setSlots(generated);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  async function handleBook(slot: BookingSlot) {
    if (!user) return;
    setLoading(true);
    try {
      const startTs = Timestamp.fromDate(new Date(`${slot.date}T${slot.startTime}:00`));
      const endTs = Timestamp.fromDate(new Date(`${slot.date}T${slot.endTime}:00`));
      await bookingService.create({
        studentId: user.uid,
        studentName: profile?.fullName || '',
        startTime: startTs,
        endTime: endTs,
        timezone: 'America/Guayaquil',
        duration: 60,
        planId: null,
        note: note.trim(),
        planName: profile?.planName || null,
      });
      setBooking({ ...slot, note: note.trim() });
      setSelectedSlot(null);
      setNote('');
      await loadSlots(selectedDate);
    } catch (err: any) {
      alert(err.message || 'Error al reservar');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="p-6 md:p-10">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-serif font-bold text-[#29232B]">
            Reservar clase
          </h1>
          <p className="text-[#6b5f58]">
            Elige el día y horario que mejor te convenga.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-1">
          <div className="rounded-xl border border-[#EAD9E8] bg-white p-6 shadow-sm">
            <h3 className="text-lg font-bold text-[#29232B] mb-4">
              Seleccionar día
            </h3>
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => {
                setSelectedDate(e.target.value);
                loadSlots(e.target.value);
              }}
              min={new Date().toISOString().split('T')[0]}
              className="w-full rounded-md border border-[#EAD9E8] bg-white px-3 py-2 text-sm text-[#29232B] focus:ring-2 focus:ring-[#B77DAE] focus:border-transparent"
            />
          </div>
        </div>

        <div className="lg:col-span-2">
          <div className="rounded-xl border border-[#EAD9E8] bg-white p-6 shadow-sm">
            <h3 className="text-lg font-bold text-[#29232B] mb-4">
              Horarios disponibles
            </h3>
            {loading ? (
              <div className="text-center py-10 text-[#6b5f58]">Cargando...</div>
            ) : slots.length === 0 ? (
              <div className="text-center py-10 text-[#6b5f58]">
                No hay horarios disponibles para esta fecha.
              </div>
            ) : (
              <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-3">
                {slots.map((slot) => (
                  <button
                    key={`${slot.date}-${slot.startTime}`}
                    type="button"
                    disabled={!slot.available || !!booking}
                    onClick={() => (slot.available ? setSelectedSlot(slot) : null)}
                    className={`flex flex-col items-center justify-center gap-1 px-4 py-3 rounded-xl border transition-colors ${
                      slot.available
                        ? selectedSlot?.startTime === slot.startTime
                          ? 'border-[#B77DAE] bg-[#F3E8D9] text-[#865477]'
                          : 'border-[#EAD9E8] bg-white text-[#29232B] hover:border-[#B77DAE] hover:bg-[#FDF2F0]'
                        : 'border-[#EAD9E8]/30 bg-[#FDF2F0]/30 text-[#B77DAE]/30 cursor-not-allowed'
                    }`}
                  >
                    <Clock size={14} className="mb-1" />
                    <span className="text-sm font-medium">{slot.startTime}</span>
                    <span className="text-xs">{slot.endTime}</span>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="lg:col-span-1">
          <div className="rounded-xl border border-[#EAD9E8] bg-white p-6 shadow-sm">
            <h3 className="text-lg font-bold text-[#29232B] mb-4">
              Detalles de la clase
            </h3>
            {selectedSlot ? (
              <div className="space-y-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#F3E8D9] text-[#B77DAE]">
                    <CalendarIcon size={18} />
                  </div>
                  <div>
                    <p className="font-medium text-[#29232B]">{selectedSlot.date}</p>
                    <p className="text-xs text-[#6b5f58]">
                      {selectedSlot.startTime} - {selectedSlot.endTime}
                    </p>
                  </div>
                </div>
                <div className="bg-[#F3E8D9] rounded-lg p-3">
                  <p className="text-xs font-medium text-[#865477] uppercase tracking-wider mb-1">
                    1 sesión se descontará de tu plan
                  </p>
                  <p className="text-sm text-[#865477]">
                    Zona horaria: América/Guayaquil
                  </p>
                </div>
                <div>
                  <label htmlFor="booking-note" className="block text-sm font-medium text-[#29232B] mb-1.5">
                    Nota para Jossbell (opcional)
                  </label>
                  <textarea
                    id="booking-note"
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    rows={3}
                    placeholder="Cuéntale a Jossbell qué quieres trabajar en esta clase..."
                    className="w-full rounded-md border border-[#EAD9E8] bg-white px-3 py-2 text-sm text-[#29232B] focus:outline-none focus:ring-2 focus:ring-[#B77DAE] focus:border-transparent"
                  />
                </div>
                <div className="flex gap-3 mt-6">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setSelectedSlot(null)}
                    className="w-full"
                  >
                    Cambiar horario
                  </Button>
                  <Button
                    type="button"
                    variant="brand"
                    onClick={() => handleBook(selectedSlot)}
                    disabled={loading || !!booking}
                    className="w-full"
                  >
                    {loading ? 'Reservando...' : 'Confirmar reserva'}
                  </Button>
                </div>
              </div>
            ) : (
              <div className="text-center py-10 text-[#6b5f58]">
                Selecciona un horario disponible para continuar.
              </div>
            )}
            {booking && (
              <div className="mt-6 rounded-xl bg-[#F3E8D9] border border-[#EAD9E8] p-4 text-center">
                <h3 className="font-bold text-[#865477] mb-2">
                  ¡Reserva confirmada!
                </h3>
                <p className="text-sm text-[#865477]">
                  Tu clase queda agendada para el {booking.date} a las {booking.startTime}.
                </p>
                <Button type="button" variant="outline" onClick={() => setBooking(null)} className="w-full mt-3">
                  Reservar otra
                </Button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

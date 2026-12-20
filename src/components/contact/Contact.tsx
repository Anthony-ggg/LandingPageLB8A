import { useState } from 'react';
import { Mail, Smartphone, Send } from 'lucide-react';
import { SectionContainer, SectionHeader } from '@/components/layout/SectionContainer';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { CONTACT_INFO } from '@/data/contact';

export function Contact() {
  const [form, setForm] = useState({ name: '', email: '', message: '' });
  const [errors, setErrors] = useState<{ name?: string; email?: string; message?: string }>({});
  const [status, setStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle');

  const validate = () => {
    const next: { name?: string; email?: string; message?: string } = {};
    if (!form.name.trim()) next.name = 'El nombre es obligatorio.';
    if (!form.email.trim()) next.email = 'El correo es obligatorio.';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) next.email = 'El formato del correo no es válido.';
    if (!form.message.trim()) next.message = 'El mensaje es obligatorio.';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    setStatus('submitting');
    try {
      const response = await fetch(`https://formsubmit.co/ajax/${CONTACT_INFO.email}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({
          name: form.name,
          email: form.email,
          _replyto: form.email,
          _subject: `Nuevo mensaje de ${form.name}`,
          message: form.message,
        }),
      });
      if (!response.ok) throw new Error('Error al enviar el mensaje');
      setStatus('success');
      setForm({ name: '', email: '', message: '' });
    } catch {
      setStatus('error');
    }
  };

  return (
    <section id="contacto" className="bg-[#FFF9FC]">
      <SectionContainer>
        <SectionHeader
          title="Contacto"
          description="¿Tienes dudas? Déjame tu mensaje y te responderé lo antes posible."
        />

        <div className="grid md:grid-cols-3 gap-12">
          <div className="md:col-span-1 space-y-6">
            <div className="space-y-4">
              <ContactItem icon={<Mail size={18} />}>
                <span className="font-medium text-charcoal">Correo electrónico</span>
                <span className="text-sm text-text-muted block mt-1">{CONTACT_INFO.email}</span>
              </ContactItem>
              <ContactItem icon={<Smartphone size={18} />}>
                <span className="font-medium text-charcoal">WhatsApp</span>
                <a href={CONTACT_INFO.whatsapp} className="text-sm text-mauve hover:text-plum hover:underline transition-colors">
                  Escribir por WhatsApp
                </a>
              </ContactItem>
            </div>
          </div>

          <div className="md:col-span-2">
            {status === 'success' ? (
              <ConfirmationContact />
            ) : (
              <form onSubmit={handleSubmit} className="reveal reveal-delay-1 rounded-xl border border-lavender/60 bg-white p-8 md:p-10 shadow-sm space-y-5">
                <div className="grid md:grid-cols-2 gap-5">
                  <Input
                    label="Nombre"
                    id="name"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    error={errors.name}
                    required
                  />
                  <Input
                    label="Correo electrónico"
                    id="email"
                    type="email"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    error={errors.email}
                    required
                  />
                </div>
                <div className="w-full">
                  <label htmlFor="message" className="block text-sm font-medium text-charcoal mb-1.5">
                    Mensaje
                  </label>
                  <textarea
                    id="message"
                    className="flex h-24 w-full rounded-md border border-lavender/60 bg-white px-3 py-2 text-sm text-charcoal focus:outline-none focus:ring-2 focus:ring-mauve focus:border-transparent"
                    value={form.message}
                    onChange={(e) => setForm({ ...form, message: e.target.value })}
                    rows={4}
                    placeholder="Cuéntame en qué puedo ayudarte..."
                    required
                  />
                  {errors.message && <p className="mt-1 text-sm text-mauve">{errors.message}</p>}
                </div>
                {status === 'error' && (
                  <p role="alert" className="text-sm text-mauve">
                    No se pudo enviar el mensaje. Inténtalo de nuevo.
                  </p>
                )}
                <Button type="submit" variant="brand" disabled={status === 'submitting'}>
                  {status === 'submitting' ? 'Enviando...' : (
                    <>
                      <Send size={18} className="mr-2" />
                      Enviar mensaje
                    </>
                  )}
                </Button>
              </form>
            )}
          </div>
        </div>
      </SectionContainer>
    </section>
  );
}

function ContactItem({ icon, children }: { icon: React.ReactNode; children: React.ReactNode }) {
  return (
    <div className="flex items-start gap-3">
      <div className="flex items-center rounded-md bg-lavender/30 text-mauve p-2">
        {icon}
      </div>
      {children}
    </div>
  );
}

function ConfirmationContact() {
  return (
    <div className="rounded-xl border border-lavender/60 bg-white p-8 md:p-10 shadow-sm text-center space-y-4">
      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-lavender/30 text-mauve mx-auto mb-2">
        <Send size={20} />
      </div>
      <h3 className="text-lg font-bold text-charcoal">¡Mensaje enviado!</h3>
      <p className="text-sm text-text-muted">
        Gracias por escribir. Te responderé lo antes posible.
      </p>
    </div>
  );
}

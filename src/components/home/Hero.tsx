import { Globe, Clock, BookOpen, Sparkles, ArrowRight, Mail } from 'lucide-react';
import { Button } from '@/components/ui/Button';

export function Hero() {
  return (
    <section
      id="inicio"
      className="relative overflow-hidden bg-rose-white"
    >
      {/* Decorative organic shapes in pink tones */}
      <div className="absolute -top-40 -left-40 w-[700px] h-[700px] rounded-full bg-powder/30 blur-[120px]" />
      <div className="absolute top-60 right-0 w-[600px] h-[600px] rounded-full bg-lavender/40 blur-[100px]" />
      <div className="absolute -bottom-20 left-20 w-[500px] h-[500px] rounded-full bg-powder/20 blur-[90px]" />

      <div className="container relative mx-auto px-4 md:px-6">
        <div className="grid lg:grid-cols-2 gap-16 lg:gap-10 items-center py-20 md:py-28 lg:min-h-[750px]">

          {/* Left content */}
          <div className="relative z-10 space-y-8 max-w-xl reveal reveal-delay-1">

            <div className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-mauve text-white text-xs font-semibold uppercase tracking-wider shadow-sm">
              <Clock size={14} className="text-[#FFF9FC]" />
              ESPAÑOL PARA EL MUNDO REAL
            </div>

            <div>
              <span className="block text-3xl md:text-4xl font-bold text-mauve tracking-tight mb-2">
                ¡Hola! Soy Jossbell
              </span>

              <h1 className="text-5xl md:text-6xl lg:text-7xl font-bold text-charcoal tracking-tight leading-[1.05]">
                Bienvenidos a mi espacio de aprendizaje
              </h1>

              <p className="text-lg md:text-xl text-text-muted leading-relaxed max-w-lg mt-6">
                Te acompaño paso a paso para que hables sin miedo,
                entiendas el idioma en situaciones reales y avances
                a tu propio ritmo, desde cualquier parte del mundo.
              </p>

              {/* Buttons */}
              <div className="flex flex-col sm:flex-row gap-5 pt-4">
                <Button
                  type="button"
                  variant="brand"
                  size="lg"
                  className="float"
                  onClick={() => {
                    document.getElementById('tutorias')
                      ?.scrollIntoView({ behavior: 'smooth' });
                  }}
                >
                  Reserva tu clase <ArrowRight size={18} className="ml-2" />
                </Button>

                <Button
                  type="button"
                  variant="outline"
                  size="lg"
                  className="float"
                  onClick={() => {
                    document.getElementById('contacto')
                      ?.scrollIntoView({ behavior: 'smooth' });
                  }}
                >
                  <Mail size={18} className="mr-2" />
                  Contáctame
                </Button>
              </div>

              <div className="flex items-center gap-3 pt-6 text-sm text-text-muted">
                <span className="w-2 h-2 rounded-full bg-mauve animate-pulse" />
                <span>Disponible para nuevas estudiantes</span>
              </div>
            </div>

            {/* Benefits */}
            <div className="grid grid-cols-2 gap-4 mt-8 pt-6 border-t border-lavender/50">
              <div className="flex items-center gap-3 p-4 rounded-xl bg-white/60 border border-lavender/60 shadow-sm reveal-delay-1">
                <Globe size={16} className="text-mauve" />
                <div>
                  <p className="text-xs font-bold text-charcoal uppercase tracking-wider">Desde cualquier país</p>
                  <p className="text-xs text-text-muted">Clases online adaptadas a tu zona horaria</p>
                </div>
              </div>
              <div className="flex items-center gap-3 p-4 rounded-xl bg-white/60 border border-lavender/60 shadow-sm reveal-delay-2">
                <BookOpen size={16} className="text-mauve" />
                <div>
                  <p className="text-xs font-bold text-charcoal uppercase tracking-wider">A tu ritmo</p>
                  <p className="text-xs text-text-muted">Sesiones personalizadas a tu nivel</p>
                </div>
              </div>
            </div>
          </div>

          {/* Right image composition */}
          <div className="relative flex justify-center items-center reveal reveal-delay-3">
            <div className="absolute -inset-2 rounded-full bg-mauve/30 blur-2xl" />

            <div className="relative z-10 w-[340px] h-[440px] md:w-[450px] md:h-[560px] rounded-2xl overflow-hidden shadow-2xl border-4 border-[#FFF9FC] float">
              <img
                src="/Fotos/JossebelImagen.jpg"
                alt="Jossbell, profesora de español"
                className="w-full h-full object-cover object-center"
              />
            </div>

            {/* Spanish badge */}
            <div className="absolute z-20 top-4 right-0 md:right-4 bg-white shadow-xl rounded-2xl p-3 md:p-4 flex items-center gap-3 -rotate-3">
              <span className="text-3xl">🇪🇸</span>
              <div>
                <p className="text-xs text-text-muted">Aprende</p>
                <p className="font-bold text-charcoal text-sm">Español</p>
              </div>
            </div>

            {/* Online badge */}
            <div className="absolute z-20 bottom-4 left-0 md:left-0 bg-white shadow-xl rounded-2xl px-4 py-3 flex items-center gap-3 -rotate-3">
              <div className="w-10 h-10 rounded-full bg-mauve flex items-center justify-center">
                <Globe size={18} className="text-white" />
              </div>
              <div>
                <p className="font-bold text-charcoal text-sm">Tutorías Online</p>
                <p className="text-xs text-text-muted">Aprende desde donde estés</p>
              </div>
            </div>

            {/* Floating decoration */}
            <div className="absolute top-1/4 -left-4 z-20 bg-white p-4 rounded-xl shadow-lg rotate-[-6deg] border border-lavender/50">
              <Sparkles size={24} className="text-mauve" />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

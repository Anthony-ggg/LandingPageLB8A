
import { Heart, Sparkles, BookOpen, GraduationCap } from 'lucide-react';
import { SectionContainer, SectionHeader } from '@/components/layout/SectionContainer';
import { Button } from '@/components/ui/Button';

export function About() {
  return (
    <section
      id="sobre-mi"
      className="relative overflow-hidden bg-[#FFF9FC] py-16 md:py-24"
    >
      {/* Decoración de fondo */}
      <div className="absolute top-0 right-0 w-[450px] h-[450px] rounded-full bg-[#EAD9E8]/30 blur-[110px] pointer-events-none" />

      <div className="absolute bottom-0 left-0 w-[400px] h-[400px] rounded-full bg-[#D8B6D2]/20 blur-[100px] pointer-events-none" />

      <SectionContainer>
        <div className="relative z-10">

          {/* Encabezado */}
          <SectionHeader
            title="Sobre Jossbell"
            description="Conoce mi forma de enseñar y lo que hace especial cada experiencia de aprendizaje."
          />

          {/* Contenido principal */}
          <div className="grid lg:grid-cols-2 gap-14 lg:gap-20 items-center py-10">

            {/* ================================= */}
            {/* COLUMNA IZQUIERDA: FOTOGRAFÍA */}
            {/* ================================= */}

            <div className="relative order-2 lg:order-1 reveal reveal-delay-1">

              <div className="relative max-w-[390px] mx-auto">

                {/* Luz decorativa posterior */}
                <div className="absolute -top-8 -left-8 w-40 h-40 rounded-full bg-[#EAD9E8]/70 blur-3xl" />

                <div className="absolute -bottom-8 -right-8 w-44 h-44 rounded-full bg-[#D8B6D2]/40 blur-3xl" />

                {/* Marco exterior */}
                <div className="relative rounded-t-[190px] rounded-b-[32px] bg-gradient-to-br from-[#EAD9E8] via-[#D8B6D2] to-[#B77DAE] p-[7px] shadow-[0_20px_55px_rgba(134,84,119,0.13)]">

                  {/* Fotografía */}
                  <div className="overflow-hidden rounded-t-[184px] rounded-b-[26px] bg-[#EAD9E8]">

                    <img
                      src="/Fotos/JossebelSm.jpeg"
                      alt="Jossbell, tutora de español"
                      className="w-full aspect-[4/5] object-cover object-center transition-transform duration-700 hover:scale-[1.025]"
                    />

                  </div>
                </div>

                {/* Elemento decorativo superior */}
                <div className="absolute top-16 -right-5 w-12 h-12 rounded-full bg-[#FFF9FC] border border-[#EAD9E8] shadow-sm flex items-center justify-center">
                  <Sparkles size={19} className="text-[#B77DAE]" />
                </div>

                {/* Etiqueta inferior */}
                <div className="absolute -bottom-5 -right-3 md:-right-8 bg-[#FFF9FC] border border-[#EAD9E8] rounded-2xl px-5 py-3 shadow-[0_8px_25px_rgba(134,84,119,0.10)]">

                  <div className="flex items-center gap-2">
                    <Heart size={16} className="text-[#B77DAE]" />

                    <span className="font-serif italic text-[#865477] text-base">
                      Enseñar con amor
                    </span>
                  </div>

                </div>

                {/* Detalle decorativo lateral */}
                <div className="absolute -bottom-10 left-8 flex gap-2 items-center opacity-60">
                  <span className="w-8 h-[1px] bg-[#B77DAE]" />
                  <span className="text-xs tracking-[0.2em] text-[#865477] uppercase">
                    Jossbell
                  </span>
                </div>

              </div>
            </div>


            {/* ================================= */}
            {/* COLUMNA DERECHA: CONTENIDO */}
            {/* ================================= */}

            <div className="order-1 lg:order-2 space-y-7 reveal reveal-delay-2">

              {/* Etiqueta superior */}
              <div className="inline-flex items-center gap-3 text-xs font-bold uppercase tracking-[0.2em] text-[#B77DAE]">

                <span className="w-9 h-[1px] bg-[#B77DAE]" />

                CONOCE UN POQUITO MÁS DE MÍ

              </div>

              {/* Título principal */}
              <div className="space-y-2">

                <h2 className="text-4xl md:text-5xl font-serif font-bold text-[#29232B] leading-tight">
                  ¡Mucho gusto!
                  <span className="block text-[#865477] italic font-medium">
                    Soy Jossbell
                  </span>
                </h2>

                <div className="w-16 h-[3px] rounded-full bg-[#D8B6D2]" />

              </div>

              {/* Introducción */}
              <p className="text-base md:text-lg text-[#6b5f68] leading-[1.9] max-w-xl">
                Soy Jossbell, tutora basada en España. Acompaño a estudiantes de
                distintos países en su proceso de aprendizaje, ofreciendo
                tutorías online adaptadas a sus necesidades, nivel y objetivos.
                Creo que aprender un idioma va mucho más allá de memorizar
                palabras: es crear un espacio de confianza donde puedas
                desarrollar tus habilidades y avanzar con seguridad.
              </p>


              {/* Bloques informativos */}
              <div className="space-y-6 pt-2">

                {/* Quién soy */}
                <div className="flex items-start gap-4 group">

                  <div className="shrink-0 w-11 h-11 rounded-2xl bg-[#EAD9E8]/60 flex items-center justify-center text-[#865477] transition-all duration-300 group-hover:bg-[#D8B6D2]/50">

                    <Heart size={19} strokeWidth={1.6} />

                  </div>

                  <div className="space-y-1">

                    <h4 className="font-semibold text-[#29232B]">
                      Quién soy
                    </h4>

                    <p className="text-sm text-[#766b73] leading-relaxed">
                      Una apasionada por la enseñanza que comparte
                      conocimientos y acompaña procesos educativos con
                      cercanía y dedicación.
                    </p>

                  </div>
                </div>


                {/* Forma de enseñar */}
                <div className="flex items-start gap-4 group">

                  <div className="shrink-0 w-11 h-11 rounded-2xl bg-[#EAD9E8]/60 flex items-center justify-center text-[#865477] transition-all duration-300 group-hover:bg-[#D8B6D2]/50">

                    <BookOpen size={19} strokeWidth={1.6} />

                  </div>

                  <div className="space-y-1">

                    <h4 className="font-semibold text-[#29232B]">
                      Mi forma de enseñar
                    </h4>

                    <p className="text-sm text-[#766b73] leading-relaxed">
                      Cada estudiante es diferente. Mis clases se adaptan a tu
                      ritmo, nivel y objetivos, con un enfoque práctico y
                      personalizado.
                    </p>

                  </div>
                </div>


                {/* Compromiso */}
                <div className="flex items-start gap-4 group">

                  <div className="shrink-0 w-11 h-11 rounded-2xl bg-[#EAD9E8]/60 flex items-center justify-center text-[#865477] transition-all duration-300 group-hover:bg-[#D8B6D2]/50">

                    <GraduationCap size={20} strokeWidth={1.6} />

                  </div>

                  <div className="space-y-1">

                    <h4 className="font-semibold text-[#29232B]">
                      Mi compromiso
                    </h4>

                    <p className="text-sm text-[#766b73] leading-relaxed">
                      Que descubras todo tu potencial, ganes seguridad y
                      disfrutes cada avance en tu aprendizaje del español.
                    </p>

                  </div>
                </div>

              </div>


              {/* Frase inspiradora */}
              <div className="relative pl-6 pr-5 py-6 border-l-[3px] border-[#D8B6D2] bg-[#EAD9E8]/25 rounded-r-2xl reveal reveal-delay-3">

                

                <p className="text-base md:text-lg text-[#865477] font-serif italic leading-relaxed">
                  «Cada estudiante tiene su propio camino. Mi compromiso es
                  acompañarte para que avances con confianza y a tu ritmo».
                </p>

              </div>


              {/* Botón */}
              <div className="pt-2 reveal reveal-delay-4">

                <Button
                  type="button"
                  variant="brand"
                  size="lg"
                  onClick={() => {
                    document.getElementById('tutorias')
                      ?.scrollIntoView({ behavior: 'smooth' });
                  }}
                >
                  Conoce mis tutorías
                </Button>

              </div>

            </div>

          </div>
        </div>
      </SectionContainer>
    </section>
  );
}

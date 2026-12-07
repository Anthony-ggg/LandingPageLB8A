import type { Service } from '../types/index';

/**
 * Servicios de tutoría demostrativos.
 * El contenido es provisional y fácil de editar; no representa ofertas reales.
 */
export const SERVICES: Service[] = [
  {
    id: 'Preparacion DELE',
    name: 'Preparación DELE',
    description: 'Preparación personalizada para los exámenes oficiales DELE, con práctica de comprensión lectora, auditiva, expresión oral y escrita, adaptada al nivel de cada estudiante.',
    modality: 'Online · Individual',
    icon: 'GraduationCap',
    duration: '90 min',
  },
  {
    id: 'Español uno a uno',
    name: 'Español uno a uno',
    description: 'Un espacio de aprendizaje individual donde podrás practicar español, resolver dudas y mejorar tu fluidez mediante actividades dinámicas y acompañamiento personalizado.',
    modality: 'Online · Individual',
    icon: 'Users',
    duration: '60 min',
  },
  {
    id: 'aprende-espanol',
    name: 'Dinamicas en Grupo',
    description: 'EExperiencias de aprendizaje dinámicas donde los estudiantes descubren y practican el español a través de juegos, conversaciones y actividades grupales que fomentan la fluidez, la participación, la creatividad y la confianza al comunicarse.',
    modality: 'Online · Grupo',
    icon: 'Globe',
    duration: '60 min',
  },
];

export const DEFAULT_SERVICE_ID = SERVICES[0].id;

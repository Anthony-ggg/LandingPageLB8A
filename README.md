# Jossbell — Prototipo navegable de tutorías personalizadas

Landing page y sistema de reservas para tutorías de español, con identidad visual elegante en tonos rosados y malva.

## 🚀 Estado del proyecto

Prototipo frontend con React 19 + Vite + Tailwind CSS 4 + TypeScript, incluyendo:
- Landing page pública con todas sus secciones (Hero, Sobre mí, Tutorías, Horarios, Opiniones, FAQ, Contacto)
- Sistema de autenticación con Firebase Authentication (registro, login, recuperación de contraseña)
- Panel administrativo para Jossbell (aprobación, suspensión, categorías de estudiantes)
- Calendario de disponibilidad propio (FullCalendar v7)
- Sistema de reservas con transacciones atómicas (anti-duplicados)
- Internacionalización español / inglés
- Reglas de seguridad de Firestore

---

## 📋 Tabla de contenidos

1. [Requisitos previos](#requisitos-previos)
2. [Instalación](#instalación)
3. [Configuración de Firebase](#configuración-de-firebase)
4. [Variables de entorno](#variables-de-entorno)
5. [Configurar a Jossbell como administradora](#configurar-a-jossbell-como-administradora)
6. [Reglas de seguridad de Firestore](#reglas-de-seguridad-de-firestore)
7. [Ejecución del proyecto](#ejecución-del-proyecto)
8. [Flujo de usuario](#flujo-de-usuario)
9. [Estructura del proyecto](#estructura-del-proyecto)
10. [Limitaciones del plan gratuito (Spark)](#limitaciones-del-plan-gratuito-spark)
11. [Solución de problemas](#solución-de-problemas)

---

## 1. Requisitos previos

- Node.js >= 20 (recomendado 22+)
- npm >= 10
- Una cuenta de Firebase con un proyecto creado (plan Spark gratuito es suficiente)
- Acceso a Firebase Console para configurar Authentication y Firestore

---

## 2. Instalación

```bash
# Clonar o entrar al directorio del proyecto
cd /home/anthony/Escritorio/PrototipoJossebell

# Instalar dependencias
npm install
```

---

## 3. Configuración de Firebase

### 3.1 Crear proyecto en Firebase

1. Ve a [Firebase Console](https://console.firebase.google.com)
2. Crea un nuevo proyecto (o selecciona uno existente)
3. No es necesario habilitar Google Analytics para este proyecto

### 3.2 Habilitar Authentication

1. En Firebase Console → **Build** → **Authentication**
2. Haz clic en **Get started**
3. En la pestaña **Sign-in method**, habilita:
   - **Correo electrónico/contraseña** → Habilitado

### 3.3 Crear base de datos Firestore

1. En Firebase Console → **Build** → **Firestore Database**
2. Haz clic en **Create database**
3. Selecciona **Start in production mode** (modo producción, más seguro)
4. Elige una ubicación cercana a tus usuarios (por ejemplo, `us-central1` o `southamerica-east1`)
5. Habilita la base de datos

### 3.4 Aplicar reglas de seguridad

1. En Firebase Console → **Firestore Database** → **Rules**
2. Reemplaza todo el contenido con el archivo `firestore.rules` incluido en este proyecto
3. Haz clic en **Publish**

### 3.5 Aplicar índices de Firestore

Los índices necesarios están en `firestore.indexes.json`. Puedes aplicarlos manualmente desde Firebase Console → Firestore Database → Indexes → Create index, o usar Firebase CLI:

```bash
npm install -g firebase-tools
firebase login
firebase deploy --only firestore:indexes
```

---

## 4. Variables de entorno

Copia el archivo de ejemplo:

```bash
cp .env.example .env
```

Edita `.env` y remplaza los valores con los de **Firebase Console → Configuración del proyecto → Tus apps → Web**:

```env
VITE_FIREBASE_API_KEY=tu-api-key-real
VITE_FIREBASE_AUTH_DOMAIN=tu-proyecto.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=tu-proyecto-id
VITE_FIREBASE_STORAGE_BUCKET=tu-proyecto.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=tu-sender-id
VITE_FIREBASE_APP_ID=tu-app-id
```

> ⚠️ **Nunca subas el archivo `.env` a Git.** Ya está en `.gitignore`.

---

## 5. Configurar a Jossbell como administradora

El rol de administrador se asigna mediante un **custom claim** de Firebase Authentication (no se guarda en Firestore para evitar manipulación desde el cliente).

### 5.1 Descargar la cuenta de servicio

1. En Firebase Console → **Configuración del proyecto** → **Cuentas de servicio**
2. Haz clic en **Generar nueva clave privada**
3. Confirma y guarda el archivo `.json` descargado
4. Guárdalo en: `secrets/serviceAccount.json` (dentro del proyecto)

> ⚠️ Este archivo contiene credenciales sensibles. **Nunca lo subas a Git.** Ya está en `.gitignore`.

### 5.2 Ejecutar el script de administrador

```bash
node scripts/set-admin.mjs tu-correo@ejemplo.com
```

Reemplaza `tu-correo@ejemplo.com` por el correo electrónico de Jossbell.

**Ejemplo de salida esperada:**
```
✅ ¡Éxito!
   Usuario: jossbell@ejemplo.com
   UID: abc123def456
   Rol asignado: admin (custom claim)

📝 Nota: El usuario debe cerrar sesión y volver a iniciar para que el cambio surta efecto.
📝 Luego podrá acceder al panel administrativo en /admin.
```

---

## 6. Reglas de seguridad de Firestore

Las reglas están en `firestore.rules` y ya incluyen:

| Colección | Lectura | Escritura |
|-----------|---------|-----------|
| `users` | Solo el propio usuario o admin | Crear: solo durante registro (rol forzado a `student`, estado `pending`). Actualizar: propio usuario (nombre) o admin (todo) |
| `adminLogs` | Solo admin | Solo admin (solo lectura para estudiantes) |
| `availability` | Cualquier usuario autenticado | Solo admin |
| `calendarBlocks` | Cualquier usuario autenticado | Solo admin |
| `bookings` | Propietario de la reserva o admin | Crear: solo estudiante aprobado. Actualizar: propio estudiante (cancelar) o admin |
| `sessions` | Propietario o admin | Solo admin |
| `studentPlans` | Propietario o admin | Solo admin |

Aplica las reglas en Firebase Console → Firestore Database → Rules.

---

## 7. Ejecución del proyecto

### Desarrollo

```bash
npm run dev
```

La aplicación estará disponible en `http://localhost:5173/`.

### Compilación de producción

```bash
npm run build
```

Los archivos se generan en `dist/`.

### Previsualizar producción

```bash
npm run preview
```

### Linter

```bash
npm run lint
```

---

## 8. Flujo de usuario

### Estudiante

1. **Registro**: `/register` — Crea cuenta con nombre, correo, contraseña y aceptación de términos
2. **Estado pendiente**: `/pending` — La cuenta queda en espera de aprobación por Jossbell
3. **Aprobación**: Jossbell aprueba desde el panel admin
4. **Inicio de sesión**: `/login` — Accede con correo y contraseña
5. **Portal del estudiante**: `/mi-perfil` — Ve perfil, planes, sesiones y reserva clases
6. **Reservar**: Selecciona fecha, elige horario disponible, confirma la reserva

### Administradora (Jossbell)

1. **Inicio de sesión**: `/login` con su correo de administradora
2. **Panel admin**: `/admin` — Ve estadísticas (estudiantes totales, pendientes, aprobados, suspendidos, por categoría)
3. **Solicitudes**: `/admin/solicitudes` — Aprueba o rechaza registros pendientes
4. **Estudiantes**: `/admin/estudiantes` — Cambia categorías, suspende o reactiva cuentas
5. **Calendario**: `/admin/calendario` — Crea horarios disponibles, bloquea fechas, gestiona reservas

---

## 9. Estructura del proyecto

```
src/
├── App.tsx                      # Router principal y proveedor de autenticación
├── main.tsx                     # Punto de entrada con i18n
├── index.css                    # Estilos globales y paleta de colores
├── firebase/
│   └── config.ts                # Configuración de Firebase (cliente)
├── contexts/
│   └── AuthContext.tsx          # Contexto de autenticación (usuario, perfil, login, registro)
├── services/
│   ├── authService.ts           # Operaciones de auth y perfiles (aprobar, rechazar, suspender, categoría)
│   └── calendarService.ts       # Operaciones de calendario, disponibilidad, bloques y reservas
├── components/
│   ├── layout/
│   │   ├── Navbar.tsx           # Barra de navegación con auth y selector de idioma
│   │   ├── Footer.tsx           # Pie de página
│   │   └── SectionContainer.tsx # Contenedor de secciones y encabezados
│   ├── ui/
│   │   ├── Button.tsx           # Botón reutilizable (brand, outline, ghost, text)
│   │   ├── Input.tsx            # Input con ícono, validación y errores
│   │   ├── Modal.tsx            # Modal con cierre por Escape y clic fuera
│   │   └── StarRating.tsx       # Calificación de 1 a 5 estrellas
│   ├── booking/
│   │   ├── AdminCalendar.tsx    # Calendario administrativo (FullCalendar v7)
│   │   ├── BookingModal.tsx     # Modal de reserva simulada (landing)
│   │   └── Confirmation.tsx     # Pantalla de confirmación de reserva
│   ├── home/
│   │   ├── Hero.tsx             # Sección principal con foto y CTA
│   │   └── About.tsx            # Sobre Jossbell con foto y valores
│   ├── services/
│   │   └── TutoriaSection.tsx   # Tarjetas de servicios de tutoría
│   ├── reviews/
│   │   └── Reviews.tsx          # Testimonios y modal de publicación
│   ├── contact/
│   │   └── Contact.tsx          # Formulario de contacto simulado
│   └── faq/
│       └── FAQs.tsx             # Acordeón de preguntas frecuentes
├── pages/
│   ├── LandingPage.tsx          # Landing page (sin cambios visuales)
│   ├── LoginPage.tsx            # Inicio de sesión
│   ├── RegisterPage.tsx         # Registro de estudiante
│   ├── PendingPage.tsx          # Cuenta pendiente de aprobación
│   ├── RejectedPage.tsx         # Cuenta rechazada
│   ├── SuspendedPage.tsx        # Cuenta suspendida
│   ├── student/
│   │   └── StudentProfile.tsx   # Perfil, planes, sesiones y reservar
│   └── admin/
│       ├── AdminDashboard.tsx   # Dashboard con estadísticas
│       ├── AdminRequests.tsx    # Aprobar/rechazar solicitudes
│       ├── AdminStudents.tsx    # Gestionar estudiantes (categoría, suspender)
│       └── AdminCalendar.tsx    # Calendario de disponibilidad
├── types/
│   └── auth.ts                  # Tipos TypeScript (usuarios, roles, estados, reservas)
├── lib/
│   ├── i18n.ts                  # Configuración de i18next (es/en)
│   └── utils.ts                 # Utilidad cn() para clases CSS
├── locales/
│   ├── es/translation.json      # Traducciones en español
│   └── en/translation.json      # Traducciones en inglés
├── scripts/
│   └── set-admin.mjs            # Script para asignar rol de admin por email
├── firestore.rules              # Reglas de seguridad de Firestore
├── firebase.json                # Configuración de Firebase CLI y emuladores
├── firestore.indexes.json       # Índices de Firestore
└── .env.example                 # Plantilla de variables de entorno
```

---

## 10. Limitaciones del plan gratuito (Spark)

El plan Spark de Firebase es gratuito y suficiente para este prototipo, pero tiene algunas limitaciones:

| Funcionalidad | Estado en Spark | Nota |
|---------------|-----------------|------|
| Authentication (email/pass) | ✅ Gratis | Ilimitado |
| Firestore (lecturas/escrituras) | ✅ Gratis | Hasta 50k lecturas/día, 20k escrituras/día |
| Cloud Functions | ❌ Requiere Blaze | No se usan en este proyecto |
| Cloud Storage | ❌ Requiere Blaze | No se usa |
| Envío de correos automáticos | ❌ No disponible | Las aprobaciones se ven en tiempo real, pero no se envía correo al estudiante |
| Extensiones de Firebase | ❌ Requieren Blaze | No se usan |

**Nota importante**: Debido a que no se usan Cloud Functions, **no hay envío automático de correos** cuando Jossbell aprueba o rechaza a un estudiante. El estudiante verá el cambio de estado en tiempo real cuando inicie sesión nuevamente, pero no recibirá un correo de notificación.

---

## 11. Solución de problemas

| Problema | Solución |
|----------|----------|
| `FirebaseError: Project ID not found` | Verifica que `VITE_FIREBASE_PROJECT_ID` esté correcto en `.env` |
| `FirebaseError: Missing or insufficient permissions` | Asegura que las reglas de Firestore estén aplicadas y que el usuario esté autenticado |
| `The email address is already in use` | El correo ya está registrado. Usa otro correo o inicia sesión con ese correo |
| `Custom claim admin no surte efecto` | El usuario debe cerrar sesión y volver a iniciar para que el custom claim se actualice |
| `No se pueden crear índices` | Aplica los índices desde Firebase Console o con `firebase deploy --only firestore:indexes` |
| `Error al descargar serviceAccount.json` | Asegura de tener el rol Editor o Propietario en el proyecto de Firebase |

---

## 12. Créditos

Prototipo desarrollado para **Jossbell** — Tutorías personalizadas de español.

- Identidad visual: rosas suaves, malva, ciruela, blanco rosado y carbón
- Tipografía: DM Serif Display (títulos) y Poppins (cuerpo)
- Iconos: Lucide React
- Calendario: FullCalendar v7
- Internacionalización: i18next

---

## Licencia

Prototipo de demostración. Uso educativo y de presentación.

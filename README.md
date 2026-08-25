# CORDES Oftalmología - Sistema de Evoluciones Clínicas e Impresión Física

Aplicación web profesional desarrollada con **Next.js 15 (App Router)**, **TypeScript**, **Tailwind CSS** y **Firebase** para la Caja de Salud CORDES.

Reemplaza el flujo manual de `cordes.xlsx` por una plataforma médica moderna, con búsqueda de pacientes, recetas digitales basadas en catálogo, diagnóstico ágil e **impresión determinista milimétrica sobre las hojas físicas preimpresas de CORDES (Folio 8.5" × 13")**.

---

## 🚀 1. Puesta en Marcha Local

El proyecto está configurado para ejecutarse en el puerto `3005` para no interferir con ningún otro servicio en tu equipo.

```bash
# Instalar dependencias (ya instaladas)
npm install

# Iniciar servidor de desarrollo en http://localhost:3005
npm run dev

# Compilar para producción
npm run build
```

---

## 🔑 2. Configuración en Firebase Console

Tu proyecto de Firebase ya está configurado como `cordes-oftalmologia`. Si aún no habilitaste Authentication o Firestore, solo sigue estos sencillos pasos:

### A. Habilitar Authentication (Email/Contraseña)
1. Ve a [Firebase Console](https://console.firebase.google.com/) y selecciona el proyecto **cordes-oftalmologia**.
2. En el menú lateral izquierdo, haz clic en **Build > Authentication**.
3. Haz clic en **Comenzar** (o *Get Started*).
4. En la pestaña **Sign-in method**, selecciona **Correo electrónico/Contraseña** (*Email/Password*).
5. Activa el interruptor principal (Habilitar) y haz clic en **Guardar**.

### B. Habilitar Cloud Firestore
1. En el menú lateral izquierdo, haz clic en **Build > Firestore Database**.
2. Haz clic en **Crear base de datos** (*Create database*).
3. Selecciona una ubicación cercana (ej. `nam5 (us-central)` o `southamerica-east1`).
4. En el paso de reglas de seguridad, puedes seleccionar *Modo de prueba* o publicar el archivo `firestore.rules` incluido en el proyecto.
5. Haz clic en **Habilitar**.

### C. Primer Ingreso / Autorización del Médico
1. Inicia la aplicación (`npm run dev`) y abre `http://localhost:3005/login`.
2. Haz clic en el enlace: **"¿Primera vez en el sistema? Registra tu usuario aquí"**.
3. Escribe el nombre de la doctora (ej. `Dra. Oftalmología`), correo y contraseña.
4. El sistema creará automáticamente la cuenta en Firebase Authentication y su perfil activo en la colección `users/{uid}` con `active: true`.

---

## 📋 3. Estructura y Funcionamiento del Sistema

### A. Pacientes e Historial Clínico
- **Búsqueda Instantánea**: Encuentra pacientes por nombre o apellidos de forma inmediata.
- **Creación Ligera**: Requiere únicamente Nombres y Apellidos.
- **Historial Cronológico**: Visualiza cada consulta con fecha, hora, motivo, diagnósticos y accesos rápidos a *Ver*, *Editar* e *Imprimir*.

### B. Formulario de Evolución Médica
- **Fecha y Hora**: Predeterminada a la fecha actual y editable.
- **Motivo de Consulta y Enfermedad Actual**: Áreas amplias y cómodas.
- **Antecedentes**: Patológicos, Oculares y Heredofamiliares con botones rápidos **"Niega"**.
- **Agudeza Visual**: Matriz OD / OI sin corrección y con corrección (`20 / [ ]`).
- **Refracción**: OD / OI (Esfera, Cilindro, Eje), `Cerca: ADD +` y botón rápido para *"Tolera bien, no marea."*.
- **Biomicroscopía**: Campos independientes para OD y OI con botones *"Usar plantilla normal (AO)"* y *"Copiar OD → OI"*.
- **PIO**: Inputs para OD y OI en unidad fija `mmHg`.
- **Fondo de Ojos**: Campos para OD y OI con plantillas de excavación `0.3` y `0.5`, más *"Copiar OD → OI"*.
- **Diagnósticos**: Selector con autocompletado y creación libre de diagnósticos (chips removibles). Se registran automáticamente en el catálogo para futuras consultas.
- **Tratamiento**:
  - Catálogo base de 58 medicamentos importados de `cordes.xlsx`.
  - Búsqueda difusa (*fuzzy search*) por nombre o código (`S/1/18`).
  - Edición de dosis, vía, días y ojo **como snapshot local de esa consulta** (nunca altera el catálogo maestro).
  - Plantillas de tratamiento heredadas (bloques del Excel) aplicables en 1 clic.
  - Indicaciones no farmacológicas libres (*Limpieza*, *Frío local*, *Calor seco + masajes*, etc.).

---

## 🖨️ 4. Motor de Impresión Física Determinista (Folio 8.5" × 13")

El motor de impresión no utiliza tablas HTML elásticas ni estilos flotantes:
- **Dimensiones Exactas**: `@page { size: 8.5in 13in; margin: 0; }`.
- **ANVERSO**: Fila superior de `202.2 pt` + líneas de `16.95 pt`, fuente Calibri 11pt, respetando la columna física de *Firma y Sello*.
- **REVERSO**: Fila superior de `131.4 pt` + líneas de `16.95 pt`. No duplica el anverso; permite evoluciones y continuaciones independientes.
- **Calibración Milimétrica**: Ajuste fino de `X` e `Y` en mm (con pasos de ±0.5 mm y ±1 mm) guardado en el navegador de la estación de trabajo (`localStorage`).
- **Alerta de Desbordamiento**: Detecta si el texto excede la capacidad de la hoja física antes de imprimir y sugiere continuar en el reverso.
- **Vista Previa con Guía**: Permite visualizar en pantalla la plantilla física de fondo para validar la alineación, pero la oculta automáticamente al imprimir.

### Ajustes recomendados en el diálogo de impresión del navegador:
1. **Destino**: Tu impresora física.
2. **Tamaño de papel**: `Folio` / `Legal 8.5 × 13 pulg.`
3. **Escala**: `100 %` (predeterminado / real).
4. **Márgenes**: `Ninguno` (0).
5. **Encabezados y pies de página**: `Desactivados`.

---

## 🌐 5. Despliegue en Vercel (Cuando estés listo)

Cuando desees desplegar a producción:

1. Sube este repositorio a **GitHub**.
2. En [Vercel](https://vercel.com/):
   - Haz clic en **Add New > Project** e importa el repositorio de GitHub.
   - En **Environment Variables**, añade las variables de `.env.local`:
     - `NEXT_PUBLIC_FIREBASE_API_KEY`
     - `NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN`
     - `NEXT_PUBLIC_FIREBASE_PROJECT_ID`
     - `NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET`
     - `NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID`
     - `NEXT_PUBLIC_FIREBASE_APP_ID`
   - Haz clic en **Deploy**.

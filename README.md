# SLA-TCK — Panel Técnico

Frontend Next.js 14 (App Router) para el **rol Técnico** del sistema de tickets.  
Construido con shadcn/ui, Tailwind CSS y TypeScript.

---

## Instalación

```bash
npm install
cp .env.local.example .env.local
# Edita NEXT_PUBLIC_API_URL con la URL de tu backend
npm run dev
```

---

## Estructura de páginas

| Ruta | Descripción |
|------|-------------|
| `/login` | Inicio de sesión |
| `/dashboard` | Vista general con estadísticas y tickets urgentes |
| `/tickets` | Lista de tickets asignados al técnico |
| `/tickets/[id]` | Detalle del ticket: atender, cerrar, comentar |
| `/sla` | Gestión de SLAs (ver, editar, eliminar) |

---

## Contrato de endpoints (backend)

### Autenticación

| Método | Ruta | Descripción |
|--------|------|-------------|
| POST | `/auth/login` | Login. Body: `{ email, password }`. Retorna `{ token, usuario }` |
| POST | `/auth/logout` | Logout (requiere Bearer token) |

### Tickets

| Método | Ruta | Descripción |
|--------|------|-------------|
| GET | `/tickets/assigned` | Tickets asignados al técnico autenticado. Query: `?estado=&page=&per_page=` |
| GET | `/tickets/:id` | Detalle de ticket con relaciones populadas |
| PATCH | `/tickets/:id/atender` | Marca ticket como EN_ATENCION, registra `fecha_atencion` |
| PATCH | `/tickets/:id/cerrar` | Cierra ticket. Body: `{ comentario }` |
| GET | `/tickets/:id/historial` | Lista de eventos del historial |
| POST | `/tickets/:id/historial` | Agrega evento. Body: `{ tipo_evento, comentario }` |

### Estados

| Método | Ruta | Descripción |
|--------|------|-------------|
| GET | `/estados` | Lista todos los estados de ticket |

### SLA

| Método | Ruta | Descripción |
|--------|------|-------------|
| GET | `/sla` | Lista todos los SLAs con relaciones (categoria, prioridad) |
| GET | `/sla/:id` | Obtiene un SLA por ID |
| POST | `/sla` | Crea SLA. Body: `{ id_categoria, id_prioridad, tiempo_resolucion_horas }` |
| PUT | `/sla/:id` | Actualiza. Body: `{ tiempo_resolucion_horas }` |
| DELETE | `/sla/:id` | Elimina un SLA |

---

## Respuesta paginada esperada

```json
{
  "data": [...],
  "total": 42,
  "page": 1,
  "per_page": 20
}
```

## Relaciones populadas

Las respuestas de tickets deben incluir las relaciones expandidas:
- `usuario_solicitante` (nombre, apellido)
- `usuario_tecnico` (nombre, apellido)  
- `categoria` (nombre, tipo)
- `prioridad` (nivel, color_hex)
- `estado` (codigo, nombre, es_terminal)

Los SLAs deben incluir:
- `categoria` (nombre, tipo)
- `prioridad` (nivel, color_hex)

---

## Stack

- **Next.js 14** App Router
- **TypeScript**
- **shadcn/ui** (Radix UI primitives)
- **Tailwind CSS**
- **Sonner** (toasts)
- **Lucide React** (iconos)
- Fuentes: **Syne** (títulos) + **DM Sans** (cuerpo)

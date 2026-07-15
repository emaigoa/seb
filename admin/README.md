# Panel de Administración - SEB

## Configuración Supabase

### Paso 1: Crear cuenta en Supabase
1. Ir a https://supabase.com
2. Registrarse con email o GitHub
3. Crear un nuevo proyecto
4. Seleccionar región (Argentina recomendado)

### Paso 2: Obtener credenciales
1. Ir a **Settings → API**
2. Copiar:
   - `Project URL` → SUPABASE_URL
   - `anon public` key → SUPABASE_KEY

### Paso 3: Actualizar archivos
En `/admin/js/admin.js`, reemplazar:

```javascript
const SUPABASE_URL = 'https://tu-proyecto.supabase.co';
const SUPABASE_KEY = 'tu-anon-key';
```

Con tus credenciales reales.

### Paso 4: Crear tablas en Supabase

#### Tabla: `clientes`
```sql
CREATE TABLE clientes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  nombre TEXT NOT NULL,
  telefono TEXT NOT NULL,
  email TEXT,
  notas TEXT,
  created_at TIMESTAMP DEFAULT now(),
  updated_at TIMESTAMP DEFAULT now()
);
```

#### Tabla: `turnos`
```sql
CREATE TABLE turnos (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  cliente_id UUID REFERENCES clientes(id) ON DELETE CASCADE,
  servicio TEXT NOT NULL,
  fecha DATE NOT NULL,
  hora TIME NOT NULL,
  estado TEXT DEFAULT 'pendiente',
  nota TEXT,
  created_at TIMESTAMP DEFAULT now(),
  updated_at TIMESTAMP DEFAULT now()
);
```

#### Tabla: `usuarios_admin` (para autenticación)
```sql
CREATE TABLE usuarios_admin (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  nombre TEXT,
  created_at TIMESTAMP DEFAULT now()
);
```

### Paso 5: Configurar autenticación

En Supabase:
1. Ir a **Authentication → Providers**
2. Habilitar "Email" (por defecto está habilitado)
3. Ir a **Authentication → Users**
4. Agregar usuario:
   - Email: `admin@seb.com`
   - Password: `Admin123!`

---

## Acceso al panel

### Local:
```
http://localhost:8000/admin/index.html
```

### En producción (Cloudflare Pages):
```
https://tudominio.com/admin/index.html
```

### Credenciales de demo:
- Email: `admin@seb.com`
- Contraseña: `Admin123!`

---

## Funcionalidades

### Turnos
- ✓ Ver turnos próximos
- ✓ Crear nuevo turno
- ✓ Editar turno
- ✓ Cancelar turno
- ✓ Confirmar turno

### Clientes
- ✓ Crear nuevo cliente
- ✓ Ver ficha de cliente
- ✓ Editar datos
- ✓ Historial de turnos
- ✓ Notas personales

### Dashboard
- ✓ Turnos hoy
- ✓ Total de clientes
- ✓ Próximos turnos
- ✓ Turnos confirmados

---

## Alternativa: Sin Supabase (localStorage)

Si prefieres una solución más simple sin base de datos:

Editar `/admin/js/admin.js`:
```javascript
// Cambiar a storage local en lugar de Supabase
const db = {
  turnos: JSON.parse(localStorage.getItem('seb_turnos') || '[]'),
  clientes: JSON.parse(localStorage.getItem('seb_clientes') || '[]'),
  
  saveTurnos: function() {
    localStorage.setItem('seb_turnos', JSON.stringify(this.turnos));
  },
  saveClientes: function() {
    localStorage.setItem('seb_clientes', JSON.stringify(this.clientes));
  }
};
```

⚠️ Nota: Esto solo funciona en un navegador/dispositivo. Para múltiples dispositivos, necesitas Supabase.

---

## Seguridad

### RLS (Row Level Security) en Supabase
Configurar políticas para que solo el admin acceda:

```sql
ALTER TABLE turnos ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admin only" ON turnos
  FOR ALL
  USING (auth.uid() IN (
    SELECT id FROM usuarios_admin
  ));
```

---

## Soporte

Para ayuda:
- [Documentación Supabase](https://supabase.com/docs)
- [Guía de Auth](https://supabase.com/docs/guides/auth)
- [Guía de Database](https://supabase.com/docs/guides/database)

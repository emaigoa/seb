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

No se necesita una tabla propia de usuarios: el login usa **Supabase Auth**
(ver Paso 5), que guarda las credenciales de forma segura fuera de tus tablas.

### Paso 5: Configurar autenticación

Como el panel es de un solo usuario, no hay pantalla de registro en la app.
El admin se crea directamente en Supabase:

1. Ir a **Authentication → Providers**
2. Habilitar "Email" (por defecto está habilitado)
3. Ir a **Authentication → Users**
4. Click en **"Add user" → "Create new user"**, con tu email real y una
   contraseña fuerte, marcando **"Auto Confirm User"**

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

### Credenciales:
Las que hayas creado en Supabase → Authentication → Users (Paso 5).
El fallback local `admin@seb.com` / `Admin123!` solo existe cuando
`SUPABASE_CONFIG` en `admin/js/admin.js` está vacío (modo testing sin backend).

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
Sin RLS, cualquiera que tenga la anon key (visible en el código del sitio)
puede leer y escribir turnos/clientes directamente contra la API de
Supabase, sin pasar por el login. Como es un solo usuario autenticado por
Supabase Auth, alcanza con exigir sesión iniciada:

```sql
ALTER TABLE turnos ENABLE ROW LEVEL SECURITY;
ALTER TABLE clientes ENABLE ROW LEVEL SECURITY;
ALTER TABLE horarios ENABLE ROW LEVEL SECURITY;
ALTER TABLE fichas_clinicas ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Solo usuarios autenticados" ON turnos
  FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "Solo usuarios autenticados" ON clientes
  FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "Solo usuarios autenticados" ON horarios
  FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "Solo usuarios autenticados" ON fichas_clinicas
  FOR ALL USING (auth.role() = 'authenticated');
```

Correr esto una vez en el **SQL Editor** de Supabase.

---

## Soporte

Para ayuda:
- [Documentación Supabase](https://supabase.com/docs)
- [Guía de Auth](https://supabase.com/docs/guides/auth)
- [Guía de Database](https://supabase.com/docs/guides/database)

# 🔧 Guía: Configurar Supabase en SEB Admin

## 🚀 Inicio Rápido

El panel admin **ya funciona en modo local** (sin Supabase).

Para conectar a Supabase (base de datos en la nube), sigue estos pasos:

---

## 📋 Paso 1: Crear cuenta en Supabase

1. Ve a [https://supabase.com](https://supabase.com)
2. Click en **"Sign Up"** (arriba a la derecha)
3. Elige tu método:
   - Email + contraseña
   - GitHub
   - Google
4. Confirma tu email

✅ **Ya tienes cuenta**

---

## 🏗️ Paso 2: Crear nuevo proyecto

5. Una vez dentro de Supabase, click en **"New Project"**
6. Completa:
   - **Name**: `SEB` (o lo que prefieras)
   - **Password**: Crea una contraseña fuerte y **guárdala bien**
   - **Region**: Selecciona **South America** (mejor latencia para Argentina)
7. Click en **"Create new project"**
8. ⏳ Espera 2-3 minutos a que se cree

✅ **Tu proyecto está listo**

---

## 🔑 Paso 3: Obtener credenciales

9. En el panel de Supabase, ve a **Settings** (esquina inferior izquierda)
10. Click en **"API"**
11. Verás varias claves. Necesitas:

```
📌 Project URL
https://xxxxxxxxxxxx.supabase.co

📌 anon public key
eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

**🔒 Cópialas a un lugar seguro (las necesitarás en el paso 6)**

---

## 📊 Paso 4: Crear tablas en la base de datos

12. En Supabase, ve a **SQL Editor** (menú izquierdo)
13. Click en **"New Query"**
14. Pega este código:

```sql
-- Crear tabla clientes
CREATE TABLE clientes (
  id BIGSERIAL PRIMARY KEY,
  nombre TEXT NOT NULL,
  telefono TEXT,
  email TEXT,
  notas TEXT,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Crear tabla turnos
CREATE TABLE turnos (
  id BIGSERIAL PRIMARY KEY,
  cliente_id BIGINT NOT NULL REFERENCES clientes(id),
  servicio TEXT NOT NULL,
  fecha DATE NOT NULL,
  hora TIME NOT NULL,
  estado TEXT DEFAULT 'pendiente',
  nota TEXT,
  created_at TIMESTAMP DEFAULT NOW()
);
```

No hace falta una tabla `usuarios_admin`: el login usa **Supabase Auth** directamente (ver Paso 5), que guarda usuarios de forma segura (contraseñas hasheadas) fuera de tus tablas.

15. Click en **"Run"** (o presiona Ctrl+Enter)
16. Deberías ver "Success" ✅

---

## 👤 Paso 5: Agregar usuario admin

Como este panel es de un solo usuario, el admin se crea directamente en
Supabase (no hay pantalla de registro en la app, a propósito):

17. En Supabase, ve a **Authentication → Users**
18. Click en **"Add user"** → **"Create new user"**
19. Completa:
    - **Email**: tu email real de administración
    - **Password**: una contraseña fuerte
    - Marca **"Auto Confirm User"** para no depender del email de confirmación
20. Click **"Create user"**

✅ **Admin creado** (queda guardado de forma segura por Supabase, no en texto plano)

---

## 💻 Paso 6: Configurar en el código

20. Abre **VS Code**
21. Abre el archivo: `/admin/js/admin.js`
22. Busca esta sección al principio del archivo:

```javascript
// ⚙️ CONFIGURACIÓN DE SUPABASE - EDITA AQUÍ
// Obtén estos valores de tu proyecto Supabase en Settings > API
const SUPABASE_CONFIG = {
  url: 'https://xxxxxxxxxxxx.supabase.co', // ← Reemplaza aquí
  key: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...' // ← Reemplaza aquí
};
```

23. Reemplaza:
    - `url` → Tu Project URL (del paso 3)
    - `key` → Tu anon public key (del paso 3)

**Ejemplo (después de editar):**

```javascript
const SUPABASE_CONFIG = {
  url: 'https://abcdefghijk.supabase.co',
  key: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImFiY2RlZmdoaWprIn0='
};
```

24. **Guarda el archivo** (Ctrl+S)
25. **Recarga el navegador** (F5)

---

## 🎉 Paso 7: Prueba el login

26. Ve a `http://localhost:8000/admin/`
27. Ingresa el email y contraseña que creaste en el Paso 5
28. Click **"Ingresar"**

✅ **¡Estás adentro!** Ahora puedes crear turnos y clientes.

---

## ✨ ¿Qué cambios hay?

- Los datos se guardan en **Supabase** (base de datos en la nube)
- Puedes acceder desde cualquier dispositivo
- Los datos persisten y se sincronizan automáticamente

---

## ❓ Problemas frecuentes

### "Error: Invalid API key"
→ Verificá que el `key` sea la **anon public key** (no la Service Role key)

### "Error: Project not found"
→ Verificá que el `url` sea exacto (incluye `https://`)

### "Error: relation 'clientes' does not exist"
→ Las tablas no se crearon. Repite el paso 4.

### "400 Bad Request"
→ Verificá que no haya espacios extra en las credenciales

---

## 📱 Volver a modo local (sin Supabase)

Si quieres volver a testear sin Supabase:

1. Abre `/admin/js/admin.js`
2. Vuelve a poner `xxxx` en la URL:

```javascript
const SUPABASE_CONFIG = {
  url: 'https://xxxxxxxxxxxx.supabase.co', // Vuelve aquí
  key: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...'
};
```

3. Guarda y recarga
4. El panel volverá a usar **localStorage** (modo local)

---

## 🆘 ¿Necesitas ayuda?

Si algo no funciona:
1. Verifica los 6 pasos en orden
2. Asegúrate de copiar las credenciales **sin espacios**
3. Comprueba que las tablas existen en Supabase → SQL Editor
4. Mira la consola del navegador (F12) para ver errores específicos

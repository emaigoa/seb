// ============================================
// DASHBOARD.JS - Lógica del Panel Admin
// ============================================

let currentUser = null;

window.addEventListener('load', async () => {
  const user = JSON.parse(localStorage.getItem('user') || 'null');
  if (!user) {
    window.location.href = './index.html';
    return;
  }

  // Si Supabase está configurado, la sesión real manda: un localStorage
  // falsificado a mano no alcanza para entrar sin haberse autenticado.
  if (window.supabaseClient && user.mode === 'supabase') {
    const { data: { session } } = await window.supabaseClient.auth.getSession();
    if (!session) {
      localStorage.removeItem('user');
      window.location.href = './index.html';
      return;
    }
  }

  currentUser = user;
  document.getElementById('userEmail').textContent = user.email;

  // Cargar datos iniciales
  await loadHorarios();
  await loadTurnos();
  await loadClientes();
});

// ============================================
// LOGOUT
// ============================================
document.getElementById('logoutBtn').addEventListener('click', async () => {
  if (window.supabaseClient) {
    await window.supabaseClient.auth.signOut();
  }
  localStorage.removeItem('user');
  window.location.href = './index.html';
});

// ============================================
// HORARIOS DISPONIBLES
// ============================================
async function loadHorarios() {
  try {
    const horarios = await DB.fetchHorarios();
    const container = document.getElementById('horariosContent');
    
    if (horarios.length === 0) {
      container.innerHTML = '<p class="text-muted text-center py-4">Sin horarios configurados</p>';
      return;
    }
    
    let html = `
      <div class="table-responsive">
        <table class="table table-hover">
          <thead class="table-light">
            <tr>
              <th>Día</th>
              <th>Inicio</th>
              <th>Fin</th>
              <th>Duración (min)</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
    `;
    
    horarios.forEach(h => {
      html += `
        <tr>
          <td>${h.dia}</td>
          <td>${h.hora_inicio}</td>
          <td>${h.hora_fin}</td>
          <td>${h.duracion_turno}</td>
          <td>
            <button class="btn btn-sm btn-outline-danger" onclick="eliminarHorario('${h.id}')">
              <i class="bi bi-trash"></i>
            </button>
          </td>
        </tr>
      `;
    });
    
    html += '</tbody></table></div>';
    container.innerHTML = html;
  } catch (error) {
    console.error('Error cargando horarios:', error);
  }
}

document.getElementById('horarioForm')?.addEventListener('submit', async (e) => {
  e.preventDefault();
  
  const horario = {
    dia: document.getElementById('horarioDia').value,
    hora_inicio: document.getElementById('horarioInicio').value,
    hora_fin: document.getElementById('horarioFin').value,
    duracion_turno: parseInt(document.getElementById('horarioDuracion').value)
  };
  
  try {
    await DB.insertHorario(horario);
    bootstrap.Modal.getInstance(document.getElementById('horarioModal')).hide();
    document.getElementById('horarioForm').reset();
    await loadHorarios();
    alert('Horario guardado correctamente');
  } catch (error) {
    console.error('Error guardando horario:', error);
    alert('Error al guardar el horario');
  }
});

async function eliminarHorario(id) {
  if (!confirm('¿Eliminar este horario?')) return;
  
  try {
    await DB.deleteHorario(id);
    await loadHorarios();
  } catch (error) {
    console.error('Error eliminando horario:', error);
  }
}

// ============================================
// TURNOS
// ============================================
let turnosCache = [];
let editingTurnoId = null;

async function loadTurnos() {
  try {
    const turnos = await DB.fetchTurnos();
    turnosCache = turnos;
    const container = document.getElementById('turnosContent');
    
    if (turnos.length === 0) {
      container.innerHTML = '<p class="text-muted text-center py-4">Sin turnos registrados</p>';
      return;
    }
    
    let html = `
      <div class="table-responsive">
        <table class="table table-hover">
          <thead class="table-light">
            <tr>
              <th>Fecha</th>
              <th>Hora</th>
              <th>Cliente</th>
              <th>Servicio</th>
              <th>Estado</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
    `;
    
    turnos.forEach(t => {
      const estadoColor = t.estado === 'confirmado' ? 'success' : t.estado === 'pendiente' ? 'warning' : 'danger';
      html += `
        <tr>
          <td>${t.fecha}</td>
          <td>${t.hora}</td>
          <td>${t.cliente_nombre || 'N/A'}</td>
          <td>${t.servicio}</td>
          <td><span class="badge bg-${estadoColor}">${t.estado}</span></td>
          <td>
            <button class="btn btn-sm btn-outline-primary" onclick="editarTurno('${t.id}')">
              <i class="bi bi-pencil"></i>
            </button>
            <button class="btn btn-sm btn-outline-danger" onclick="eliminarTurno('${t.id}')">
              <i class="bi bi-trash"></i>
            </button>
          </td>
        </tr>
      `;
    });
    
    html += '</tbody></table></div>';
    container.innerHTML = html;
  } catch (error) {
    console.error('Error cargando turnos:', error);
  }
}

document.getElementById('turnoForm')?.addEventListener('submit', async (e) => {
  e.preventDefault();

  const turno = {
    cliente_id: document.getElementById('turnoCliente').value,
    servicio: document.getElementById('turnoServicio').value,
    fecha: document.getElementById('turnoFecha').value,
    hora: document.getElementById('turnoHora').value,
    nota: document.getElementById('turnoNota').value,
  };

  try {
    if (editingTurnoId) {
      await DB.updateTurno(editingTurnoId, turno);
    } else {
      turno.estado = 'pendiente';
      await DB.insertTurno(turno);
    }
    bootstrap.Modal.getInstance(document.getElementById('turnoModal')).hide();
    document.getElementById('turnoForm').reset();
    editingTurnoId = null;
    document.getElementById('turnoModalTitle').textContent = 'Nuevo Turno';
    await loadTurnos();
    alert('Turno guardado correctamente');
  } catch (error) {
    console.error('Error guardando turno:', error);
    alert('Error al guardar el turno');
  }
});

function prepararNuevoTurno() {
  editingTurnoId = null;
  document.getElementById('turnoForm').reset();
  document.getElementById('turnoModalTitle').textContent = 'Nuevo Turno';
}

function editarTurno(id) {
  const turno = turnosCache.find((t) => String(t.id) === String(id));
  if (!turno) {
    alert('No se encontró el turno');
    return;
  }

  editingTurnoId = id;
  document.getElementById('turnoModalTitle').textContent = 'Editar Turno';
  document.getElementById('turnoCliente').value = turno.cliente_id || '';
  document.getElementById('turnoServicio').value = turno.servicio || '';
  document.getElementById('turnoFecha').value = turno.fecha || '';
  document.getElementById('turnoHora').value = turno.hora || '';
  document.getElementById('turnoNota').value = turno.nota || '';

  const modal = new bootstrap.Modal(document.getElementById('turnoModal'));
  modal.show();
}

async function eliminarTurno(id) {
  if (!confirm('¿Eliminar este turno?')) return;

  try {
    await DB.deleteTurno(id);
    await loadTurnos();
  } catch (error) {
    console.error('Error eliminando turno:', error);
  }
}

// ============================================
// CLIENTES
// ============================================
async function loadClientes() {
  try {
    const clientes = await DB.fetchClientes();
    const container = document.getElementById('clientesContent');
    
    if (clientes.length === 0) {
      container.innerHTML = '<p class="text-muted text-center py-4">Sin clientes registrados</p>';
      return;
    }
    
    let html = `
      <div class="table-responsive">
        <table class="table table-hover">
          <thead class="table-light">
            <tr>
              <th>Nombre</th>
              <th>Teléfono</th>
              <th>Email</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
    `;
    
    clientes.forEach(c => {
      html += `
        <tr>
          <td><strong>${c.nombre}</strong></td>
          <td>${c.telefono || '-'}</td>
          <td>${c.email || '-'}</td>
          <td>
            <button class="btn btn-sm btn-outline-info" onclick="verHistorial('${c.id}', '${c.nombre}')">
              <i class="bi bi-file-text"></i> Historial
            </button>
            <button class="btn btn-sm btn-outline-primary" onclick="abrirFichaModal('${c.id}', '${c.nombre}')">
              <i class="bi bi-plus"></i> Ficha
            </button>
          </td>
        </tr>
      `;
    });
    
    html += '</tbody></table></div>';
    container.innerHTML = html;
    
    // Actualizar select de clientes en turnoModal
    actualizarSelectClientes(clientes);
  } catch (error) {
    console.error('Error cargando clientes:', error);
  }
}

function actualizarSelectClientes(clientes) {
  const select = document.getElementById('turnoCliente');
  let html = '<option value="">Seleccionar cliente...</option>';
  clientes.forEach(c => {
    html += `<option value="${c.id}">${c.nombre}</option>`;
  });
  select.innerHTML = html;
}

document.getElementById('clienteForm')?.addEventListener('submit', async (e) => {
  e.preventDefault();
  
  const cliente = {
    nombre: document.getElementById('clienteNombre').value,
    telefono: document.getElementById('clienteTelefono').value,
    email: document.getElementById('clienteEmail').value,
    notas: document.getElementById('clienteNotas').value
  };
  
  try {
    await DB.insertCliente(cliente);
    bootstrap.Modal.getInstance(document.getElementById('clienteModal')).hide();
    document.getElementById('clienteForm').reset();
    await loadClientes();
    alert('Cliente guardado correctamente');
  } catch (error) {
    console.error('Error guardando cliente:', error);
    alert('Error al guardar el cliente');
  }
});

// ============================================
// FICHAS CLÍNICAS
// ============================================
function abrirFichaModal(clienteId, clienteName) {
  document.getElementById('fichaClienteId').value = clienteId;
  document.getElementById('fichaClienteName').textContent = clienteName;
  document.getElementById('fichaFecha').valueAsDate = new Date();
  
  const modal = new bootstrap.Modal(document.getElementById('fichaModal'));
  modal.show();
}

document.getElementById('fichaForm')?.addEventListener('submit', async (e) => {
  e.preventDefault();
  
  const clienteId = document.getElementById('fichaClienteId').value;
  
  const ficha = {
    cliente_id: clienteId,
    fecha: document.getElementById('fichaFecha').value,
    servicio: document.getElementById('fichaServicio').value,
    motivo: document.getElementById('fichaMotivo').value,
    hallazgos: document.getElementById('fichaHallazgos').value,
    recomendaciones: document.getElementById('fichaRecomendaciones').value,
    resultado: document.getElementById('fichaResultado').value
  };
  
  try {
    await DB.insertFicha(ficha);
    bootstrap.Modal.getInstance(document.getElementById('fichaModal')).hide();
    document.getElementById('fichaForm').reset();
    alert('Ficha clínica guardada correctamente');
  } catch (error) {
    console.error('Error guardando ficha:', error);
    alert('Error al guardar la ficha clínica');
  }
});

async function verHistorial(clienteId, clienteName) {
  try {
    const fichas = await DB.fetchFichasPorCliente(clienteId);
    const turnos = await DB.fetchTurnosPorCliente(clienteId);
    
    document.getElementById('historialClienteName').textContent = clienteName;
    
    let html = '<div class="historial-container">';
    
    if (fichas.length === 0 && turnos.length === 0) {
      html += '<p class="text-muted">Sin historial registrado</p>';
    } else {
      // Fichas clínicas
      if (fichas.length > 0) {
        html += '<h6 class="mt-4 mb-3">📋 Fichas Clínicas</h6>';
        fichas.forEach(f => {
          html += `
            <div class="card mb-3">
              <div class="card-header bg-light">
                <strong>${f.fecha}</strong> - ${f.servicio}
              </div>
              <div class="card-body">
                <p><strong>Motivo:</strong> ${f.motivo}</p>
                ${f.hallazgos ? `<p><strong>Hallazgos:</strong> ${f.hallazgos}</p>` : ''}
                ${f.recomendaciones ? `<p><strong>Recomendaciones:</strong> ${f.recomendaciones}</p>` : ''}
                ${f.resultado ? `<p><strong>Resultado:</strong> ${f.resultado}</p>` : ''}
              </div>
            </div>
          `;
        });
      }
      
      // Turnos
      if (turnos.length > 0) {
        html += '<h6 class="mt-4 mb-3">📅 Turnos</h6>';
        turnos.forEach(t => {
          html += `
            <div class="card mb-3">
              <div class="card-body">
                <p><strong>${t.fecha}</strong> - ${t.hora}</p>
                <p>Servicio: ${t.servicio}</p>
                ${t.nota ? `<p>Notas: ${t.nota}</p>` : ''}
              </div>
            </div>
          `;
        });
      }
    }
    
    html += '</div>';
    document.getElementById('historialContent').innerHTML = html;
    
    const modal = new bootstrap.Modal(document.getElementById('historialModal'));
    modal.show();
  } catch (error) {
    console.error('Error cargando historial:', error);
    alert('Error al cargar el historial');
  }
}

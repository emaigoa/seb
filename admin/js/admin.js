// ⚙️ CONFIGURACIÓN DE SUPABASE - EDITA AQUÍ
// Obtén estos valores de tu proyecto Supabase en Settings > API
const SUPABASE_CONFIG = {
  url: 'https://oljuukrbtegvadiyjznk.supabase.co', // Reemplaza con tu Project URL
  key: 'sb_publishable_EX0yXzyhw56Rimk0LZmIaA_dy1dt23Y' // Reemplaza con tu anon public key
};

// Inicializar Supabase
let supabaseClient = null;
if (SUPABASE_CONFIG.url && SUPABASE_CONFIG.key && !SUPABASE_CONFIG.url.includes('xxxx')) {
  supabaseClient = window.supabase.createClient(SUPABASE_CONFIG.url, SUPABASE_CONFIG.key);
  window.supabaseClient = supabaseClient;
}

// Base de datos local (modo de testing)
const localDB = {
  turnos: JSON.parse(localStorage.getItem('seb_turnos') || '[]'),
  clientes: JSON.parse(localStorage.getItem('seb_clientes') || '[]'),
  horarios: JSON.parse(localStorage.getItem('seb_horarios') || '[]'),
  fichas: JSON.parse(localStorage.getItem('seb_fichas') || '[]'),

  saveTurnos() {
    localStorage.setItem('seb_turnos', JSON.stringify(this.turnos));
  },

  saveClientes() {
    localStorage.setItem('seb_clientes', JSON.stringify(this.clientes));
  },

  saveHorarios() {
    localStorage.setItem('seb_horarios', JSON.stringify(this.horarios));
  },

  saveFichas() {
    localStorage.setItem('seb_fichas', JSON.stringify(this.fichas));
  },

  // TURNOS
  addTurno(turno) {
    turno.id = Math.random().toString(36).substr(2, 9);
    turno.created_at = new Date().toISOString();
    this.turnos.push(turno);
    this.saveTurnos();
    return turno;
  },

  updateTurno(id, updates) {
    const index = this.turnos.findIndex(t => t.id === id);
    if (index !== -1) {
      this.turnos[index] = { ...this.turnos[index], ...updates };
      this.saveTurnos();
    }
  },

  deleteTurno(id) {
    this.turnos = this.turnos.filter(t => t.id !== id);
    this.saveTurnos();
  },

  // CLIENTES
  addCliente(cliente) {
    cliente.id = Math.random().toString(36).substr(2, 9);
    cliente.created_at = new Date().toISOString();
    this.clientes.push(cliente);
    this.saveClientes();
    return cliente;
  },

  updateCliente(id, updates) {
    const index = this.clientes.findIndex(c => c.id === id);
    if (index !== -1) {
      this.clientes[index] = { ...this.clientes[index], ...updates };
      this.saveClientes();
    }
  },

  deleteCliente(id) {
    this.clientes = this.clientes.filter(c => c.id !== id);
    this.saveClientes();
  },

  // HORARIOS
  addHorario(horario) {
    horario.id = Math.random().toString(36).substr(2, 9);
    horario.created_at = new Date().toISOString();
    this.horarios.push(horario);
    this.saveHorarios();
    return horario;
  },

  deleteHorario(id) {
    this.horarios = this.horarios.filter(h => h.id !== id);
    this.saveHorarios();
  },

  // FICHAS CLÍNICAS
  addFicha(ficha) {
    ficha.id = Math.random().toString(36).substr(2, 9);
    ficha.created_at = new Date().toISOString();
    this.fichas.push(ficha);
    this.saveFichas();
    return ficha;
  },

  deleteFicha(id) {
    this.fichas = this.fichas.filter(f => f.id !== id);
    this.saveFichas();
  }
};

// API unificada que funciona con ambos modos
const DB = {
  async fetchTurnos() {
    if (supabaseClient) {
      const { data, error } = await supabaseClient
        .from('turnos')
        .select('*')
        .order('fecha', { ascending: true });
      return data || [];
    } else {
      return localDB.turnos;
    }
  },

  async insertTurno(turno) {
    if (supabaseClient) {
      const { data, error } = await supabaseClient
        .from('turnos')
        .insert([turno]);
      if (error) throw error;
      return data;
    } else {
      return localDB.addTurno(turno);
    }
  },

  async updateTurno(id, updates) {
    if (supabaseClient) {
      const { data, error } = await supabaseClient
        .from('turnos')
        .update(updates)
        .eq('id', id);
      if (error) throw error;
      return data;
    } else {
      localDB.updateTurno(id, updates);
      return { success: true };
    }
  },

  async deleteTurno(id) {
    if (supabaseClient) {
      const { error } = await supabaseClient
        .from('turnos')
        .delete()
        .eq('id', id);
      if (error) throw error;
    } else {
      localDB.deleteTurno(id);
    }
  },

  async fetchClientes() {
    if (supabaseClient) {
      const { data, error } = await supabaseClient
        .from('clientes')
        .select('*')
        .order('nombre', { ascending: true });
      return data || [];
    } else {
      return localDB.clientes;
    }
  },

  async insertCliente(cliente) {
    if (supabaseClient) {
      const { data, error } = await supabaseClient
        .from('clientes')
        .insert([cliente]);
      if (error) throw error;
      return data;
    } else {
      return localDB.addCliente(cliente);
    }
  },

  async updateCliente(id, updates) {
    if (supabaseClient) {
      const { data, error } = await supabaseClient
        .from('clientes')
        .update(updates)
        .eq('id', id);
      if (error) throw error;
      return data;
    } else {
      localDB.updateCliente(id, updates);
      return { success: true };
    }
  },

  async deleteCliente(id) {
    if (supabaseClient) {
      const { error } = await supabaseClient
        .from('clientes')
        .delete()
        .eq('id', id);
      if (error) throw error;
    } else {
      localDB.deleteCliente(id);
    }
  },

  // HORARIOS
  async fetchHorarios() {
    if (supabaseClient) {
      const { data, error } = await supabaseClient
        .from('horarios')
        .select('*')
        .order('dia', { ascending: true });
      return data || [];
    } else {
      return localDB.horarios;
    }
  },

  async insertHorario(horario) {
    if (supabaseClient) {
      const { data, error } = await supabaseClient
        .from('horarios')
        .insert([horario]);
      if (error) throw error;
      return data;
    } else {
      return localDB.addHorario(horario);
    }
  },

  async deleteHorario(id) {
    if (supabaseClient) {
      const { error } = await supabaseClient
        .from('horarios')
        .delete()
        .eq('id', id);
      if (error) throw error;
    } else {
      localDB.deleteHorario(id);
    }
  },

  // FICHAS CLÍNICAS
  async fetchFichas() {
    if (supabaseClient) {
      const { data, error } = await supabaseClient
        .from('fichas_clinicas')
        .select('*')
        .order('fecha', { ascending: false });
      return data || [];
    } else {
      return localDB.fichas;
    }
  },

  async fetchFichasPorCliente(clienteId) {
    if (supabaseClient) {
      const { data, error } = await supabaseClient
        .from('fichas_clinicas')
        .select('*')
        .eq('cliente_id', clienteId)
        .order('fecha', { ascending: false });
      return data || [];
    } else {
      return localDB.fichas.filter(f => f.cliente_id == clienteId);
    }
  },

  async fetchTurnosPorCliente(clienteId) {
    if (supabaseClient) {
      const { data, error } = await supabaseClient
        .from('turnos')
        .select('*')
        .eq('cliente_id', clienteId)
        .order('fecha', { ascending: false });
      return data || [];
    } else {
      return localDB.turnos.filter(t => t.cliente_id == clienteId);
    }
  },

  async insertFicha(ficha) {
    if (supabaseClient) {
      const { data, error } = await supabaseClient
        .from('fichas_clinicas')
        .insert([ficha]);
      if (error) throw error;
      return data;
    } else {
      return localDB.addFicha(ficha);
    }
  },

  async deleteFicha(id) {
    if (supabaseClient) {
      const { error } = await supabaseClient
        .from('fichas_clinicas')
        .delete()
        .eq('id', id);
      if (error) throw error;
    } else {
      localDB.deleteFicha(id);
    }
  }
};

// Validaciones
function validateEmail(email) {
  const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return re.test(email);
}

function validatePhone(phone) {
  return phone && phone.length >= 10;
}

// Storage
const storage = {
  get: (key) => JSON.parse(localStorage.getItem(key) || 'null'),
  set: (key, value) => localStorage.setItem(key, JSON.stringify(value)),
  remove: (key) => localStorage.removeItem(key),
};

// Exportar globalmente
window.DB = DB;
window.localDB = localDB;

console.log('Admin initialized in', supabaseClient ? 'Supabase mode' : 'Local mode');

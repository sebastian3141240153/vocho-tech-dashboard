import { useState, useEffect } from 'react';
import './App.css';

/* ==========================================================================
   1. COMPONENTES SUBORDINADOS (MODULARES)
   ========================================================================== */

// Encabezado principal del sistema
const Header = () => (
  <header className="dashboard-header">
    <div className="logo">
      <span className="logo-icon">🚗</span> Vocho-Tech OS
    </div>
    <div className="user-profile">
      <span className="status-indicator online"></span>
      Taller Principal
    </div>
  </header>
);

// Panel de Métricas Globales (KPI Cards) - Datos derivados en tiempo real
const MetricasGiga = ({ registros }) => {
  const totalServicios = registros.length;
  
  // Cálculo del kilometraje más alto de forma segura con reducción de arreglos
  const kmMaximo = registros.reduce((max, reg) => {
    const km = parseInt(reg.kilometraje, 10) || 0;
    return km > max ? km : max;
  }, 0);

  // Filtrado predictivo para detectar palabras clave de criticidad o alertas IoT
  const alertasActivas = registros.filter(reg => 
    reg.servicio.toLowerCase().includes('alerta') || 
    reg.notas.toLowerCase().includes('baja') ||
    reg.notas.toLowerCase().includes('revisar') ||
    reg.notas.toLowerCase().includes('luz de oil')
  ).length;

  return (
    <div className="metrics-container">
      <div className="metric-card">
        <span className="metric-title">Servicios Totales</span>
        <span className="metric-value">{totalServicios}</span>
      </div>
      <div className="metric-card">
        <span className="metric-title">Km Máximo Detectado</span>
        <span className="metric-value">{kmMaximo > 0 ? `${kmMaximo.toLocaleString()} km` : 'N/A'}</span>
      </div>
      <div className="metric-card alert">
        <span className="metric-title">Alertas Activas</span>
        <span className="metric-value">{alertasActivas}</span>
      </div>
    </div>
  );
};

// Formulario de captura con integración de telemetría simulada
const FormularioMantenimiento = ({ onAgregar }) => {
  const [datos, setDatos] = useState({ servicio: '', fecha: '', notas: '', kilometraje: '' });

  const handleChange = (e) => {
    setDatos({ ...datos, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!datos.servicio || !datos.fecha) return;
    onAgregar({ ...datos, id: Date.now() });
    setDatos({ servicio: '', fecha: '', notas: '', kilometraje: '' });
  };

  // Inyección de payload de datos simulando una lectura de hardware (ej. ESP32 / Arduino)
  const simularLecturaSensor = () => {
    setDatos({
      servicio: 'Alerta: Sistema de Lubricación',
      fecha: new Date().toISOString().split('T')[0],
      kilometraje: '136500',
      notes: '', // Limpieza explícita
      notas: 'Lectura de telemetría IoT: Prende la luz de oil en tablero. Presión por debajo del umbral óptimo en motor 1994 utilizando 20W-50 multigrado.'
    });
  };

  return (
    <div className="card form-card">
      <div className="form-card-header">
        <h2>Registrar Entrada</h2>
        <button onClick={simularLecturaSensor} className="btn-sensor" type="button" title="Simular entrada por ráfaga de sensores">
          📡 Telemetría
        </button>
      </div>
      <form onSubmit={handleSubmit} className="professional-form">
        <div className="form-group">
          <label>Tipo de Servicio / Incidencia</label>
          <input 
            type="text" 
            name="servicio" 
            value={datos.servicio} 
            onChange={handleChange} 
            placeholder="Ej. Cambio de bujías o ajuste" 
            required 
          />
        </div>
        <div className="form-group row">
          <div className="col">
            <label>Fecha de Intervención</label>
            <input 
              type="date" 
              name="fecha" 
              value={datos.fecha} 
              onChange={handleChange} 
              required 
            />
          </div>
          <div className="col">
            <label>Kilometraje Actual</label>
            <input 
              type="number" 
              name="kilometraje" 
              value={datos.kilometraje} 
              onChange={handleChange} 
              placeholder="Ej. 120000" 
            />
          </div>
        </div>
        <div className="form-group">
          <label>Diagnóstico Técnico / Notas de Campo</label>
          <textarea 
            name="notas" 
            value={datos.notas} 
            onChange={handleChange} 
            rows="4" 
            placeholder="Detalles específicos del estado del vehículo o componentes..."
          ></textarea>
        </div>
        <button type="submit" className="btn-primary">Guardar en Registro Central</button>
      </form>
    </div>
  );
};

// Historial Técnico en formato tabular con motor de búsqueda y exportación de datos
const ListaRegistros = ({ registros, onEliminar, busqueda, setBusqueda }) => {
  
  // Compilación interna y parseo estructurado a formato CSV compatible con Microsoft Excel
  const exportarCSV = () => {
    if (registros.length === 0) return;
    const cabeceras = ['Fecha', 'Servicio', 'Kilometraje', 'Notas Tecnicas'];
    const filas = registros.map(reg => [
      reg.fecha, 
      `"${reg.servicio.replace(/"/g, '""')}"`, 
      reg.kilometraje || 'N/A', 
      `"${reg.notas.replace(/"/g, '""')}"`
    ]);
    
    const contenidoCSV = [cabeceras, ...filas].map(e => e.join(",")).join("\n");
    const blob = new Blob([contenidoCSV], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", "reporte_bitacora_vochotech.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="card list-card">
      <div className="list-header">
        <div className="search-wrapper">
          <input 
            type="text" 
            placeholder="🔍 Filtrar por servicio o diagnóstico..." 
            value={busqueda} 
            onChange={(e) => setBusqueda(e.target.value)} 
            className="search-input"
          />
        </div>
        <button onClick={exportarCSV} className="btn-export" disabled={registros.length === 0}>
          📊 Exportar Datos
        </button>
      </div>
      
      {registros.length === 0 ? (
        <div className="empty-state">
          <p>No se encontraron registros coincidentes en la base de datos local.</p>
        </div>
      ) : (
        <div className="table-responsive">
          <table className="professional-table">
            <thead>
              <tr>
                <th>Fecha</th>
                <th>Servicio / Incidencia</th>
                <th>Kilometraje</th>
                <th>Notas Técnicas</th>
                <th style={{ textAlign: 'center' }}>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {registros.map((reg) => {
                const esAlerta = reg.servicio.toLowerCase().includes('alerta');
                return (
                  <tr key={reg.id} className={esAlerta ? 'row-alert' : ''}>
                    <td className="cell-date">{reg.fecha}</td>
                    <td className="fw-bold cell-service">
                      {esAlerta && <span className="alert-dot"></span>}
                      {reg.servicio}
                    </td>
                    <td className="cell-km">
                      {reg.kilometraje ? `${parseInt(reg.kilometraje, 10).toLocaleString()} km` : 'N/A'}
                    </td>
                    <td className="text-muted-cell">{reg.notas}</td>
                    <td style={{ textAlign: 'center' }}>
                      <button onClick={() => onEliminar(reg.id)} className="btn-delete" title="Remover de la base de datos">
                        Eliminar
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

/* ==========================================================================
   2. COMPONENTE RAÍZ (GESTIÓN DE ESTADOS GLOBALES Y PERSISTENCIA)
   ========================================================================== */
export default function App() {
  // Inicialización diferida del estado mediante lectura estructurada en localStorage
  const [registros, setRegistros] = useState(() => {
    const datosPersistidos = localStorage.getItem('vocho_tech_logs');
    return datosPersistidos ? JSON.parse(datosPersistidos) : [
      { 
        id: 1, 
        servicio: 'Cambio de aceite preventivo', 
        fecha: '2026-06-20', 
        kilometraje: '135000', 
        notas: 'Mantenimiento de rutina utilizando aceite 20W-50 multigrado. Filtros reemplazados con éxito.' 
      }
    ];
  });

  const [busqueda, setBusqueda] = useState('');

  // Sincronización atómica del estado local al disco duro del navegador (Persistencia Completa)
  useEffect(() => {
    localStorage.setItem('vocho_tech_logs', JSON.stringify(registros));
  }, [registros]);

  const agregarRegistro = (nuevoRegistro) => {
    setRegistros([nuevoRegistro, ...registros]);
  };

  const eliminarRegistro = (id) => {
    setRegistros(registros.filter(reg => reg.id !== id));
  };

  // Pipeline de filtrado en tiempo real sin mutación de estado primario
  const registrosFiltrados = registros.filter(reg => 
    reg.servicio.toLowerCase().includes(busqueda.toLowerCase()) ||
    reg.notas.toLowerCase().includes(busqueda.toLowerCase())
  );

  return (
    <div className="dashboard-layout">
      <Header />
      <main className="dashboard-content">
        <MetricasGiga registros={registros} />
        <div className="dashboard-grid">
          <div className="grid-sidebar">
            <FormularioMantenimiento onAgregar={agregarRegistro} />
          </div>
          <div className="grid-main">
            <ListaRegistros 
              registros={registrosFiltrados} 
              onEliminar={eliminarRegistro} 
              busqueda={busqueda}
              setBusqueda={setBusqueda}
            />
          </div>
        </div>
      </main>
    </div>
  );
}
import { useState, useEffect, useMemo } from "react";

const DAYS = ["Dom", "Lun", "Mar", "Mié", "Jue", "Vie", "Sáb"];
const DAYS_FULL = ["Domingo", "Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado"];
const MONTHS = ["Enero","Febrero","Marzo","Abril","Mayo","Junio","Julio","Agosto","Septiembre","Octubre","Noviembre","Diciembre"];

const initialPatients = [
  { id: 1, name: "María García", email: "maria@mail.com", phone: "11-2345-6789", dob: "1985-03-12", notes: "Paciente con antecedentes de hipertensión. Última consulta: control de rutina. Medicación actual: Enalapril 10mg.", lastVisit: "2026-03-15" },
  { id: 2, name: "Carlos López", email: "carlos@mail.com", phone: "11-3456-7890", dob: "1990-07-22", notes: "Primera consulta por dolor lumbar crónico. Derivado por traumatología.", lastVisit: "2026-03-20" },
  { id: 3, name: "Ana Rodríguez", email: "ana@mail.com", phone: "11-4567-8901", dob: "1978-11-05", notes: "Seguimiento post-operatorio. Evolución favorable. Próximo control en 2 semanas.", lastVisit: "2026-03-25" },
  { id: 4, name: "Juan Martínez", email: "juan@mail.com", phone: "11-5678-9012", dob: "2000-01-18", notes: "", lastVisit: null },
];

const generateSlots = () => {
  const slots = [];
  const today = new Date(2026, 3, 1);
  for (let d = 0; d < 60; d++) {
    const date = new Date(today);
    date.setDate(today.getDate() + d);
    if (date.getDay() === 0) continue;
    const hours = date.getDay() === 6 ? ["09:00","09:30","10:00","10:30","11:00","11:30"] : ["09:00","09:30","10:00","10:30","11:00","11:30","14:00","14:30","15:00","15:30","16:00","16:30","17:00","17:30"];
    hours.forEach(h => {
      slots.push({ date: date.toISOString().split("T")[0], time: h, available: true });
    });
  }
  return slots;
};

const initialAppointments = [
  { id: 1, patientId: 1, patientName: "María García", date: "2026-04-02", time: "09:00", status: "confirmed", reason: "Control de rutina", recurring: false, seriesId: null },
  { id: 2, patientId: 2, patientName: "Carlos López", date: "2026-04-02", time: "10:00", status: "confirmed", reason: "Dolor lumbar", recurring: false, seriesId: null },
  { id: 3, patientId: 3, patientName: "Ana Rodríguez", date: "2026-04-03", time: "14:00", status: "confirmed", reason: "Control post-operatorio", recurring: true, seriesId: "series-ana-1" },
  { id: 31, patientId: 3, patientName: "Ana Rodríguez", date: "2026-04-10", time: "14:00", status: "confirmed", reason: "Control post-operatorio", recurring: true, seriesId: "series-ana-1" },
  { id: 32, patientId: 3, patientName: "Ana Rodríguez", date: "2026-04-17", time: "14:00", status: "confirmed", reason: "Control post-operatorio", recurring: true, seriesId: "series-ana-1" },
  { id: 33, patientId: 3, patientName: "Ana Rodríguez", date: "2026-04-24", time: "14:00", status: "confirmed", reason: "Control post-operatorio", recurring: true, seriesId: "series-ana-1" },
  { id: 4, patientId: 1, patientName: "María García", date: "2026-04-07", time: "11:00", status: "confirmed", reason: "Resultados de laboratorio", recurring: false, seriesId: null },
];

const initialNotifications = [
  { id: 1, text: "María García confirmó su turno para el 02/04 a las 09:00", time: "Hace 2 horas", read: false, forRole: "professional" },
  { id: 2, text: "Carlos López solicitó un nuevo turno para el 02/04 a las 10:00", time: "Hace 5 horas", read: false, forRole: "professional" },
  { id: 3, text: "Ana Rodríguez activó turno recurrente: Jueves 14:00 (4 semanas)", time: "Hace 8 horas", read: false, forRole: "professional" },
  { id: 4, text: "Recordatorio: Tenés 3 turnos programados para mañana", time: "Hace 1 día", read: true, forRole: "professional" },
  { id: 5, text: "Tu turno con Dr. Fernández es el 02/04 a las 09:00", time: "Hace 1 hora", read: false, forRole: "patient" },
  { id: 6, text: "Recordatorio: Tu turno es en 48hs. Podés modificarlo hasta 36hs antes.", time: "Hace 3 horas", read: false, forRole: "patient" },
];

const css = `
@import url('https://fonts.googleapis.com/css2?family=DM+Sans:ital,opsz,wght@0,9..40,300;0,9..40,400;0,9..40,500;0,9..40,600;0,9..40,700&family=Playfair+Display:wght@400;500;600;700&display=swap');

:root {
  --bg: #F7F5F2; --bg-card: #FFFFFF; --bg-sidebar: #1B2B3A; --bg-sidebar-hover: #243848;
  --bg-sidebar-active: #2D4A5E; --text-primary: #1A1A1A; --text-secondary: #6B7280;
  --text-sidebar: #CBD5E1; --accent: #2A9D8F; --accent-light: #E8F5F3; --accent-dark: #1F7A6F;
  --danger: #E63946; --danger-light: #FDE8EA; --warning: #E9A820; --warning-light: #FEF5E0;
  --success: #2A9D8F; --success-light: #E8F5F3; --purple: #7C3AED; --purple-light: #F3EEFF;
  --border: #E5E7EB; --shadow: 0 1px 3px rgba(0,0,0,0.06), 0 1px 2px rgba(0,0,0,0.04);
  --shadow-md: 0 4px 12px rgba(0,0,0,0.08); --shadow-lg: 0 10px 30px rgba(0,0,0,0.1);
  --radius: 12px; --radius-sm: 8px;
  --font-body: 'DM Sans', sans-serif; --font-display: 'Playfair Display', serif;
}
* { margin: 0; padding: 0; box-sizing: border-box; }
body { font-family: var(--font-body); background: var(--bg); color: var(--text-primary); }
.app-container { display: flex; height: 100vh; overflow: hidden; background: var(--bg); }

.login-page { display: flex; align-items: center; justify-content: center; height: 100vh; width: 100%; background: linear-gradient(135deg, #1B2B3A 0%, #2A9D8F 100%); position: relative; overflow: hidden; }
.login-page::before { content: ''; position: absolute; width: 600px; height: 600px; background: radial-gradient(circle, rgba(42,157,143,0.15) 0%, transparent 70%); top: -200px; right: -100px; border-radius: 50%; }
.login-page::after { content: ''; position: absolute; width: 400px; height: 400px; background: radial-gradient(circle, rgba(255,255,255,0.05) 0%, transparent 70%); bottom: -100px; left: -50px; border-radius: 50%; }
.login-card { background: var(--bg-card); border-radius: 20px; padding: 48px; width: 440px; max-width: 90vw; box-shadow: var(--shadow-lg); position: relative; z-index: 1; animation: slideUp 0.5s ease-out; }
@keyframes slideUp { from { opacity: 0; transform: translateY(20px); } to { opacity: 1; transform: translateY(0); } }
.login-card h1 { font-family: var(--font-display); font-size: 28px; margin-bottom: 4px; color: var(--bg-sidebar); }
.login-card .subtitle { color: var(--text-secondary); font-size: 14px; margin-bottom: 32px; }
.login-card .logo-icon { font-size: 40px; margin-bottom: 16px; display: block; }

.role-selector { display: flex; gap: 12px; margin-bottom: 28px; }
.role-btn { flex: 1; padding: 14px; border: 2px solid var(--border); border-radius: var(--radius); background: transparent; cursor: pointer; text-align: center; transition: all 0.2s; font-family: var(--font-body); font-size: 14px; font-weight: 500; color: var(--text-secondary); }
.role-btn:hover { border-color: var(--accent); color: var(--accent); }
.role-btn.active { border-color: var(--accent); background: var(--accent-light); color: var(--accent-dark); }
.role-btn .role-icon { font-size: 24px; display: block; margin-bottom: 6px; }

.input-group { margin-bottom: 16px; }
.input-group label { display: block; font-size: 13px; font-weight: 500; color: var(--text-secondary); margin-bottom: 6px; }
.input-group input, .input-group select, .input-group textarea { width: 100%; padding: 12px 14px; border: 1.5px solid var(--border); border-radius: var(--radius-sm); font-family: var(--font-body); font-size: 14px; outline: none; transition: border-color 0.2s; background: #FAFAFA; }
.input-group input:focus, .input-group select:focus, .input-group textarea:focus { border-color: var(--accent); background: white; }
.input-group textarea { resize: vertical; min-height: 80px; }

.btn-primary { width: 100%; padding: 14px; background: var(--accent); color: white; border: none; border-radius: var(--radius-sm); font-family: var(--font-body); font-size: 15px; font-weight: 600; cursor: pointer; transition: all 0.2s; margin-top: 8px; }
.btn-primary:hover { background: var(--accent-dark); transform: translateY(-1px); box-shadow: var(--shadow-md); }
.btn-secondary { padding: 10px 20px; background: transparent; color: var(--accent); border: 1.5px solid var(--accent); border-radius: var(--radius-sm); font-family: var(--font-body); font-size: 13px; font-weight: 600; cursor: pointer; transition: all 0.2s; }
.btn-secondary:hover { background: var(--accent-light); }

.btn-sm { padding: 6px 14px; font-size: 12px; border-radius: 6px; font-weight: 600; border: none; cursor: pointer; transition: all 0.2s; font-family: var(--font-body); }
.btn-sm.accent { background: var(--accent); color: white; }
.btn-sm.accent:hover { background: var(--accent-dark); }
.btn-sm.outline { background: transparent; color: var(--accent); border: 1px solid var(--accent); }
.btn-sm.outline:hover { background: var(--accent-light); }
.btn-sm.danger { background: transparent; color: var(--danger); border: 1px solid var(--danger); }
.btn-sm.danger:hover { background: var(--danger-light); }
.btn-sm.purple { background: var(--purple); color: white; border: none; }
.btn-sm.purple:hover { background: #6D28D9; }
.btn-sm.purple-outline { background: transparent; color: var(--purple); border: 1px solid var(--purple); }
.btn-sm.purple-outline:hover { background: var(--purple-light); }

.sidebar { width: 260px; min-width: 260px; background: var(--bg-sidebar); color: var(--text-sidebar); display: flex; flex-direction: column; padding: 24px 16px; }
.sidebar-logo { font-family: var(--font-display); font-size: 22px; color: white; padding: 0 12px 24px; display: flex; align-items: center; gap: 10px; }
.sidebar-logo span { font-size: 28px; }
.sidebar-nav { flex: 1; display: flex; flex-direction: column; gap: 4px; }
.sidebar-item { display: flex; align-items: center; gap: 12px; padding: 12px 14px; border-radius: var(--radius-sm); cursor: pointer; transition: all 0.15s; font-size: 14px; font-weight: 400; color: var(--text-sidebar); border: none; background: transparent; width: 100%; text-align: left; font-family: var(--font-body); }
.sidebar-item:hover { background: var(--bg-sidebar-hover); color: white; }
.sidebar-item.active { background: var(--bg-sidebar-active); color: white; font-weight: 500; }
.sidebar-item .icon { font-size: 18px; width: 24px; text-align: center; }
.sidebar-user { border-top: 1px solid rgba(255,255,255,0.1); padding-top: 16px; margin-top: 8px; display: flex; align-items: center; gap: 10px; font-size: 13px; }
.sidebar-user .avatar { width: 36px; height: 36px; border-radius: 50%; background: var(--accent); display: flex; align-items: center; justify-content: center; font-weight: 600; color: white; font-size: 14px; }
.sidebar-user .info { flex: 1; }
.sidebar-user .info .name { color: white; font-weight: 500; }
.sidebar-user .info .role { color: var(--text-sidebar); font-size: 11px; }
.sidebar-logout { background: none; border: none; color: var(--text-sidebar); cursor: pointer; font-size: 16px; padding: 4px; border-radius: 4px; transition: color 0.2s; }
.sidebar-logout:hover { color: var(--danger); }

.main-content { flex: 1; overflow-y: auto; padding: 28px 32px; }
.page-header { margin-bottom: 28px; }
.page-header h2 { font-family: var(--font-display); font-size: 26px; color: var(--bg-sidebar); }
.page-header p { color: var(--text-secondary); font-size: 14px; margin-top: 4px; }

.card { background: var(--bg-card); border-radius: var(--radius); padding: 24px; box-shadow: var(--shadow); border: 1px solid var(--border); margin-bottom: 16px; }
.card-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px; }
.card-header h3 { font-size: 16px; font-weight: 600; }

.calendar-grid { display: grid; grid-template-columns: repeat(7, 1fr); gap: 2px; }
.cal-header { text-align: center; font-size: 12px; font-weight: 600; color: var(--text-secondary); padding: 8px 0; }
.cal-day { text-align: center; padding: 10px 4px; border-radius: 8px; cursor: pointer; font-size: 14px; transition: all 0.15s; position: relative; }
.cal-day:hover { background: var(--accent-light); }
.cal-day.today { font-weight: 700; color: var(--accent); }
.cal-day.selected { background: var(--accent); color: white; font-weight: 600; }
.cal-day.has-appointments::after { content: ''; position: absolute; bottom: 4px; left: 50%; transform: translateX(-50%); width: 5px; height: 5px; border-radius: 50%; background: var(--accent); }
.cal-day.selected.has-appointments::after { background: white; }
.cal-day.other-month { color: #D1D5DB; }

.appointment-item { display: flex; align-items: center; gap: 16px; padding: 14px 16px; border-radius: var(--radius-sm); border: 1px solid var(--border); margin-bottom: 8px; transition: all 0.15s; }
.appointment-item:hover { border-color: var(--accent); box-shadow: var(--shadow); }
.appointment-item.recurring-item { border-left: 3px solid var(--purple); }
.appt-time { font-size: 14px; font-weight: 600; color: var(--accent); min-width: 50px; padding-right: 16px; border-right: 2px solid var(--accent-light); }
.appt-info { flex: 1; }
.appt-info .name { font-weight: 600; font-size: 14px; display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
.appt-info .reason { font-size: 12px; color: var(--text-secondary); margin-top: 2px; }
.appt-actions { display: flex; gap: 6px; flex-wrap: wrap; }

.status-badge { display: inline-flex; align-items: center; gap: 4px; padding: 3px 10px; border-radius: 20px; font-size: 11px; font-weight: 600; }
.status-badge.confirmed { background: var(--success-light); color: var(--success); }
.status-badge.pending { background: var(--warning-light); color: var(--warning); }
.status-badge.cancelled { background: var(--danger-light); color: var(--danger); }
.status-badge.recurring { background: var(--purple-light); color: var(--purple); }

.slots-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 8px; }
.slot-btn { padding: 10px; border: 1.5px solid var(--border); border-radius: var(--radius-sm); background: white; cursor: pointer; font-family: var(--font-body); font-size: 13px; font-weight: 500; transition: all 0.15s; color: var(--text-primary); }
.slot-btn:hover { border-color: var(--accent); color: var(--accent); background: var(--accent-light); }
.slot-btn.selected { border-color: var(--accent); background: var(--accent); color: white; }
.slot-btn.taken { background: #F3F4F6; color: #9CA3AF; cursor: not-allowed; border-color: transparent; }

.patient-card { display: flex; gap: 16px; padding: 16px; border-radius: var(--radius-sm); border: 1px solid var(--border); margin-bottom: 10px; cursor: pointer; transition: all 0.15s; }
.patient-card:hover { border-color: var(--accent); box-shadow: var(--shadow); }
.patient-card.active { border-color: var(--accent); background: var(--accent-light); }
.patient-avatar { width: 44px; height: 44px; border-radius: 50%; background: linear-gradient(135deg, var(--accent), var(--accent-dark)); display: flex; align-items: center; justify-content: center; color: white; font-weight: 600; font-size: 16px; flex-shrink: 0; }
.patient-info .name { font-weight: 600; font-size: 14px; }
.patient-info .detail { font-size: 12px; color: var(--text-secondary); margin-top: 2px; }

.notif-item { display: flex; gap: 12px; padding: 14px; border-radius: var(--radius-sm); border: 1px solid var(--border); margin-bottom: 8px; transition: all 0.15s; }
.notif-item.unread { background: var(--accent-light); border-color: var(--accent); }
.notif-dot { width: 8px; height: 8px; border-radius: 50%; background: var(--accent); flex-shrink: 0; margin-top: 6px; }
.notif-dot.read { background: transparent; }
.notif-text { font-size: 13px; line-height: 1.5; }
.notif-time { font-size: 11px; color: var(--text-secondary); margin-top: 4px; }

.preview-panel { background: linear-gradient(135deg, #F0FAF8 0%, #E8F5F3 100%); border: 1px solid var(--accent); border-radius: var(--radius); padding: 24px; }
.preview-header { display: flex; align-items: center; gap: 16px; margin-bottom: 20px; }
.preview-avatar { width: 56px; height: 56px; border-radius: 50%; background: linear-gradient(135deg, var(--accent), var(--accent-dark)); display: flex; align-items: center; justify-content: center; color: white; font-weight: 700; font-size: 20px; }
.preview-section { margin-bottom: 16px; }
.preview-section h4 { font-size: 12px; font-weight: 600; color: var(--text-secondary); text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 6px; }
.preview-section p { font-size: 14px; line-height: 1.6; }

.stats-row { display: grid; grid-template-columns: repeat(auto-fit, minmax(160px, 1fr)); gap: 16px; margin-bottom: 24px; }
.stat-card { background: var(--bg-card); border-radius: var(--radius); padding: 20px; box-shadow: var(--shadow); border: 1px solid var(--border); }
.stat-card .label { font-size: 12px; color: var(--text-secondary); font-weight: 500; }
.stat-card .value { font-size: 28px; font-weight: 700; color: var(--bg-sidebar); margin-top: 4px; font-family: var(--font-display); }
.stat-card .sub { font-size: 12px; color: var(--accent); margin-top: 2px; }

.modal-overlay { position: fixed; top: 0; left: 0; width: 100%; height: 100%; background: rgba(0,0,0,0.4); display: flex; align-items: center; justify-content: center; z-index: 1000; animation: fadeIn 0.2s; }
@keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
.modal { background: var(--bg-card); border-radius: 16px; padding: 32px; width: 520px; max-width: 90vw; max-height: 80vh; overflow-y: auto; box-shadow: var(--shadow-lg); animation: slideUp 0.3s ease-out; }
.modal h3 { font-family: var(--font-display); font-size: 20px; margin-bottom: 20px; }
.modal-actions { display: flex; gap: 12px; justify-content: flex-end; margin-top: 24px; }

.two-cols { display: grid; grid-template-columns: 1fr 1fr; gap: 24px; }
@media (max-width: 900px) { .two-cols { grid-template-columns: 1fr; } }
.three-cols { display: grid; grid-template-columns: 340px 1fr; gap: 24px; }
@media (max-width: 1000px) { .three-cols { grid-template-columns: 1fr; } }

.empty-state { text-align: center; padding: 40px; color: var(--text-secondary); }
.empty-state .icon { font-size: 40px; margin-bottom: 12px; }
.empty-state p { font-size: 14px; }

.toast { position: fixed; bottom: 24px; right: 24px; background: var(--bg-sidebar); color: white; padding: 14px 24px; border-radius: var(--radius-sm); font-size: 14px; box-shadow: var(--shadow-lg); animation: slideUp 0.3s ease-out; z-index: 2000; display: flex; align-items: center; gap: 10px; }

.recurring-toggle { display: flex; align-items: center; gap: 12px; padding: 16px; background: var(--purple-light); border: 1.5px solid transparent; border-radius: var(--radius-sm); margin-bottom: 16px; cursor: pointer; transition: all 0.2s; user-select: none; }
.recurring-toggle.active { border-color: var(--purple); background: #EDE5FF; }
.recurring-toggle:hover { border-color: var(--purple); }
.toggle-switch { width: 44px; height: 24px; border-radius: 12px; background: #D1D5DB; position: relative; transition: background 0.2s; flex-shrink: 0; }
.toggle-switch.on { background: var(--purple); }
.toggle-switch::after { content: ''; position: absolute; width: 18px; height: 18px; border-radius: 50%; background: white; top: 3px; left: 3px; transition: transform 0.2s; box-shadow: 0 1px 3px rgba(0,0,0,0.2); }
.toggle-switch.on::after { transform: translateX(20px); }
.toggle-label { font-size: 14px; font-weight: 500; }
.toggle-label .sub { font-size: 12px; color: var(--text-secondary); font-weight: 400; margin-top: 2px; }

.weeks-selector { display: flex; gap: 8px; margin-top: 12px; flex-wrap: wrap; }
.week-chip { padding: 8px 16px; border: 1.5px solid var(--border); border-radius: 20px; background: white; cursor: pointer; font-family: var(--font-body); font-size: 13px; font-weight: 500; transition: all 0.15s; }
.week-chip:hover { border-color: var(--purple); color: var(--purple); }
.week-chip.selected { border-color: var(--purple); background: var(--purple); color: white; }

.recurring-preview { margin-top: 12px; padding: 12px 16px; background: #FAFAFA; border-radius: var(--radius-sm); border: 1px dashed var(--border); }
.recurring-preview h5 { font-size: 12px; font-weight: 600; color: var(--text-secondary); margin-bottom: 8px; text-transform: uppercase; letter-spacing: 0.5px; }
.recurring-preview .date-list { display: flex; flex-wrap: wrap; gap: 6px; }
.recurring-preview .date-chip { padding: 4px 10px; background: var(--purple-light); border-radius: 12px; font-size: 12px; color: var(--purple); font-weight: 500; }
`;

// ============ HELPERS ============
function getCalendarDays(year, month) {
  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const daysInPrev = new Date(year, month, 0).getDate();
  const days = [];
  for (let i = firstDay - 1; i >= 0; i--) days.push({ day: daysInPrev - i, current: false });
  for (let i = 1; i <= daysInMonth; i++) days.push({ day: i, current: true });
  const remaining = 42 - days.length;
  for (let i = 1; i <= remaining; i++) days.push({ day: i, current: false });
  return days;
}
function formatDate(ds) { const d = new Date(ds + "T12:00:00"); return `${d.getDate().toString().padStart(2,"0")}/${(d.getMonth()+1).toString().padStart(2,"0")}/${d.getFullYear()}`; }
function canModify(ds, ts) { const a = new Date(`${ds}T${ts}:00`); const now = new Date(2026,3,1,10,0); return (a - now) / 36e5 > 36; }
function getInitials(n) { return n.split(" ").map(x => x[0]).join("").toUpperCase(); }
function calculateAge(dob) { const d = new Date(dob); const now = new Date(2026,3,1); let age = now.getFullYear()-d.getFullYear(); if (now.getMonth()<d.getMonth()||(now.getMonth()===d.getMonth()&&now.getDate()<d.getDate())) age--; return age; }
function getRecurringDates(start, weeks) { const dates = []; const s = new Date(start+"T12:00:00"); for (let i=0;i<weeks;i++){const d=new Date(s);d.setDate(s.getDate()+i*7);dates.push(d.toISOString().split("T")[0]);} return dates; }
function getDayName(ds) { return DAYS_FULL[new Date(ds+"T12:00:00").getDay()]; }

// ============ SHARED COMPONENTS ============
function Toast({ message, onClose }) { useEffect(() => { const t = setTimeout(onClose, 3000); return () => clearTimeout(t); }, []); return <div className="toast">✓ {message}</div>; }
function Modal({ children, onClose }) { return <div className="modal-overlay" onClick={onClose}><div className="modal" onClick={e => e.stopPropagation()}>{children}</div></div>; }
function RecurringBadge() { return <span className="status-badge recurring">🔁 Semanal</span>; }

function Calendar({ selectedDate, onSelectDate, appointmentDates, month, year, onChangeMonth }) {
  const days = getCalendarDays(year, month);
  const today = new Date(2026, 3, 1);
  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
        <button className="btn-sm outline" onClick={() => onChangeMonth(-1)}>←</button>
        <span style={{ fontWeight: 600, fontSize: 15 }}>{MONTHS[month]} {year}</span>
        <button className="btn-sm outline" onClick={() => onChangeMonth(1)}>→</button>
      </div>
      <div className="calendar-grid">
        {DAYS.map(d => <div key={d} className="cal-header">{d}</div>)}
        {days.map((d, i) => {
          const dateStr = d.current ? `${year}-${String(month+1).padStart(2,"0")}-${String(d.day).padStart(2,"0")}` : "";
          const isToday = d.current && d.day === today.getDate() && month === today.getMonth() && year === today.getFullYear();
          return (
            <div key={i} className={`cal-day ${!d.current?"other-month":""} ${isToday?"today":""} ${dateStr===selectedDate?"selected":""} ${appointmentDates.includes(dateStr)?"has-appointments":""}`}
              onClick={() => d.current && onSelectDate(dateStr)}>{d.day}</div>
          );
        })}
      </div>
    </div>
  );
}

function SeriesModal({ appt, onClose, onCancelSingle, onCancelFuture, onCancelAll }) {
  return (
    <Modal onClose={onClose}>
      <h3>🔁 Gestionar Turno Recurrente</h3>
      <div style={{ background: "var(--purple-light)", padding: 16, borderRadius: 8, marginBottom: 16 }}>
        <div style={{ fontWeight: 600, color: "var(--purple)" }}>{appt.patientName || getDayName(appt.date)} · {getDayName(appt.date)}</div>
        <div style={{ fontSize: 13, marginTop: 4 }}>{appt.time} hs — {appt.reason}</div>
      </div>
      <p style={{ fontSize: 14, marginBottom: 12, color: "var(--text-secondary)" }}>¿Qué querés hacer con esta serie?</p>
      <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        <button className="btn-sm danger" style={{ padding: "12px 16px", fontSize: 13, textAlign: "left" }} onClick={() => onCancelSingle(appt.id)}>✕ Cancelar solo este turno ({formatDate(appt.date)})</button>
        <button className="btn-sm danger" style={{ padding: "12px 16px", fontSize: 13, textAlign: "left" }} onClick={() => onCancelFuture(appt.seriesId, appt.date)}>↓ Cancelar este y los siguientes</button>
        <button className="btn-sm danger" style={{ padding: "12px 16px", fontSize: 13, textAlign: "left" }} onClick={() => onCancelAll(appt.seriesId)}>✕ Cancelar toda la serie completa</button>
      </div>
      <div className="modal-actions"><button className="btn-secondary" onClick={onClose}>Volver</button></div>
    </Modal>
  );
}

// ============ PROFESSIONAL PAGES ============
function ProfDashboard({ appointments, patients, onNavigate }) {
  const todayAppts = appointments.filter(a => a.date === "2026-04-01" && a.status !== "cancelled");
  const tomorrowAppts = appointments.filter(a => a.date === "2026-04-02" && a.status !== "cancelled");
  const weekAppts = appointments.filter(a => a.status !== "cancelled");
  const recurringCount = [...new Set(appointments.filter(a => a.recurring && a.status !== "cancelled").map(a => a.seriesId))].length;
  return (
    <div>
      <div className="page-header"><h2>Panel Principal</h2><p>Miércoles, 1 de Abril 2026</p></div>
      <div className="stats-row">
        <div className="stat-card"><div className="label">Turnos Hoy</div><div className="value">{todayAppts.length}</div><div className="sub">{todayAppts.length===0?"Sin turnos":"En agenda"}</div></div>
        <div className="stat-card"><div className="label">Turnos Mañana</div><div className="value">{tomorrowAppts.length}</div><div className="sub">{tomorrowAppts.length} pacientes</div></div>
        <div className="stat-card"><div className="label">Total Semana</div><div className="value">{weekAppts.length}</div><div className="sub">Turnos confirmados</div></div>
        <div className="stat-card" style={{borderLeft:"3px solid var(--purple)"}}><div className="label">Series Recurrentes</div><div className="value" style={{color:"var(--purple)"}}>{recurringCount}</div><div className="sub" style={{color:"var(--purple)"}}>Turnos semanales activos</div></div>
      </div>
      <div className="two-cols">
        <div className="card">
          <div className="card-header"><h3>📋 Próximos Turnos</h3><button className="btn-sm outline" onClick={() => onNavigate("agenda")}>Ver agenda</button></div>
          {tomorrowAppts.length===0&&todayAppts.length===0 ? <div className="empty-state"><div className="icon">📅</div><p>No hay turnos próximos</p></div> :
            [...todayAppts,...tomorrowAppts].slice(0,5).map(a => (
              <div key={a.id} className={`appointment-item ${a.recurring?"recurring-item":""}`}>
                <div className="appt-time">{a.time}</div>
                <div className="appt-info"><div className="name">{a.patientName} {a.recurring&&<RecurringBadge/>}</div><div className="reason">{formatDate(a.date)} — {a.reason}</div></div>
                <span className={`status-badge ${a.status}`}>{a.status==="confirmed"?"Confirmado":"Pendiente"}</span>
              </div>
          ))}
        </div>
        <div className="card">
          <div className="card-header"><h3>🔔 Notificaciones</h3></div>
          {initialNotifications.filter(n => n.forRole==="professional").slice(0,4).map(n => (
            <div key={n.id} className={`notif-item ${!n.read?"unread":""}`}><div className={`notif-dot ${n.read?"read":""}`}/><div><div className="notif-text">{n.text}</div><div className="notif-time">{n.time}</div></div></div>
          ))}
        </div>
      </div>
    </div>
  );
}

function ProfAgenda({ appointments, patients, setAppointments, setToast }) {
  const [calMonth, setCalMonth] = useState(3);
  const [calYear, setCalYear] = useState(2026);
  const [selectedDate, setSelectedDate] = useState("2026-04-02");
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [seriesModal, setSeriesModal] = useState(null);

  const apptDates = [...new Set(appointments.filter(a => a.status!=="cancelled").map(a => a.date))];
  const dayAppts = appointments.filter(a => a.date===selectedDate && a.status!=="cancelled");
  const patient = selectedPatient ? patients.find(p => p.id===selectedPatient) : null;

  const cancelSingle = id => { setAppointments(prev => prev.map(a => a.id===id?{...a,status:"cancelled"}:a)); setSeriesModal(null); setToast("Turno cancelado"); };
  const cancelFuture = (sid, from) => { setAppointments(prev => prev.map(a => a.seriesId===sid&&a.date>=from?{...a,status:"cancelled"}:a)); setSeriesModal(null); setToast("Turnos futuros cancelados"); };
  const cancelAll = sid => { setAppointments(prev => prev.map(a => a.seriesId===sid?{...a,status:"cancelled"}:a)); setSeriesModal(null); setToast("Serie completa cancelada"); };

  return (
    <div>
      <div className="page-header"><h2>Agenda</h2><p>Gestión de turnos y disponibilidad</p></div>
      <div className="three-cols">
        <div><div className="card">
          <Calendar selectedDate={selectedDate} onSelectDate={setSelectedDate} appointmentDates={apptDates} month={calMonth} year={calYear}
            onChangeMonth={d => { let m=calMonth+d,y=calYear; if(m>11){m=0;y++;}else if(m<0){m=11;y--;} setCalMonth(m);setCalYear(y); }} />
        </div></div>
        <div>
          <div className="card">
            <div className="card-header"><h3>Turnos del {formatDate(selectedDate)}</h3></div>
            {dayAppts.length===0 ? <div className="empty-state"><div className="icon">📅</div><p>No hay turnos para esta fecha</p></div> :
              dayAppts.map(a => (
                <div key={a.id} className={`appointment-item ${a.recurring?"recurring-item":""}`} onClick={() => setSelectedPatient(a.patientId)} style={{cursor:"pointer"}}>
                  <div className="appt-time">{a.time}</div>
                  <div className="appt-info"><div className="name">{a.patientName} {a.recurring&&<RecurringBadge/>}</div><div className="reason">{a.reason}</div></div>
                  <div className="appt-actions">
                    {a.recurring ? <button className="btn-sm purple-outline" onClick={e=>{e.stopPropagation();setSeriesModal(a);}}>Gestionar</button>
                      : <button className="btn-sm danger" onClick={e=>{e.stopPropagation();cancelSingle(a.id);}}>Cancelar</button>}
                  </div>
                </div>
            ))}
          </div>
          {patient && (
            <div className="preview-panel" style={{animation:"slideUp 0.3s ease-out"}}>
              <div className="preview-header">
                <div className="preview-avatar">{getInitials(patient.name)}</div>
                <div><div style={{fontWeight:700,fontSize:18}}>{patient.name}</div><div style={{fontSize:13,color:"var(--text-secondary)"}}>{calculateAge(patient.dob)} años · {patient.phone}</div></div>
              </div>
              <div className="preview-section"><h4>📧 Email</h4><p>{patient.email}</p></div>
              <div className="preview-section"><h4>📝 Última Nota Clínica</h4><p>{patient.notes||"Sin notas registradas."}</p></div>
              {patient.lastVisit&&<div className="preview-section"><h4>📅 Última Visita</h4><p>{formatDate(patient.lastVisit)}</p></div>}
              <button className="btn-sm outline" onClick={() => setSelectedPatient(null)} style={{marginTop:8}}>Cerrar</button>
            </div>
          )}
        </div>
      </div>
      {seriesModal && <SeriesModal appt={seriesModal} onClose={() => setSeriesModal(null)} onCancelSingle={cancelSingle} onCancelFuture={cancelFuture} onCancelAll={cancelAll} />}
    </div>
  );
}

function ProfPatients({ patients, setPatients, setToast }) {
  const [selected, setSelected] = useState(null);
  const [editing, setEditing] = useState(false);
  const [editNotes, setEditNotes] = useState("");
  const patient = selected!==null ? patients.find(p => p.id===selected) : null;
  return (
    <div>
      <div className="page-header"><h2>Pacientes</h2><p>Historia clínica y gestión de pacientes</p></div>
      <div className="three-cols">
        <div><div className="card">
          <div className="card-header"><h3>Lista de Pacientes</h3></div>
          {patients.map(p => (
            <div key={p.id} className={`patient-card ${selected===p.id?"active":""}`} onClick={() => {setSelected(p.id);setEditing(false);}}>
              <div className="patient-avatar">{getInitials(p.name)}</div>
              <div className="patient-info"><div className="name">{p.name}</div><div className="detail">{p.phone} · {calculateAge(p.dob)} años</div></div>
            </div>
          ))}
        </div></div>
        <div>
          {!patient ? <div className="card"><div className="empty-state"><div className="icon">👤</div><p>Seleccioná un paciente para ver su historia clínica</p></div></div> : (
            <div className="card" style={{animation:"slideUp 0.2s ease-out"}}>
              <div style={{display:"flex",alignItems:"center",gap:16,marginBottom:24}}>
                <div className="preview-avatar" style={{width:64,height:64,fontSize:24}}>{getInitials(patient.name)}</div>
                <div><h3 style={{fontSize:20,fontFamily:"var(--font-display)"}}>{patient.name}</h3><div style={{fontSize:13,color:"var(--text-secondary)"}}>{calculateAge(patient.dob)} años · Nac. {formatDate(patient.dob)}</div></div>
              </div>
              <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:16,marginBottom:24}}>
                <div className="preview-section"><h4>📧 Email</h4><p>{patient.email}</p></div>
                <div className="preview-section"><h4>📱 Teléfono</h4><p>{patient.phone}</p></div>
                {patient.lastVisit&&<div className="preview-section"><h4>📅 Última Visita</h4><p>{formatDate(patient.lastVisit)}</p></div>}
              </div>
              <div className="preview-section">
                <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:8}}>
                  <h4>📝 Historia Clínica / Notas</h4>
                  {!editing&&<button className="btn-sm accent" onClick={() => {setEditing(true);setEditNotes(patient.notes);}}>Editar</button>}
                </div>
                {editing ? (
                  <div>
                    <div className="input-group"><textarea value={editNotes} onChange={e => setEditNotes(e.target.value)} rows={5} placeholder="Escribí notas clínicas, antecedentes, medicación actual, etc." /></div>
                    <div style={{display:"flex",gap:8}}>
                      <button className="btn-sm accent" onClick={() => {setPatients(prev => prev.map(p => p.id===patient.id?{...p,notes:editNotes}:p));setEditing(false);setToast("Notas actualizadas correctamente");}}>Guardar</button>
                      <button className="btn-sm outline" onClick={() => setEditing(false)}>Cancelar</button>
                    </div>
                  </div>
                ) : <p style={{fontSize:14,lineHeight:1.7,whiteSpace:"pre-wrap",background:"#F9FAFB",padding:16,borderRadius:8}}>{patient.notes||"Sin notas registradas. Hacé clic en 'Editar' para agregar información clínica."}</p>}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function ProfNotifications() {
  const [notifs, setNotifs] = useState(initialNotifications.filter(n => n.forRole==="professional"));
  return (
    <div>
      <div className="page-header"><h2>Notificaciones</h2><p>Actividad reciente y recordatorios</p></div>
      <div className="card">
        <div className="card-header"><h3>Todas las Notificaciones</h3><button className="btn-sm outline" onClick={() => setNotifs(prev => prev.map(n => ({...n,read:true})))}>Marcar todas como leídas</button></div>
        {notifs.map(n => (
          <div key={n.id} className={`notif-item ${!n.read?"unread":""}`} onClick={() => setNotifs(prev => prev.map(x => x.id===n.id?{...x,read:true}:x))} style={{cursor:"pointer"}}>
            <div className={`notif-dot ${n.read?"read":""}`}/><div><div className="notif-text">{n.text}</div><div className="notif-time">{n.time}</div></div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ============ PATIENT PAGES ============
function PatDashboard({ appointments, setAppointments, setToast, onNavigate }) {
  const myAppts = appointments.filter(a => a.patientId===1 && a.status!=="cancelled");
  const [seriesModal, setSeriesModal] = useState(null);

  const cancelSingle = id => { setAppointments(prev => prev.map(a => a.id===id?{...a,status:"cancelled"}:a)); setSeriesModal(null); setToast("Turno cancelado exitosamente"); };
  const cancelFuture = (sid, from) => { setAppointments(prev => prev.map(a => a.seriesId===sid&&a.date>=from?{...a,status:"cancelled"}:a)); setSeriesModal(null); setToast("Turnos futuros cancelados"); };
  const cancelAll = sid => { setAppointments(prev => prev.map(a => a.seriesId===sid?{...a,status:"cancelled"}:a)); setSeriesModal(null); setToast("Serie completa cancelada"); };

  return (
    <div>
      <div className="page-header"><h2>Mis Turnos</h2><p>Bienvenida, María García</p></div>
      <div className="stats-row">
        <div className="stat-card"><div className="label">Próximo Turno</div><div className="value" style={{fontSize:20}}>{myAppts.length>0?formatDate(myAppts[0].date):"—"}</div><div className="sub">{myAppts.length>0?myAppts[0].time+" hs":"Sin turnos"}</div></div>
        <div className="stat-card"><div className="label">Turnos Pendientes</div><div className="value">{myAppts.length}</div><div className="sub">Confirmados</div></div>
        <div className="stat-card" style={{borderLeft:"3px solid var(--purple)"}}><div className="label">Turnos Recurrentes</div><div className="value" style={{color:"var(--purple)"}}>{myAppts.filter(a=>a.recurring).length}</div><div className="sub" style={{color:"var(--purple)"}}>Semanales activos</div></div>
      </div>
      <div className="card">
        <div className="card-header"><h3>📋 Mis Turnos Programados</h3><button className="btn-sm accent" onClick={() => onNavigate("book")}>+ Nuevo Turno</button></div>
        {myAppts.length===0 ? <div className="empty-state"><div className="icon">📅</div><p>No tenés turnos programados</p></div> :
          myAppts.map(a => {
            const mod = canModify(a.date, a.time);
            return (
              <div key={a.id} className={`appointment-item ${a.recurring?"recurring-item":""}`}>
                <div className="appt-time">{a.time}</div>
                <div className="appt-info"><div className="name">{formatDate(a.date)} {a.recurring&&<RecurringBadge/>}</div><div className="reason">{a.reason} · Dr. Fernández</div></div>
                <div className="appt-actions">
                  {mod ? (a.recurring ? <button className="btn-sm purple-outline" onClick={() => setSeriesModal(a)}>Gestionar</button> : <button className="btn-sm danger" onClick={() => cancelSingle(a.id)}>Cancelar</button>)
                    : <span style={{fontSize:11,color:"var(--warning)",fontWeight:600,padding:"6px 10px",background:"var(--warning-light)",borderRadius:20}}>No modificable (&lt;36hs)</span>}
                </div>
              </div>
            );
        })}
      </div>
      <div className="card" style={{marginTop:16}}>
        <div className="card-header"><h3>🔔 Recordatorios</h3></div>
        {initialNotifications.filter(n=>n.forRole==="patient").map(n=>(
          <div key={n.id} className={`notif-item ${!n.read?"unread":""}`}><div className={`notif-dot ${n.read?"read":""}`}/><div><div className="notif-text">{n.text}</div><div className="notif-time">{n.time}</div></div></div>
        ))}
      </div>
      {seriesModal && <SeriesModal appt={seriesModal} onClose={() => setSeriesModal(null)} onCancelSingle={cancelSingle} onCancelFuture={cancelFuture} onCancelAll={cancelAll} />}
    </div>
  );
}

function PatBooking({ appointments, setAppointments, slots, setToast, onNavigate }) {
  const [calMonth, setCalMonth] = useState(3);
  const [calYear, setCalYear] = useState(2026);
  const [selectedDate, setSelectedDate] = useState("");
  const [selectedSlot, setSelectedSlot] = useState("");
  const [reason, setReason] = useState("");
  const [showConfirm, setShowConfirm] = useState(false);
  const [isRecurring, setIsRecurring] = useState(false);
  const [recurringWeeks, setRecurringWeeks] = useState(4);

  const takenSlots = appointments.filter(a => a.date===selectedDate && a.status!=="cancelled").map(a => a.time);
  const availableSlots = slots.filter(s => s.date===selectedDate).map(s => s.time).filter(t => !takenSlots.includes(t));
  const apptDates = [...new Set(slots.map(s => s.date))];
  const recurringDates = selectedDate && isRecurring ? getRecurringDates(selectedDate, recurringWeeks) : [];
  const conflicts = recurringDates.filter(d => appointments.some(a => a.date===d && a.time===selectedSlot && a.status!=="cancelled"));

  const handleBook = () => {
    const seriesId = isRecurring ? `series-${Date.now()}` : null;
    if (isRecurring) {
      const datesToBook = recurringDates.filter(d => !conflicts.includes(d));
      const newAppts = datesToBook.map((d,i) => ({ id: Date.now()+i, patientId:1, patientName:"María García", date:d, time:selectedSlot, status:"confirmed", reason:reason||"Consulta general", recurring:true, seriesId }));
      setAppointments(prev => [...prev, ...newAppts]);
      setToast(`¡${newAppts.length} turnos semanales reservados!`);
    } else {
      setAppointments(prev => [...prev, { id:Date.now(), patientId:1, patientName:"María García", date:selectedDate, time:selectedSlot, status:"confirmed", reason:reason||"Consulta general", recurring:false, seriesId:null }]);
      setToast("¡Turno reservado con éxito!");
    }
    setShowConfirm(false); setSelectedSlot(""); setReason(""); setIsRecurring(false); setRecurringWeeks(4);
    onNavigate("dashboard");
  };

  return (
    <div>
      <div className="page-header"><h2>Reservar Turno</h2><p>Seleccioná fecha y horario disponible</p></div>
      <div className="two-cols">
        <div className="card">
          <h3 style={{marginBottom:16}}>📅 Seleccioná una fecha</h3>
          <Calendar selectedDate={selectedDate} onSelectDate={d=>{setSelectedDate(d);setSelectedSlot("");}} appointmentDates={apptDates}
            month={calMonth} year={calYear} onChangeMonth={d=>{let m=calMonth+d,y=calYear;if(m>11){m=0;y++;}else if(m<0){m=11;y--;}setCalMonth(m);setCalYear(y);}} />
        </div>
        <div>
          <div className="card">
            <h3 style={{marginBottom:16}}>🕐 Horarios Disponibles {selectedDate&&`— ${formatDate(selectedDate)}`}</h3>
            {!selectedDate ? <div className="empty-state"><div className="icon">👆</div><p>Seleccioná una fecha para ver los horarios</p></div>
              : availableSlots.length===0 ? <div className="empty-state"><div className="icon">😔</div><p>No hay horarios disponibles para esta fecha</p></div>
              : <div className="slots-grid">{slots.filter(s=>s.date===selectedDate).map(s=>{
                  const taken=takenSlots.includes(s.time);
                  return <button key={s.time} className={`slot-btn ${taken?"taken":""} ${selectedSlot===s.time?"selected":""}`} disabled={taken} onClick={()=>setSelectedSlot(s.time)}>{s.time} {taken&&"✗"}</button>;
                })}</div>}
          </div>

          {selectedSlot && (
            <div className="card" style={{animation:"slideUp 0.2s ease-out"}}>
              <h3 style={{marginBottom:16}}>📝 Confirmar Turno</h3>
              <div style={{background:"var(--accent-light)",padding:16,borderRadius:8,marginBottom:16}}>
                <div style={{fontWeight:600}}>{formatDate(selectedDate)} a las {selectedSlot} hs</div>
                <div style={{fontSize:13,color:"var(--text-secondary)"}}>Dr. Fernández · {getDayName(selectedDate)}</div>
              </div>
              <div className="input-group">
                <label>Motivo de la consulta</label>
                <input value={reason} onChange={e=>setReason(e.target.value)} placeholder="Ej: Control de rutina, dolor de cabeza..." />
              </div>

              <div className={`recurring-toggle ${isRecurring?"active":""}`} onClick={()=>setIsRecurring(!isRecurring)}>
                <div className={`toggle-switch ${isRecurring?"on":""}`}/>
                <div className="toggle-label">
                  <div>🔁 Repetir todas las semanas</div>
                  <div className="sub">Reservar el mismo día y horario ({getDayName(selectedDate)} {selectedSlot}) por varias semanas</div>
                </div>
              </div>

              {isRecurring && (
                <div style={{animation:"slideUp 0.2s ease-out"}}>
                  <div className="input-group">
                    <label>¿Cuántas semanas?</label>
                    <div className="weeks-selector">
                      {[2,4,6,8,12].map(w => <button key={w} className={`week-chip ${recurringWeeks===w?"selected":""}`} onClick={()=>setRecurringWeeks(w)}>{w} semanas</button>)}
                    </div>
                  </div>
                  <div className="recurring-preview">
                    <h5>Vista previa — {recurringWeeks} turnos los {getDayName(selectedDate)} a las {selectedSlot}</h5>
                    <div className="date-list">
                      {recurringDates.map(d => <span key={d} className="date-chip" style={conflicts.includes(d)?{background:"var(--danger-light)",color:"var(--danger)",textDecoration:"line-through"}:{}}>{formatDate(d)} {conflicts.includes(d)&&"⚠️"}</span>)}
                    </div>
                    {conflicts.length>0 && <p style={{fontSize:12,color:"var(--danger)",marginTop:8}}>⚠️ {conflicts.length} fecha(s) con conflicto serán omitidas.</p>}
                  </div>
                </div>
              )}

              <button className="btn-primary" onClick={()=>setShowConfirm(true)} style={isRecurring?{background:"var(--purple)"}:{}}>
                {isRecurring ? `Confirmar ${recurringDates.length-conflicts.length} Turnos Semanales` : "Confirmar Turno"}
              </button>
            </div>
          )}
        </div>
      </div>

      {showConfirm && (
        <Modal onClose={()=>setShowConfirm(false)}>
          <h3>{isRecurring?"¿Confirmar turnos recurrentes?":"¿Confirmar turno?"}</h3>
          <p style={{marginBottom:8}}>Estás por reservar {isRecurring?"una serie de turnos":"un turno"}:</p>
          <div style={{background:isRecurring?"var(--purple-light)":"var(--accent-light)",padding:16,borderRadius:8,marginBottom:8}}>
            {isRecurring ? <>
              <div style={{fontWeight:600,color:"var(--purple)"}}>🔁 {recurringDates.length-conflicts.length} turnos los {getDayName(selectedDate)}</div>
              <div style={{fontSize:13,marginTop:4}}>Horario: {selectedSlot} hs · Dr. Fernández</div>
              <div style={{fontSize:13,marginTop:2}}>Motivo: {reason||"Consulta general"}</div>
              <div style={{display:"flex",flexWrap:"wrap",gap:4,marginTop:8}}>
                {recurringDates.filter(d=>!conflicts.includes(d)).map(d => <span key={d} className="date-chip">{formatDate(d)}</span>)}
              </div>
            </> : <>
              <strong>{formatDate(selectedDate)}</strong> a las <strong>{selectedSlot} hs</strong><br/>
              <span style={{fontSize:13,color:"var(--text-secondary)"}}>Motivo: {reason||"Consulta general"}</span>
            </>}
          </div>
          <p style={{fontSize:12,color:"var(--text-secondary)"}}>⚠️ Recordá que podés modificar o cancelar hasta 36hs antes de cada turno.</p>
          <div className="modal-actions">
            <button className="btn-secondary" onClick={()=>setShowConfirm(false)}>Volver</button>
            <button className="btn-primary" style={{width:"auto",background:isRecurring?"var(--purple)":undefined}} onClick={handleBook}>✓ {isRecurring?"Confirmar Serie":"Confirmar"}</button>
          </div>
        </Modal>
      )}
    </div>
  );
}

// ============ MAIN APP ============
export default function App() {
  const [user, setUser] = useState(null);
  const [page, setPage] = useState("dashboard");
  const [loginRole, setLoginRole] = useState("professional");
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPass, setLoginPass] = useState("");
  const [patients, setPatients] = useState(initialPatients);
  const [appointments, setAppointments] = useState(initialAppointments);
  const [slots] = useState(generateSlots);
  const [toast, setToast] = useState("");

  const handleLogin = () => { setUser({ role: loginRole, name: loginRole==="professional"?"Dr. Fernández":"María García" }); setPage("dashboard"); };
  const handleLogout = () => { setUser(null); setPage("dashboard"); setLoginEmail(""); setLoginPass(""); };

  if (!user) return (
    <><style>{css}</style>
    <div className="login-page"><div className="login-card">
      <span className="logo-icon">🩺</span><h1>MediTurnos</h1><p className="subtitle">Sistema de gestión de turnos médicos</p>
      <div className="role-selector">
        <button className={`role-btn ${loginRole==="professional"?"active":""}`} onClick={()=>setLoginRole("professional")}><span className="role-icon">👨‍⚕️</span>Profesional</button>
        <button className={`role-btn ${loginRole==="patient"?"active":""}`} onClick={()=>setLoginRole("patient")}><span className="role-icon">👤</span>Paciente</button>
      </div>
      <div className="input-group"><label>Email</label><input type="email" value={loginEmail} onChange={e=>setLoginEmail(e.target.value)} placeholder="tu@email.com"/></div>
      <div className="input-group"><label>Contraseña</label><input type="password" value={loginPass} onChange={e=>setLoginPass(e.target.value)} placeholder="••••••••"/></div>
      <button className="btn-primary" onClick={handleLogin}>Iniciar Sesión</button>
      <p style={{textAlign:"center",fontSize:12,color:"var(--text-secondary)",marginTop:16}}>Demo: hacé clic en "Iniciar Sesión" directamente</p>
    </div></div></>
  );

  const menuItems = user.role==="professional" ? [
    {id:"dashboard",label:"Panel Principal",icon:"📊"},{id:"agenda",label:"Agenda",icon:"📅"},{id:"patients",label:"Pacientes",icon:"👥"},{id:"notifications",label:"Notificaciones",icon:"🔔"},
  ] : [{id:"dashboard",label:"Mis Turnos",icon:"📋"},{id:"book",label:"Reservar Turno",icon:"➕"}];

  return (
    <><style>{css}</style>
    <div className="app-container">
      <div className="sidebar">
        <div className="sidebar-logo"><span>🩺</span> MediTurnos</div>
        <div className="sidebar-nav">{menuItems.map(item => (
          <button key={item.id} className={`sidebar-item ${page===item.id?"active":""}`} onClick={()=>setPage(item.id)}><span className="icon">{item.icon}</span>{item.label}</button>
        ))}</div>
        <div className="sidebar-user">
          <div className="avatar">{getInitials(user.name)}</div>
          <div className="info"><div className="name">{user.name}</div><div className="role">{user.role==="professional"?"Profesional":"Paciente"}</div></div>
          <button className="sidebar-logout" onClick={handleLogout} title="Cerrar sesión">⏻</button>
        </div>
      </div>
      <div className="main-content">
        {user.role==="professional" && <>
          {page==="dashboard"&&<ProfDashboard appointments={appointments} patients={patients} onNavigate={setPage}/>}
          {page==="agenda"&&<ProfAgenda appointments={appointments} patients={patients} setAppointments={setAppointments} setToast={setToast}/>}
          {page==="patients"&&<ProfPatients patients={patients} setPatients={setPatients} setToast={setToast}/>}
          {page==="notifications"&&<ProfNotifications/>}
        </>}
        {user.role==="patient" && <>
          {page==="dashboard"&&<PatDashboard appointments={appointments} setAppointments={setAppointments} setToast={setToast} onNavigate={setPage}/>}
          {page==="book"&&<PatBooking appointments={appointments} setAppointments={setAppointments} slots={slots} setToast={setToast} onNavigate={setPage}/>}
        </>}
      </div>
      {toast&&<Toast message={toast} onClose={()=>setToast("")}/>}
    </div></>
  );
}

const MODULES = [
  "1. Fundamentos y panorama de la IA: Tipos de inteligencia artificial, límites reales y casos de uso en empresas.",
  "2. Datos, preparación y RAG: Limpieza, estructuración, recuperación aumentada por generación (RAG) y conexión con fuentes propias.",
  "3. Aprendizaje automático (Machine Learning): Regresión, clasificación, clustering, validación y métricas.",
  "4. Redes neuronales y Aprendizaje profundo (Deep Learning): Arquitecturas base, entrenamiento, ajuste fino y hardware.",
  "5. Modelos de lenguaje y multimodalidad: Ventanas de contexto, modelos propietarios y abiertos, y comparación según tarea.",
  "6. Ingeniería de prompts y flujos de trabajo: Instrucciones, estructuración de salidas, evaluación y control de calidad.",
  "7. Visión, audio y generación multimedia: Reconocimiento visual, síntesis de voz, video y diseño asistido.",
  "8. Agentes y automatización: Ejecución de tareas encadenadas, uso de herramientas, integraciones y supervisión.",
  "9. Arquitectura, APIs y despliegue: Costos, latencia, límites de uso, entornos locales vs. nube y observabilidad.",
  "10. Ética, privacidad, seguridad y gobernanza: Permisos, guardrails, sesgos, cumplimiento normativo y auditoría."
];

const CLASS_DATES = [
  "02/12/2026", "07/12/2026", "14/12/2026", "16/12/2026",
  "21/12/2026", "23/12/2026", "28/12/2026", "30/12/2026",
  "04/01/2027", "06/01/2027", "11/01/2027", "13/01/2027",
  "18/01/2027", "20/01/2027", "25/01/2027", "27/01/2027"
];

let students = JSON.parse(localStorage.getItem("ia_students_edit")) || [
  {
    id: 1,
    name: "Ana García",
    doc: "38456123",
    email: "ana.garcia@email.com",
    modules: [true, true, true, true, true, true, true, false, false, false],
    attendance: [true,true,true,true,true,true,true,true,true,true,true,true,false,false,false,false],
    notes: "Excelente participación en proyectos de RAG."
  },
  {
    id: 2,
    name: "Lucas Martínez",
    doc: "40123987",
    email: "lucas.m@email.com",
    modules: [true, true, true, true, true, false, false, false, false, false],
    attendance: [true,true,true,true,true,true,true,true,true,true,true,false,false,false,false,false],
    notes: "Debe recuperar módulo 6 para aprobar."
  }
];

let currentFilter = "all";

function saveState() {
  localStorage.setItem("ia_students_edit", JSON.stringify(students));
}

function getStudentStats(s) {
  const completedMods = s.modules.filter(Boolean).length;
  const modPct = Math.round((completedMods / 10) * 100);
  const presentClasses = s.attendance.filter(Boolean).length;
  const attPct = Math.round((presentClasses / 16) * 100);

  let status = "progreso";
  let label = "En progreso";

  if (modPct >= 60 && attPct >= 65) {
    status = "aprobado";
    label = "Aprobado";
  } else if (modPct === 50) {
    status = "recuperacion";
    label = "En recuperación";
  } else if (modPct <= 40 && presentClasses >= 8) {
    status = "desaprobado";
    label = "Desaprobado";
  } else if (modPct >= 60 && attPct < 65) {
    status = "recuperacion";
    label = "Recuperación (Asist. <65%)";
  }

  return { completedMods, modPct, presentClasses, attPct, status, label };
}

function renderDashboard() {
  const total = students.length;
  let approved = 0, recovery = 0, failed = 0, progress = 0;

  students.forEach(s => {
    const st = getStudentStats(s).status;
    if (st === "aprobado") approved++;
    else if (st === "recuperacion") recovery++;
    else if (st === "desaprobado") failed++;
    else progress++;
  });

  document.getElementById("kpiTotal").textContent = total;
  document.getElementById("kpiApproved").textContent = approved;
  document.getElementById("kpiRecovery").textContent = recovery;
  document.getElementById("kpiFailed").textContent = failed;
  document.getElementById("kpiProgress").textContent = progress;

  const pct = (n) => total ? Math.round((n / total) * 100) : 0;
  const statusData = [
    { label: "Aprobados", val: pct(approved), color: "#10b981" },
    { label: "En progreso", val: pct(progress), color: "#3b82f6" },
    { label: "En recuperación", val: pct(recovery), color: "#f59e0b" },
    { label: "Desaprobados", val: pct(failed), color: "#ef4444" }
  ];

  document.getElementById("statusChart").innerHTML = statusData.map(d => `
    <div class="bar-row">
      <span class="bar-label">${d.label}</span>
      <div class="bar-track"><div class="bar-fill" style="width:${d.val}%;background:${d.color}"></div></div>
      <span class="bar-val">${d.val}%</span>
    </div>
  `).join("");

  document.getElementById("modulesChart").innerHTML = MODULES.map((m, i) => {
    const count = students.filter(s => s.modules[i]).length;
    const p = pct(count);
    return `
      <div class="bar-row" title="${m}">
        <span class="bar-label">Módulo ${i + 1}</span>
        <div class="bar-track"><div class="bar-fill" style="width:${p}%;background:#6366f1"></div></div>
        <span class="bar-val">${p}%</span>
      </div>
    `;
  }).join("");
}

function renderStudents() {
  const query = document.getElementById("searchInput").value.toLowerCase().trim();
  const list = document.getElementById("studentsList");

  const filtered = students.filter(s => {
    const st = getStudentStats(s).status;
    const matchesFilter = currentFilter === "all" || st === currentFilter;
    const matchesSearch = s.name.toLowerCase().includes(query) || s.doc.toLowerCase().includes(query);
    return matchesFilter && matchesSearch;
  });

  if (!filtered.length) {
    list.innerHTML = `<div class="card"><p>No se encontraron alumnos con los filtros actuales.</p></div>`;
    renderDashboard();
    return;
  }

  list.innerHTML = filtered.map(s => {
    const st = getStudentStats(s);
    const canCert = st.modPct >= 60 && st.attPct >= 65;

    return `
      <div class="student-card ${st.status}">
        <div class="student-top">
          <div>
            <h3>${s.name} <span class="status-badge badge-${st.status}">${st.label}</span></h3>
            <small style="color:var(--muted)">DNI: ${s.doc} ${s.email ? "• " + s.email : ""}</small>
          </div>
          <div style="display:flex;gap:8px;align-items:center;">
            <button class="btn btn-pdf" ${canCert ? "" : "disabled"} onclick="generateCertificate(${s.id})">
              Certificado PDF
            </button>
            <button class="btn btn-gray" style="padding:10px 12px" onclick="deleteStudent(${s.id})" title="Eliminar">Eliminar</button>
          </div>
        </div>

        <div class="progress-bars-grid">
          <div>
            <div style="display:flex;justify-content:space-between;font-size:0.85rem;margin-bottom:4px;">
              <span>Progreso Módulos (${st.completedMods}/10)</span>
              <strong>${st.modPct}%</strong>
            </div>
            <div class="bar-track"><div class="bar-fill" style="width:${st.modPct}%;background:#4f46e5"></div></div>
          </div>
          <div>
            <div style="display:flex;justify-content:space-between;font-size:0.85rem;margin-bottom:4px;">
              <span>Asistencia (${st.presentClasses}/16 — Mín. 65%)</span>
              <strong style="color:${st.attPct >= 65 ? '#10b981' : '#ef4444'}">${st.attPct}%</strong>
            </div>
            <div class="bar-track"><div class="bar-fill" style="width:${st.attPct}%;background:${st.attPct >= 65 ? '#10b981' : '#ef4444'}"></div></div>
          </div>
        </div>

        <details>
          <summary style="cursor:pointer;font-weight:600;font-size:0.9rem;color:var(--primary)">
            Ver / Marcar los 10 Módulos y 16 Clases de Asistencia
          </summary>
          <div class="modules-grid">
            ${MODULES.map((m, idx) => `
              <label class="mod-item">
                <input type="checkbox" ${s.modules[idx] ? "checked" : ""} onchange="toggleModule(${s.id}, ${idx})" />
                <span>${m}</span>
              </label>
            `).join("")}
          </div>

          <p style="font-size:0.85rem;font-weight:600;margin-top:10px;">Asistencia (16 clases):</p>
          <div class="attendance-grid">
            ${CLASS_DATES.map((date, idx) => `
              <div class="att-box ${s.attendance[idx] ? "present" : ""}" onclick="toggleAttendance(${s.id}, ${idx})">
                Clase ${idx + 1}<br>${date}<br>${s.attendance[idx] ? "Presente" : "Ausente"}
              </div>
            `).join("")}
          </div>
        </details>

        <div class="notes-row">
          <input
            type="text"
            class="notes-input"
            value="${s.notes || ""}"
            placeholder="Agregar nota u observación individual..."
            onchange="updateNotes(${s.id}, this.value)"
          />
        </div>
      </div>
    `;
  }).join("");

  renderDashboard();
}

function toggleModule(id, idx) {
  const s = students.find(x => x.id === id);
  if (s) { s.modules[idx] = !s.modules[idx]; saveState(); renderStudents(); }
}

function toggleAttendance(id, idx) {
  const s = students.find(x => x.id === id);
  if (s) { s.attendance[idx] = !s.attendance[idx]; saveState(); renderStudents(); }
}

function updateNotes(id, val) {
  const s = students.find(x => x.id === id);
  if (s) { s.notes = val; saveState(); }
}

function setFilter(filter, btn) {
  currentFilter = filter;
  document.querySelectorAll(".filter-btn").forEach(b => b.classList.remove("active"));
  btn.classList.add("active");
  renderStudents();
}

function openAddModal() { document.getElementById("addModal").classList.remove("hidden"); }
function closeAddModal() { document.getElementById("addModal").classList.add("hidden"); }

function addStudent(e) {
  e.preventDefault();
  students.push({
    id: Date.now(),
    name: document.getElementById("newName").value.trim(),
    doc: document.getElementById("newDoc").value.trim(),
    email: document.getElementById("newEmail").value.trim(),
    modules: Array(10).fill(false),
    attendance: Array(16).fill(false),
    notes: document.getElementById("newNotes").value.trim()
  });
  saveState();
  e.target.reset();
  closeAddModal();
  renderStudents();
}

function deleteStudent(id) {
  if (!confirm("¿Eliminar este alumno del listado?")) return;
  students = students.filter(s => s.id !== id);
  saveState();
  renderStudents();
}

function generateCertificate(id) {
  const s = students.find(x => x.id === id);
  if (!s) return;
  const st = getStudentStats(s);
  const { jsPDF } = window.jspdf;
  const doc = new jsPDF({ orientation: "landscape" });

  doc.setDrawColor(79, 70, 229);
  doc.setLineWidth(4);
  doc.rect(12, 12, 273, 186);

  doc.setFont("helvetica", "bold");
  doc.setFontSize(16);
  doc.setTextColor(79, 70, 229);
  doc.text("EDUCACIÓN IT", 148.5, 34, { align: "center" });

  doc.setFontSize(28);
  doc.setTextColor(30, 41, 59);
  doc.text("CERTIFICADO DE APROBACIÓN", 148.5, 55, { align: "center" });

  doc.setFont("helvetica", "normal");
  doc.setFontSize(13);
  doc.setTextColor(71, 85, 105);
  doc.text("Se certifica que", 148.5, 74, { align: "center" });

  doc.setFont("helvetica", "bold");
  doc.setFontSize(24);
  doc.setTextColor(15, 23, 42);
  doc.text(s.name.toUpperCase(), 148.5, 90, { align: "center" });

  doc.setFont("helvetica", "normal");
  doc.setFontSize(12);
  doc.text(`DNI: ${s.doc}`, 148.5, 99, { align: "center" });

  doc.text(
    `Ha aprobado satisfactoriamente el curso "Introducción a la IA" con un avance del ${st.modPct}% y ${st.attPct}% de asistencia.`,
    148.5, 116, { align: "center" }
  );
  doc.text(
    "Duración: 2 meses (Lunes y Miércoles de 20:00 a 22:00 hs) — Período: Diciembre 2026 a Enero 2027.",
    148.5, 125, { align: "center" }
  );

  doc.line(105, 162, 192, 162);
  doc.setFont("helvetica", "bold");
  doc.text("Silvia Ríos", 148.5, 169, { align: "center" });
  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.text("Instructora — Educación IT", 148.5, 175, { align: "center" });

  doc.save(`Certificado_IA_${s.name.replace(/\s+/g, "_")}.pdf`);
}

function exportExcel() {
  const rows = students.map(s => {
    const st = getStudentStats(s);
    return {
      Nombre: s.name,
      Documento: s.doc,
      Email: s.email,
      Modulos_Aprobados: st.completedMods,
      Porcentaje_Modulos: `${st.modPct}%`,
      Asistencias: st.presentClasses,
      Porcentaje_Asistencia: `${st.attPct}%`,
      Estado: st.label,
      Notas: s.notes || ""
    };
  });
  const ws = XLSX.utils.json_to_sheet(rows);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, "Progreso_IA");
  XLSX.writeFile(wb, "Reporte_Introduccion_IA_EducacionIT.xlsx");
}

function downloadTemplate() {
  const sample = [
    { Nombre: "María López", Documento: "39111222", Email: "maria@email.com", Modulos: 7, Asistencias: 14, Notas: "Muy buen avance" },
    { Nombre: "Carlos Pérez", Documento: "37444555", Email: "carlos@email.com", Modulos: 5, Asistencias: 12, Notas: "En recuperación" }
  ];
  const ws = XLSX.utils.json_to_sheet(sample);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, "Plantilla");
  XLSX.writeFile(wb, "Plantilla_Carga_Alumnos_IA.xlsx");
}

function importExcel(e) {
  const file = e.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = function(evt) {
    const wb = XLSX.read(evt.target.result, { type: "binary" });
    const sheet = wb.Sheets[wb.SheetNames[0]];
    const data = XLSX.utils.sheet_to_json(sheet);

    data.forEach((row, idx) => {
      if (!row.Nombre) return;
      const modCount = Math.min(10, Math.max(0, parseInt(row.Modulos) || 0));
      const attCount = Math.min(16, Math.max(0, parseInt(row.Asistencias) || 0));

      students.push({
        id: Date.now() + idx,
        name: String(row.Nombre).trim(),
        doc: String(row.Documento || "S/D").trim(),
        email: String(row.Email || "").trim(),
        modules: Array.from({ length: 10 }, (_, i) => i < modCount),
        attendance: Array.from({ length: 16 }, (_, i) => i < attCount),
        notes: String(row.Notas || "").trim()
      });
    });

    saveState();
    renderStudents();
    e.target.value = "";
  };
  reader.readAsBinaryString(file);
}

renderStudents();

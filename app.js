// Lógica compartida para NEXORA PM Consulting v5 (Totalmente Responsivo)
// Incluye: Menú móvil hamburguesa, Contraseña a 8 dígitos, Botón Solicitudes solo al iniciar sesión,
// Recuperación de contraseña por correo, Registro Cliente/Admin con verificación por enlace,
// Cancelar solicitud (Cliente) y Aprobar/Seguimiento (Admin).

const STORAGE_KEY = 'nexora_pm_solicitudes_v4';
const USERS_KEY = 'nexora_pm_users_v4';
const SESSION_KEY = 'nexora_pm_session_v4';

const DEFAULT_USERS = [
  {
    id: 'demo-cli',
    nombre: 'Cliente NEXORA (Demo)',
    email: 'cliente@nexora.mx',
    pass: '12345678',
    rol: 'cliente',
    numEmpleado: '',
    verificado: true,
    token: 'VERIFICADO-DEMO-CLI',
    resetToken: ''
  },
  {
    id: 'demo-adm',
    nombre: 'Administrador PMO (Demo)',
    email: 'admin@nexora.mx',
    pass: '87654321',
    rol: 'admin',
    numEmpleado: '100201',
    verificado: true,
    token: 'VERIFICADO-DEMO-ADM',
    resetToken: ''
  }
];

const DEFAULT_SOLICITUDES = [
  {
    id: 1,
    folio: 'GES-001',
    cliente: 'TESCHIPIZZA — Plataforma Smart Kitchen',
    correo: 'cliente@nexora.mx',
    servicio: 'Gestión integral (12 servicios)',
    descripcion: 'Sistema web de pedidos en menos de 1 minuto con folio digital y flujo de cocina inteligente.',
    estado: 'aprobada',
    fase: 'Planificación y Cronograma',
    progreso: 45,
    nota: 'Acta Constitutiva firmada. Se trabaja en la EDT/WBS y conteo IFPUG.'
  },
  {
    id: 2,
    folio: 'GES-002',
    cliente: 'TESCHIPIZZA — Solicitud de Cambio #04',
    correo: 'cliente@nexora.mx',
    servicio: 'Control de cambios y desviaciones',
    descripcion: 'Agregar notificaciones automáticas por WhatsApp cuando el pedido pase a horneado y entrega.',
    estado: 'pendiente',
    fase: 'En revisión inicial',
    progreso: 0,
    nota: 'Pendiente de evaluación de impacto en tiempo y costo.'
  }
];

function getUsers() {
  try {
    const saved = localStorage.getItem(USERS_KEY);
    if (saved) return JSON.parse(saved);
  } catch (e) {}
  saveUsers(DEFAULT_USERS);
  return DEFAULT_USERS.slice();
}

function saveUsers(users) {
  try { localStorage.setItem(USERS_KEY, JSON.stringify(users)); } catch (e) {}
}

function getSolicitudes() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) return JSON.parse(saved);
  } catch (e) {}
  return DEFAULT_SOLICITUDES.slice();
}

function saveSolicitudes(lista) {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(lista)); } catch (e) {}
}

function getSession() {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch (e) { return null; }
}

function setSession(user) {
  try {
    if (user) localStorage.setItem(SESSION_KEY, JSON.stringify(user));
    else localStorage.removeItem(SESSION_KEY);
  } catch (e) {}
}

function generateToken(prefix) {
  return (prefix || 'NXR') + '-' + Math.random().toString(36).substring(2, 10).toUpperCase() + '-' + Date.now().toString(36).toUpperCase();
}

function escapeHTML(str) {
  return String(str || '').replace(/[&<>"']/g, m => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[m]));
}

function enforceDigits(inputEl, maxLen) {
  if (!inputEl) return;
  inputEl.addEventListener('input', function () {
    this.value = this.value.replace(/\D/g, '').slice(0, maxLen);
  });
}

function updateHeaderUI() {
  const session = getSession();
  const navSolicitudes = document.getElementById('nav-solicitudes');
  const badge = document.getElementById('pending-badge');
  const navAuth = document.getElementById('nav-auth');
  const navReg = document.getElementById('nav-register');

  if (session) {
    if (navSolicitudes) navSolicitudes.style.display = 'list-item';
    if (badge) {
      const lista = getSolicitudes();
      const pendientes = session.rol === 'admin'
        ? lista.filter(s => s.estado === 'pendiente').length
        : lista.filter(s => s.estado === 'pendiente' && s.correo.toLowerCase() === session.email.toLowerCase()).length;
      badge.textContent = pendientes;
    }
    if (navAuth) {
      const label = session.rol === 'admin' ? 'Panel Admin' : 'Mi Perfil';
      navAuth.innerHTML = `<a href="solicitudes.html" class="nav-btn">${label}</a>`;
    }
    if (navReg) navReg.style.display = 'none';
  } else {
    if (navSolicitudes) navSolicitudes.style.display = 'none';
  }
}

document.addEventListener('DOMContentLoaded', function () {
  updateHeaderUI();

  // ===================== MENÚ HAMBURGUESA (CELULAR Y TABLET) =====================
  const menuToggle = document.getElementById('menu-toggle');
  const mainNav = document.getElementById('main-nav');
  if (menuToggle && mainNav) {
    menuToggle.addEventListener('click', function (e) {
      e.stopPropagation();
      const isOpen = mainNav.classList.toggle('open');
      menuToggle.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
    });

    // Cerrar menú al tocar fuera en móvil
    document.addEventListener('click', function (e) {
      if (mainNav.classList.contains('open') && !mainNav.contains(e.target) && !menuToggle.contains(e.target)) {
        mainNav.classList.remove('open');
        menuToggle.setAttribute('aria-expanded', 'false');
      }
    });
  }

  // Botón Regresar
  const backBtn = document.getElementById('btn-regresar');
  if (backBtn) {
    backBtn.addEventListener('click', function () {
      if (window.history.length > 1 && document.referrer) window.history.back();
      else window.location.href = 'index.html';
    });
  }

  // Pestañas internas en caso-teschipizza.html
  const caseTabs = document.querySelectorAll('.case-tab-btn');
  if (caseTabs.length > 0) {
    caseTabs.forEach(btn => {
      btn.addEventListener('click', function () {
        const target = this.getAttribute('data-case');
        caseTabs.forEach(b => b.classList.remove('active'));
        document.querySelectorAll('.case-panel').forEach(p => p.classList.remove('active'));
        this.classList.add('active');
        const panel = document.getElementById('case-' + target);
        if (panel) panel.classList.add('active');
      });
    });
  }

  // ===================== REGISTRO (registro.html) =====================
  const regForm = document.getElementById('register-form');
  if (regForm) {
    let selectedRole = 'cliente';
    const tabCliente = document.getElementById('tab-reg-cliente');
    const tabAdmin = document.getElementById('tab-reg-admin');
    const empGroup = document.getElementById('group-empleado');
    const empInput = document.getElementById('reg-empleado');
    const passInput = document.getElementById('reg-pass');
    const confirmInput = document.getElementById('reg-pass-confirm');
    const regTitle = document.getElementById('reg-title');
    const regErr = document.getElementById('reg-error');
    const emailSimBox = document.getElementById('email-sim-box');

    enforceDigits(empInput, 6);
    enforceDigits(passInput, 8);
    enforceDigits(confirmInput, 8);

    function switchRegRole(role) {
      selectedRole = role;
      regErr.style.display = 'none';
      emailSimBox.style.display = 'none';
      if (role === 'admin') {
        tabAdmin.classList.add('active');
        tabCliente.classList.remove('active');
        empGroup.style.display = 'block';
        empInput.required = true;
        regTitle.textContent = 'Registro de Administrador';
      } else {
        tabCliente.classList.add('active');
        tabAdmin.classList.remove('active');
        empGroup.style.display = 'none';
        empInput.required = false;
        empInput.value = '';
        regTitle.textContent = 'Registro de Cliente';
      }
    }

    tabCliente.addEventListener('click', () => switchRegRole('cliente'));
    tabAdmin.addEventListener('click', () => switchRegRole('admin'));

    regForm.addEventListener('submit', function (e) {
      e.preventDefault();
      regErr.style.display = 'none';

      const nombre = document.getElementById('reg-nombre').value.trim();
      const email = document.getElementById('reg-correo').value.trim().toLowerCase();
      const pass = passInput.value.trim();
      const confirmPass = confirmInput.value.trim();
      const numEmpleado = empInput.value.trim();

      if (!/^\d{8}$/.test(pass)) {
        regErr.textContent = 'La contraseña debe contener exactamente 8 dígitos numéricos.';
        regErr.style.display = 'block';
        return;
      }

      if (pass !== confirmPass) {
        regErr.textContent = 'Las contraseñas no coinciden. Verifica e intenta de nuevo.';
        regErr.style.display = 'block';
        return;
      }

      if (selectedRole === 'admin' && !/^\d{6}$/.test(numEmpleado)) {
        regErr.textContent = 'El número de empleado del administrador debe tener exactamente 6 dígitos numéricos.';
        regErr.style.display = 'block';
        return;
      }

      const users = getUsers();
      if (users.some(u => u.email === email)) {
        regErr.textContent = 'Ya existe una cuenta registrada con ese correo electrónico.';
        regErr.style.display = 'block';
        return;
      }

      const token = generateToken('VER');
      users.push({
        id: 'usr-' + Date.now(),
        nombre: nombre,
        email: email,
        pass: pass,
        rol: selectedRole,
        numEmpleado: selectedRole === 'admin' ? numEmpleado : '',
        verificado: false,
        token: token,
        resetToken: ''
      });
      saveUsers(users);

      const verifyHref = 'verificar.html?token=' + encodeURIComponent(token);
      document.getElementById('sim-destinatario').textContent = email;
      document.getElementById('sim-rol').textContent = selectedRole === 'admin'
        ? 'Administrador (No. Empleado: ' + numEmpleado + ')'
        : 'Cliente';
      document.getElementById('sim-url-text').textContent = verifyHref;
      document.getElementById('sim-verify-link').setAttribute('href', verifyHref);

      regForm.reset();
      switchRegRole(selectedRole);
      emailSimBox.style.display = 'block';
    });
  }

  // ===================== VERIFICACIÓN (verificar.html) =====================
  const verifyStatusBox = document.getElementById('verify-status-box');
  if (verifyStatusBox) {
    const params = new URLSearchParams(window.location.search);
    const token = params.get('token');
    const users = getUsers();
    const user = users.find(u => u.token === token);

    if (!token || !user) {
      verifyStatusBox.innerHTML = `
        <h3 style="color: var(--red); margin-bottom: 10px;">Enlace de verificación inválido</h3>
        <p style="margin-bottom: 20px;">El enlace no corresponde a ninguna cuenta registrada o ya expiró.</p>
        <a href="registro.html" class="btn btn-primary">Volver al Registro</a>
      `;
    } else {
      user.verificado = true;
      saveUsers(users);
      setSession({
        nombre: user.nombre,
        email: user.email,
        rol: user.rol,
        numEmpleado: user.numEmpleado || ''
      });
      updateHeaderUI();

      const panelLabel = user.rol === 'admin' ? 'Panel de Administrador' : 'Interfaz de Cliente';
      verifyStatusBox.innerHTML = `
        <span class="status-badge status-aprobada" style="margin-bottom: 12px; display:inline-block;">Correo Verificado</span>
        <h3 style="margin-bottom: 10px;">¡Cuenta verificada con éxito, ${escapeHTML(user.nombre)}!</h3>
        <p style="margin-bottom: 18px;">Ingresando automáticamente a tu <strong>${panelLabel}</strong>...</p>
        <a href="solicitudes.html" class="btn btn-primary">Entrar ahora</a>
      `;

      setTimeout(function () {
        window.location.href = 'solicitudes.html';
      }, 1400);
    }
  }

  // ===================== RECUPERAR CONTRASEÑA (recuperar.html) =====================
  const recoverStepEmail = document.getElementById('recover-step-email');
  const recoverStepReset = document.getElementById('recover-step-reset');
  if (recoverStepEmail && recoverStepReset) {
    const params = new URLSearchParams(window.location.search);
    const resetToken = params.get('resetToken');

    if (resetToken) {
      recoverStepEmail.style.display = 'none';
      const users = getUsers();
      const user = users.find(u => u.resetToken === resetToken);

      if (!user) {
        recoverStepReset.style.display = 'block';
        recoverStepReset.innerHTML = `
          <div style="text-align:center;">
            <h3 style="color:var(--red); margin-bottom:10px;">Enlace de recuperación inválido</h3>
            <p style="margin-bottom:18px;">Solicita un nuevo enlace ingresando tu correo registrado.</p>
            <a href="recuperar.html" class="btn btn-primary">Solicitar nuevo enlace</a>
          </div>
        `;
      } else {
        recoverStepReset.style.display = 'block';
        document.getElementById('reset-user-email').textContent = user.email;
        const newPassInput = document.getElementById('new-pass');
        const newPassConfirm = document.getElementById('new-pass-confirm');
        const resetErr = document.getElementById('reset-error');
        const resetOk = document.getElementById('reset-feedback');

        enforceDigits(newPassInput, 8);
        enforceDigits(newPassConfirm, 8);

        document.getElementById('reset-pass-form').addEventListener('submit', function (e) {
          e.preventDefault();
          resetErr.style.display = 'none';
          const p1 = newPassInput.value.trim();
          const p2 = newPassConfirm.value.trim();

          if (!/^\d{8}$/.test(p1)) {
            resetErr.textContent = 'La nueva contraseña debe tener exactamente 8 dígitos numéricos.';
            resetErr.style.display = 'block';
            return;
          }
          if (p1 !== p2) {
            resetErr.textContent = 'Las contraseñas no coinciden.';
            resetErr.style.display = 'block';
            return;
          }

          const latestUsers = getUsers();
          const targetUser = latestUsers.find(u => u.email === user.email);
          if (targetUser) {
            targetUser.pass = p1;
            targetUser.resetToken = '';
            saveUsers(latestUsers);
          }

          this.reset();
          resetOk.style.display = 'block';
        });
      }
    } else {
      const reqErr = document.getElementById('recover-error');
      const simBox = document.getElementById('recover-email-sim');

      document.getElementById('recover-email-form').addEventListener('submit', function (e) {
        e.preventDefault();
        reqErr.style.display = 'none';
        simBox.style.display = 'none';

        const email = document.getElementById('recover-correo').value.trim().toLowerCase();
        const users = getUsers();
        const user = users.find(u => u.email === email);

        if (!user) {
          reqErr.textContent = 'No encontramos ninguna cuenta registrada con ese correo electrónico.';
          reqErr.style.display = 'block';
          return;
        }

        const rToken = generateToken('REC');
        user.resetToken = rToken;
        saveUsers(users);

        const resetHref = 'recuperar.html?resetToken=' + encodeURIComponent(rToken);
        document.getElementById('rec-sim-email').textContent = email;
        document.getElementById('rec-sim-url').textContent = resetHref;
        document.getElementById('rec-sim-link').setAttribute('href', resetHref);
        simBox.style.display = 'block';
      });
    }
  }

  // ===================== LOGIN (login.html) =====================
  const loginForm = document.getElementById('login-form');
  if (loginForm) {
    const rolSelect = document.getElementById('login-rol');
    const correoInput = document.getElementById('login-correo');
    const passInput = document.getElementById('login-pass');
    const loginErr = document.getElementById('login-error');
    const unverifiedBox = document.getElementById('unverified-box');

    enforceDigits(passInput, 8);

    rolSelect.addEventListener('change', function () {
      correoInput.placeholder = this.value === 'admin' ? 'admin@nexora.mx' : 'cliente@nexora.mx';
    });

    loginForm.addEventListener('submit', function (e) {
      e.preventDefault();
      loginErr.style.display = 'none';
      if (unverifiedBox) unverifiedBox.style.display = 'none';

      const rol = rolSelect.value;
      const correo = correoInput.value.trim().toLowerCase();
      const pass = passInput.value.trim();

      if (!/^\d{8}$/.test(pass)) {
        loginErr.textContent = 'La contraseña debe tener exactamente 8 dígitos numéricos.';
        loginErr.style.display = 'block';
        return;
      }

      const users = getUsers();
      const user = users.find(u => u.email === correo && u.pass === pass && u.rol === rol);

      if (!user) {
        loginErr.textContent = 'Correo, contraseña o tipo de usuario incorrectos.';
        loginErr.style.display = 'block';
        return;
      }

      if (!user.verificado) {
        loginErr.textContent = 'Tu correo electrónico aún no ha sido verificado. No puedes ingresar hasta verificar tu cuenta mediante el enlace.';
        loginErr.style.display = 'block';
        if (unverifiedBox) {
          const href = 'verificar.html?token=' + encodeURIComponent(user.token);
          document.getElementById('resend-verify-link').setAttribute('href', href);
          unverifiedBox.style.display = 'block';
        }
        return;
      }

      setSession({
        nombre: user.nombre,
        email: user.email,
        rol: user.rol,
        numEmpleado: user.numEmpleado || ''
      });
      window.location.href = 'solicitudes.html';
    });
  }

  // ===================== CONTACTO (contacto.html) =====================
  const contactForm = document.getElementById('contact-form');
  if (contactForm) {
    contactForm.addEventListener('submit', function (e) {
      e.preventDefault();
      const lista = getSolicitudes();
      lista.unshift({
        id: Date.now(),
        folio: 'GES-' + String(lista.length + 1).padStart(3, '0'),
        cliente: document.getElementById('nombre').value.trim(),
        correo: document.getElementById('correo').value.trim(),
        servicio: document.getElementById('servicio').value,
        descripcion: document.getElementById('mensaje').value.trim(),
        estado: 'pendiente',
        fase: 'En revisión inicial',
        progreso: 0,
        nota: 'Solicitud recibida desde el formulario de Contacto.'
      });
      saveSolicitudes(lista);
      updateHeaderUI();
      const fb = document.getElementById('form-feedback');
      if (fb) fb.style.display = 'block';
      this.reset();
    });
  }

  // ===================== SOLICITUDES Y SEGUIMIENTO (solicitudes.html) =====================
  const requestsList = document.getElementById('requests-list');
  if (requestsList) {
    const session = getSession();
    const authReq = document.getElementById('auth-required');
    const portal = document.getElementById('portal-content');

    if (!session) {
      authReq.style.display = 'block';
      return;
    }

    portal.style.display = 'block';
    const isAdmin = session.rol === 'admin';
    const roleBadge = document.getElementById('session-role-badge');
    roleBadge.textContent = isAdmin ? 'ADMINISTRADOR' : 'CLIENTE';
    roleBadge.className = 'status-badge ' + (isAdmin ? 'status-aprobada' : 'status-pendiente');

    const empInfo = (isAdmin && session.numEmpleado) ? ' · No. Empleado: ' + session.numEmpleado : '';
    document.getElementById('session-user-name').textContent = session.nombre + ' (' + session.email + ')' + empInfo;

    if (!isAdmin) {
      document.getElementById('client-request-box').style.display = 'block';
      document.getElementById('portal-title').textContent = 'Mis Solicitudes y Seguimiento';
    } else {
      document.getElementById('portal-title').textContent = 'Panel de Aprobación y Seguimiento (Administrador)';
    }

    document.getElementById('btn-logout').addEventListener('click', function () {
      setSession(null);
      window.location.href = 'index.html';
    });

    const clientForm = document.getElementById('client-form');
    if (clientForm) {
      clientForm.addEventListener('submit', function (e) {
        e.preventDefault();
        const lista = getSolicitudes();
        lista.unshift({
          id: Date.now(),
          folio: 'GES-' + String(lista.length + 1).padStart(3, '0'),
          cliente: document.getElementById('cli-proyecto').value.trim(),
          correo: session.email,
          servicio: document.getElementById('cli-servicio').value,
          descripcion: document.getElementById('cli-desc').value.trim(),
          estado: 'pendiente',
          fase: 'En revisión inicial',
          progreso: 0,
          nota: 'En espera de revisión por el Administrador.'
        });
        saveSolicitudes(lista);
        document.getElementById('client-feedback').style.display = 'block';
        this.reset();
        renderSolicitudes();
      });
    }

    let currentFilter = 'todas';

    function renderSolicitudes() {
      const all = getSolicitudes();
      const visibles = isAdmin ? all : all.filter(s => s.correo.toLowerCase() === session.email.toLowerCase());

      const pendientes = visibles.filter(s => s.estado === 'pendiente').length;
      const aprobadas = visibles.filter(s => s.estado === 'aprobada').length;
      const rechazadas = visibles.filter(s => s.estado === 'rechazada').length;
      const canceladas = visibles.filter(s => s.estado === 'cancelada').length;

      document.getElementById('stat-total').textContent = visibles.length;
      document.getElementById('stat-pendientes').textContent = pendientes;
      document.getElementById('stat-aprobadas').textContent = aprobadas;
      document.getElementById('stat-rechazadas').textContent = rechazadas;
      document.getElementById('stat-canceladas').textContent = canceladas;
      updateHeaderUI();

      const filtradas = currentFilter === 'todas' ? visibles : visibles.filter(s => s.estado === currentFilter);
      if (filtradas.length === 0) {
        requestsList.innerHTML = '<div class="empty-state"><p>No hay solicitudes de proyectos en esta categoría.</p></div>';
        return;
      }

      const etiquetas = {
        pendiente: 'Pendiente',
        aprobada: 'Aprobada',
        rechazada: 'No aprobada',
        cancelada: 'Cancelada'
      };
      const fases = [
        'En revisión inicial',
        'Definición de Alcance (PMBOK)',
        'Planificación y Cronograma',
        'Estimación IFPUG y Costos',
        'Ejecución y Monitoreo',
        'Calidad (QA) y Cierre'
      ];

      requestsList.innerHTML = filtradas.map(sol => {
        const seguimientoHTML = `
          <div class="tracking-box">
            <div style="display:flex; justify-content:space-between; gap:8px; font-size:0.85rem; margin-bottom:6px; flex-wrap:wrap;">
              <strong>Fase: ${escapeHTML(sol.fase || 'En revisión inicial')}</strong>
              <strong>${sol.progreso || 0}%</strong>
            </div>
            <div class="progress-track"><div class="progress-fill" style="width:${sol.progreso || 0}%"></div></div>
            <p style="font-size:0.84rem; margin-top:8px;"><strong>Seguimiento:</strong> ${escapeHTML(sol.nota || 'Sin actualizaciones.')}</p>
          </div>
        `;

        const clientControls = (!isAdmin) ? `
          <div class="req-actions">
            <button type="button" class="btn-cancel" data-cancel="${sol.id}" ${sol.estado === 'cancelada' ? 'disabled' : ''}>
              ${sol.estado === 'cancelada' ? 'Solicitud Cancelada' : 'Cancelar Solicitud'}
            </button>
          </div>
        ` : '';

        const adminControls = isAdmin ? `
          <div class="req-actions">
            <button type="button" class="btn-approve" data-action="aprobada" data-id="${sol.id}" ${sol.estado === 'aprobada' || sol.estado === 'cancelada' ? 'disabled' : ''}>Aprobar</button>
            <button type="button" class="btn-reject" data-action="rechazada" data-id="${sol.id}" ${sol.estado === 'rechazada' || sol.estado === 'cancelada' ? 'disabled' : ''}>No aprobar</button>
          </div>
          ${sol.estado !== 'cancelada' ? `
          <div class="admin-track-form">
            <label style="font-size:0.82rem;">Actualizar seguimiento del proyecto:</label>
            <select id="fase-${sol.id}" style="margin-bottom:8px; padding:8px;">
              ${fases.map(f => `<option value="${f}" ${sol.fase === f ? 'selected' : ''}>${f}</option>`).join('')}
            </select>
            <input type="number" id="prog-${sol.id}" min="0" max="100" value="${sol.progreso || 0}" placeholder="Avance %" style="margin-bottom:8px; padding:8px;" />
            <input type="text" id="nota-${sol.id}" value="${escapeHTML(sol.nota || '')}" placeholder="Nota de seguimiento..." style="margin-bottom:8px; padding:8px;" />
            <button type="button" class="btn btn-primary" data-save-track="${sol.id}" style="width:100%; padding:10px; font-size:0.86rem;">Guardar Seguimiento</button>
          </div>
          ` : '<p style="font-size:0.82rem; color:#64748B; margin-top:8px; text-align:center;">Este proyecto fue cancelado por el cliente.</p>'}
        ` : '';

        return `
          <div class="request-card">
            <div>
              <div class="req-top">
                <strong>${escapeHTML(sol.folio)}</strong>
                <span class="status-badge status-${sol.estado}">${etiquetas[sol.estado]}</span>
              </div>
              <div style="margin-top: 12px;">
                <h3>${escapeHTML(sol.cliente)}</h3>
                <div class="req-meta">${escapeHTML(sol.servicio)}</div>
                <p style="font-size:0.9rem; margin-bottom:8px;">${escapeHTML(sol.descripcion)}</p>
                <small>Solicitante: ${escapeHTML(sol.correo)}</small>
              </div>
              ${seguimientoHTML}
            </div>
            <div>${isAdmin ? adminControls : clientControls}</div>
          </div>
        `;
      }).join('');
    }

    document.querySelectorAll('.filter-btn').forEach(btn => {
      btn.addEventListener('click', function () {
        currentFilter = this.getAttribute('data-filter');
        document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
        this.classList.add('active');
        renderSolicitudes();
      });
    });

    requestsList.addEventListener('click', function (e) {
      const cancelBtn = e.target.closest('[data-cancel]');
      if (cancelBtn && !isAdmin) {
        const id = Number(cancelBtn.getAttribute('data-cancel'));
        if (confirm('¿Seguro que deseas cancelar esta solicitud de proyecto?')) {
          const lista = getSolicitudes();
          const item = lista.find(s => s.id === id);
          if (item) {
            item.estado = 'cancelada';
            item.fase = 'Proyecto cancelado';
            item.nota = 'Solicitud cancelada por el cliente.';
            saveSolicitudes(lista);
            renderSolicitudes();
          }
        }
        return;
      }

      const actionBtn = e.target.closest('[data-action]');
      if (actionBtn && isAdmin) {
        const lista = getSolicitudes();
        const item = lista.find(s => s.id === Number(actionBtn.getAttribute('data-id')));
        if (item) {
          item.estado = actionBtn.getAttribute('data-action');
          if (item.estado === 'aprobada' && item.progreso === 0) {
            item.progreso = 15;
            item.fase = 'Definición de Alcance (PMBOK)';
          }
          saveSolicitudes(lista);
          renderSolicitudes();
        }
        return;
      }

      const saveBtn = e.target.closest('[data-save-track]');
      if (saveBtn && isAdmin) {
        const id = Number(saveBtn.getAttribute('data-save-track'));
        const lista = getSolicitudes();
        const item = lista.find(s => s.id === id);
        if (item) {
          item.fase = document.getElementById('fase-' + id).value;
          item.progreso = Math.min(100, Math.max(0, Number(document.getElementById('prog-' + id).value) || 0));
          item.nota = document.getElementById('nota-' + id).value.trim();
          saveSolicitudes(lista);
          renderSolicitudes();
        }
      }
    });

    renderSolicitudes();
  }
});

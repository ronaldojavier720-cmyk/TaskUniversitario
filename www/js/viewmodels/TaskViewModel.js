const TaskViewModel = {
    tareas: [],
    progresoCeda: null,

    async init() {
        this.bindEvents();
        await this.refrescarTodo();
        await this.cargarVistaCeda();
    },

    bindEvents() {
        // Navegación por pestañas
        document.querySelectorAll('.nav-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const target = btn.getAttribute('data-target');
                if (target === 'view-form') this.limpiarFormulario();
                this.cambiarVista(target);
            });
        });

        // Formulario de tareas
        document.getElementById('tareaForm').addEventListener('submit', async (e) => {
            e.preventDefault();
            await this.guardarDesdeFormulario();
        });

        document.getElementById('btnCancelarForm').addEventListener('click', () => {
            this.limpiarFormulario();
            this.cambiarVista('view-tareas');
        });

        // Filtros
        ['filtroEstado', 'filtroCategoria', 'filtroPrioridad'].forEach(id => {
            document.getElementById(id).addEventListener('change', () => this.renderTareas());
        });

        // Delegación de acciones en lista de tareas
        document.getElementById('listaTareas').addEventListener('click', async (e) => {
            const btn = e.target.closest('button[data-action]');
            if (!btn) return;
            const id = btn.getAttribute('data-id');
            const action = btn.getAttribute('data-action');

            if (action === 'toggle') await this.alternarEstado(id);
            if (action === 'edit') this.editarTarea(id);
            if (action === 'delete') await this.eliminarTarea(id);
        });

        // Sincronización manual
        document.getElementById('btnSyncNow').addEventListener('click', async () => {
            const res = await SyncService.sincronizar();
            this.mostrarToast(res.mensaje);
            await this.refrescarTodo();
        });

        // Eventos CEDA / CEFODE
        document.getElementById('cedaTotalModulos').addEventListener('change', (e) => {
            this.progresoCeda.totalModulos = parseInt(e.target.value, 10);
            this.progresoCeda.modulosCompletados = this.progresoCeda.modulosCompletados.filter(
                m => m <= this.progresoCeda.totalModulos
            );
            this.renderModulosCeda();
        });

        document.getElementById('cedaModulosGrid').addEventListener('click', (e) => {
            const node = e.target.closest('.module-node');
            if (!node) return;
            const modNum = parseInt(node.getAttribute('data-mod'), 10);
            const idx = this.progresoCeda.modulosCompletados.indexOf(modNum);
            if (idx >= 0) {
                this.progresoCeda.modulosCompletados.splice(idx, 1);
            } else {
                this.progresoCeda.modulosCompletados.push(modNum);
            }
            this.renderModulosCeda();
        });

        document.getElementById('btnGuardarCeda').addEventListener('click', async () => {
            await this.guardarCedaCefode();
        });

        document.getElementById('btnGenerarTareaCeda').addEventListener('click', async () => {
            await this.generarTareaSeguimientoCeda();
        });

        // Configuración de credenciales Supabase REST API
        document.getElementById('supabaseUrlInput').value = ApiService.supabaseUrl;
        document.getElementById('supabaseKeyInput').value = ApiService.supabaseKey;

        document.getElementById('btnGuardarEndpoint').addEventListener('click', async () => {
            const url = document.getElementById('supabaseUrlInput').value;
            const key = document.getElementById('supabaseKeyInput').value;
            ApiService.setCredenciales(url, key);
            await LoggerService.registrar('INFO', 'Supabase configurado', url);
            const res = await SyncService.sincronizar();
            this.mostrarToast(res.mensaje);
            await this.refrescarTodo();
        });

        // Simulación de modo offline
        document.getElementById('btnSimularOffline').addEventListener('click', async () => {
            SyncService.modoOfflineForzado = !SyncService.modoOfflineForzado;
            this.actualizarEstadoRedUI();
            if (!SyncService.modoOfflineForzado) {
                const res = await SyncService.sincronizar();
                this.mostrarToast('Conexión restaurada: ' + res.mensaje);
                await this.refrescarTodo();
            } else {
                this.mostrarToast('Modo Offline activado para pruebas');
            }
        });

        // Limpiar registros de logs
        document.getElementById('btnLimpiarLogs').addEventListener('click', async () => {
            await LoggerService.limpiarLogs();
            await this.renderLogs();
        });
    },

    cambiarVista(viewId) {
        document.querySelectorAll('.view').forEach(v => v.classList.remove('active'));
        document.getElementById(viewId).classList.add('active');

        document.querySelectorAll('.nav-btn').forEach(b => {
            b.classList.toggle('active', b.getAttribute('data-target') === viewId);
        });

        if (viewId === 'view-sistema') this.renderLogs();
    },

    async refrescarTodo() {
        this.tareas = await SqliteService.obtenerTareasVisibles();
        const pendientesSync = await SqliteService.obtenerPendientesSync();
        document.getElementById('pendingSyncText').innerText =
            `${pendientesSync.length} pendiente(s) por sincronizar`;

        this.actualizarEstadoRedUI();
        this.renderEstadisticas();
        this.renderTareas();
        await this.renderLogs();
    },

    actualizarEstadoRedUI() {
        const online = SyncService.estaEnLinea();
        const badge = document.getElementById('networkBadge');
        const text = document.getElementById('networkText');
        badge.className = `status-pill ${online ? 'online' : 'offline'}`;
        text.innerText = online ? 'En línea' : 'Sin conexión';
    },

    renderEstadisticas() {
        const pendientes = this.tareas.filter(t => t.estado === 'pendiente').length;
        const completadas = this.tareas.filter(t => t.estado === 'completada').length;
        document.getElementById('statPendientes').innerText = pendientes;
        document.getElementById('statCompletadas').innerText = completadas;
        document.getElementById('statTotal').innerText = this.tareas.length;
    },

    renderTareas() {
        const fEstado = document.getElementById('filtroEstado').value;
        const fCat = document.getElementById('filtroCategoria').value;
        const fPrio = document.getElementById('filtroPrioridad').value;

        const filtradas = this.tareas.filter(t => {
            if (fEstado !== 'todas' && t.estado !== fEstado) return false;
            if (fCat !== 'todas' && t.categoria !== fCat) return false;
            if (fPrio !== 'todas' && t.prioridad !== fPrio) return false;
            return true;
        });

        const contenedor = document.getElementById('listaTareas');
        if (filtradas.length === 0) {
            contenedor.innerHTML = '<div class="card"><p class="helper-text">No hay actividades registradas.</p></div>';
            return;
        }

        contenedor.innerHTML = filtradas.map(t => `
            <article class="task-card ${t.estado}">
                <div class="task-top">
                    <span class="task-title">${this.escaparHtml(t.titulo)}</span>
                    <span class="badge ${t.syncStatus === 'synced' ? 'badge-sync-ok' : 'badge-sync-pending'}">
                        ${t.syncStatus === 'synced' ? '☁️ En línea' : '⏳ Local'}
                    </span>
                </div>
                <div class="badges">
                    <span class="badge badge-cat">${this.escaparHtml(t.categoria)}</span>
                    <span class="badge badge-${t.prioridad}">${t.prioridad}</span>
                    <span class="badge">${t.estado === 'completada' ? '✅ Completada' : '🕒 Pendiente'}</span>
                </div>
                ${t.descripcion ? `<p class="task-desc">${this.escaparHtml(t.descripcion)}</p>` : ''}
                <div class="task-meta">
                    <span>📅 ${t.fechaLimite} • 🔔 ${t.horaLimite}</span>
                    <span>${t.horario ? '📚 ' + this.escaparHtml(t.horario) : ''}</span>
                </div>
                <div class="task-actions">
                    <button class="btn-check" data-action="toggle" data-id="${t.id}">
                        ${t.estado === 'completada' ? 'Reabrir' : 'Completar'}
                    </button>
                    <button data-action="edit" data-id="${t.id}">Editar</button>
                    <button class="btn-del" data-action="delete" data-id="${t.id}">Eliminar</button>
                </div>
            </article>
        `).join('');
    },

    async guardarDesdeFormulario() {
        const idExistente = document.getElementById('tareaId').value;
        const existente = this.tareas.find(t => t.id === idExistente);

        const tarea = new TareaModel({
            id: idExistente || null,
            remoteId: existente ? existente.remoteId : null,
            notificationId: existente ? existente.notificationId : null,
            titulo: document.getElementById('titulo').value,
            descripcion: document.getElementById('descripcion').value,
            categoria: document.getElementById('categoria').value,
            prioridad: document.getElementById('prioridad').value,
            fechaLimite: document.getElementById('fechaLimite').value,
            horaLimite: document.getElementById('horaLimite').value,
            horario: document.getElementById('horario').value,
            estado: existente ? existente.estado : 'pendiente',
            fechaCreacion: existente ? existente.fechaCreacion : null,
            syncStatus: existente
                ? (existente.syncStatus === 'pending_create' ? 'pending_create' : 'pending_update')
                : 'pending_create'
        });

        const error = tarea.validar();
        if (error) {
            this.mostrarToast(error);
            return;
        }

        await SqliteService.guardarTarea(tarea);
        NotificationService.programar(tarea);
        await LoggerService.registrar(
            'INFO',
            idExistente ? 'Tarea modificada' : 'Tarea registrada',
            `${tarea.titulo} (${tarea.fechaLimite} ${tarea.horaLimite})`
        );

        this.limpiarFormulario();
        this.cambiarVista('view-tareas');
        await this.refrescarTodo();

        const syncRes = await SyncService.sincronizar();
        this.mostrarToast(syncRes.mensaje);
        await this.refrescarTodo();
    },

    editarTarea(id) {
        const tarea = this.tareas.find(t => t.id === id);
        if (!tarea) return;

        document.getElementById('formTitle').innerText = 'Modificar Actividad';
        document.getElementById('tareaId').value = tarea.id;
        document.getElementById('titulo').value = tarea.titulo;
        document.getElementById('descripcion').value = tarea.descripcion;
        document.getElementById('categoria').value = tarea.categoria;
        document.getElementById('prioridad').value = tarea.prioridad;
        document.getElementById('fechaLimite').value = tarea.fechaLimite;
        document.getElementById('horaLimite').value = tarea.horaLimite || '09:00';
        document.getElementById('horario').value = tarea.horario;

        this.cambiarVista('view-form');
    },

    limpiarFormulario() {
        document.getElementById('formTitle').innerText = 'Nueva Actividad Académica';
        document.getElementById('tareaForm').reset();
        document.getElementById('tareaId').value = '';
    },

    async alternarEstado(id) {
        const tarea = this.tareas.find(t => t.id === id);
        if (!tarea) return;

        tarea.estado = tarea.estado === 'completada' ? 'pendiente' : 'completada';
        if (tarea.syncStatus !== 'pending_create') {
            tarea.syncStatus = 'pending_update';
        }

        if (tarea.estado === 'completada') {
            NotificationService.cancelar(tarea.notificationId);
        } else {
            NotificationService.programar(tarea);
        }

        await SqliteService.guardarTarea(tarea);
        await LoggerService.registrar('INFO', 'Cambio de estado', `${tarea.titulo} -> ${tarea.estado}`);
        await this.refrescarTodo();

        await SyncService.sincronizar();
        await this.refrescarTodo();
    },

    async eliminarTarea(id) {
        const tarea = this.tareas.find(t => t.id === id);
        if (!tarea) return;

        NotificationService.cancelar(tarea.notificationId);

        if (tarea.syncStatus === 'pending_create') {
            await SqliteService.eliminarFisicamente(tarea.id);
        } else {
            tarea.syncStatus = 'pending_delete';
            await SqliteService.guardarTarea(tarea);
        }

        await LoggerService.registrar('INFO', 'Tarea eliminada', tarea.titulo);
        await this.refrescarTodo();

        const res = await SyncService.sincronizar();
        this.mostrarToast(res.mensaje);
        await this.refrescarTodo();
    },

    // LÓGICA CEDA (4/8 MÓDULOS INGLÉS) Y CEFODE
    async cargarVistaCeda() {
        this.progresoCeda = await SqliteService.obtenerProgresoCeda();
        document.getElementById('cedaTotalModulos').value = String(this.progresoCeda.totalModulos);
        document.getElementById('cedaFechaRegistro').value = this.progresoCeda.fechaRegistro;
        document.getElementById('cedaHorario').value = this.progresoCeda.horarioCeda;
        document.getElementById('cedaConstanciaCheck').checked = this.progresoCeda.constanciaObtenida;
        document.getElementById('cefodeActividad').value = this.progresoCeda.cefodeActividad;
        document.getElementById('cefodeHorario').value = this.progresoCeda.cefodeHorario;
        this.renderModulosCeda();
    },

    renderModulosCeda() {
        const grid = document.getElementById('cedaModulosGrid');
        const total = this.progresoCeda.totalModulos;
        let html = '';

        for (let i = 1; i <= total; i++) {
            const completado = this.progresoCeda.modulosCompletados.includes(i);
            html += `
                <div class="module-node ${completado ? 'done' : ''}" data-mod="${i}">
                    Módulo ${i}<br><small>${completado ? 'Acreditado' : 'Pendiente'}</small>
                </div>
            `;
        }
        grid.innerHTML = html;

        const badge = document.getElementById('badgeConstancia');
        const lista = this.progresoCeda.constanciaObtenida ||
            this.progresoCeda.modulosCompletados.length === total;
        badge.innerText = lista ? '🎓 Constancia Lista' : `${this.progresoCeda.modulosCompletados.length}/${total} Módulos`;
        badge.className = `badge-constancia ${lista ? 'lista' : ''}`;
    },

    async guardarCedaCefode() {
        this.progresoCeda.totalModulos = parseInt(document.getElementById('cedaTotalModulos').value, 10);
        this.progresoCeda.fechaRegistro = document.getElementById('cedaFechaRegistro').value;
        this.progresoCeda.horarioCeda = document.getElementById('cedaHorario').value;
        this.progresoCeda.constanciaObtenida = document.getElementById('cedaConstanciaCheck').checked;
        this.progresoCeda.cefodeActividad = document.getElementById('cefodeActividad').value;
        this.progresoCeda.cefodeHorario = document.getElementById('cefodeHorario').value;

        await SqliteService.guardarProgresoCeda(this.progresoCeda);
        await LoggerService.registrar(
            'INFO',
            'Progreso CEDA/CEFODE guardado',
            `Plan ${this.progresoCeda.totalModulos} módulos (${this.progresoCeda.modulosCompletados.length} completados)`
        );
        this.renderModulosCeda();
        this.mostrarToast('Progreso CEDA / CEFODE guardado en SQLite');
    },

    async generarTareaSeguimientoCeda() {
        await this.guardarCedaCefode();
        const siguienteMod = this.progresoCeda.modulosCompletados.length + 1;
        const total = this.progresoCeda.totalModulos;
        const hoy = new Date().toISOString().split('T')[0];

        const titulo = siguienteMod <= total
            ? `CEDA Inglés: Cursar Módulo ${siguienteMod} de ${total}`
            : 'CEDA Inglés: Trámite de Constancia Final';

        const tarea = new TareaModel({
            titulo,
            descripcion: `Registro inicial: ${this.progresoCeda.fechaRegistro || 'Sin fecha'}. Horario CEDA: ${this.progresoCeda.horarioCeda || 'Por definir'}. CEFODE: ${this.progresoCeda.cefodeActividad || 'N/A'} (${this.progresoCeda.cefodeHorario || 'Sin horario'}).`,
            categoria: 'CEDA - Inglés',
            prioridad: 'Alta',
            fechaLimite: hoy,
            horaLimite: '09:00',
            horario: this.progresoCeda.horarioCeda,
            syncStatus: 'pending_create'
        });

        await SqliteService.guardarTarea(tarea);
        NotificationService.programar(tarea);
        await this.refrescarTodo();
        this.cambiarVista('view-tareas');
        await SyncService.sincronizar();
        await this.refrescarTodo();
        this.mostrarToast('Actividad de seguimiento CEDA creada');
    },

    async renderLogs() {
        const logs = await LoggerService.obtenerLogs();
        const cont = document.getElementById('listaLogs');
        if (logs.length === 0) {
            cont.innerHTML = '<p class="helper-text">Sin eventos registrados.</p>';
            return;
        }
        cont.innerHTML = logs.map(l => `
            <div class="log-item log-${l.nivel}">
                <strong>[${l.nivel}] ${this.escaparHtml(l.evento)}</strong> (${l.fecha})<br>
                <span>${this.escaparHtml(l.detalle)}</span>
            </div>
        `).join('');
    },

    mostrarToast(msg) {
        const toast = document.getElementById('toast');
        toast.innerText = msg;
        toast.classList.add('show');
        setTimeout(() => toast.classList.remove('show'), 2800);
    },

    escaparHtml(str) {
        return String(str)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;');
    }
};
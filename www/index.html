<!DOCTYPE html>
<html lang="es">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="initial-scale=1, width=device-width, viewport-fit=cover">
    <meta http-equiv="Content-Security-Policy" content="default-src 'self' data: gap: https://ssl.gstatic.com 'unsafe-eval' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; media-src *; img-src 'self' data: content:; connect-src *;">
    <title>Task-Universitario</title>
    <link rel="stylesheet" href="css/styles.css">
</head>
<body>
    <header class="app-header">
        <div class="header-top">
            <div>
                <h1>Task-Universitario</h1>
                <span class="subtitle">Gestor Académico Multiplataforma</span>
            </div>
            <div id="networkBadge" class="status-pill online">
                <span class="dot"></span>
                <span id="networkText">En línea</span>
            </div>
        </div>
        <div class="sync-bar">
            <span id="pendingSyncText">0 pendiente(s) por sincronizar</span>
            <button id="btnSyncNow" class="btn-sync">↻ Sincronizar</button>
        </div>
    </header>

    <!-- VISTA 1: PANEL DE TAREAS -->
    <main id="view-tareas" class="view active">
        <section class="stats-grid">
            <div class="stat-card">
                <span class="stat-num" id="statPendientes">0</span>
                <span class="stat-label">Pendientes</span>
            </div>
            <div class="stat-card">
                <span class="stat-num" id="statCompletadas">0</span>
                <span class="stat-label">Completadas</span>
            </div>
            <div class="stat-card accent">
                <span class="stat-num" id="statTotal">0</span>
                <span class="stat-label">Total</span>
            </div>
        </section>

        <div class="filters-scroll">
            <select id="filtroEstado" class="filter-select">
                <option value="todas">Estado: Todas</option>
                <option value="pendiente">Pendientes</option>
                <option value="completada">Completadas</option>
            </select>
            <select id="filtroCategoria" class="filter-select">
                <option value="todas">Categoría: Todas</option>
                <option value="Materia">Materia</option>
                <option value="Examen">Examen</option>
                <option value="Proyecto">Proyecto</option>
                <option value="CEDA - Inglés">CEDA - Inglés</option>
                <option value="CEFODE">CEFODE</option>
            </select>
            <select id="filtroPrioridad" class="filter-select">
                <option value="todas">Prioridad: Todas</option>
                <option value="Alta">Alta</option>
                <option value="Media">Media</option>
                <option value="Baja">Baja</option>
            </select>
        </div>

        <div id="listaTareas" class="task-list"></div>
    </main>

    <!-- VISTA 2: FORMULARIO CREAR / EDITAR TAREA -->
    <main id="view-form" class="view">
        <div class="card">
            <h2 id="formTitle">Nueva Actividad Académica</h2>
            <form id="tareaForm">
                <input type="hidden" id="tareaId">

                <label>Título de la actividad *</label>
                <input type="text" id="titulo" placeholder="Escribe el titulo aqui" required>

                <label>Descripción</label>
                <textarea id="descripcion" placeholder="Escribe la descripción de la actividad"></textarea>

                <div class="form-row">
                    <div>
                        <label>Categoría</label>
                        <select id="categoria">
                            <option value="Materia">Materia</option>
                            <option value="Examen">Examen</option>
                            <option value="Proyecto">Proyecto</option>
                            <option value="CEDA - Inglés">CEDA - Inglés</option>
                            <option value="CEFODE">CEFODE</option>
                        </select>
                    </div>
                    <div>
                        <label>Prioridad</label>
                        <select id="prioridad">
                            <option value="Alta">🔴 Alta</option>
                            <option value="Media" selected>🟡 Media</option>
                            <option value="Baja">🟢 Baja</option>
                        </select>
                    </div>
                </div>

                <div class="form-row">
                    <div>
                        <label>Fecha Límite (Calendario) *</label>
                        <input type="date" id="fechaLimite" required>
                    </div>
                    <div>
                        <label>Hora Notificación *</label>
                        <select id="horaLimite" required>
                            <option value="07:00">07:00 AM</option>
                            <option value="08:00">08:00 AM</option>
                            <option value="09:00" selected>09:00 AM</option>
                            <option value="10:00">10:00 AM</option>
                            <option value="11:00">11:00 AM</option>
                            <option value="12:00">12:00 PM</option>
                            <option value="13:00">01:00 PM</option>
                            <option value="14:00">02:00 PM</option>
                            <option value="15:00">03:00 PM</option>
                            <option value="16:00">04:00 PM</option>
                            <option value="17:00">05:00 PM</option>
                            <option value="18:00">06:00 PM</option>
                            <option value="19:00">07:00 PM</option>
                            <option value="20:00">08:00 PM</option>
                            <option value="21:00">09:00 PM</option>
                            <option value="22:00">10:00 PM</option>
                            <option value="23:00">11:00 PM</option>
                        </select>
                    </div>
                </div>

                <label>Horario de Clase / Bloque</label>
                <select id="horario">
                    <option value="">Sin bloque asignado</option>
                    <option value="07:00 - 09:00">07:00 - 09:00</option>
                    <option value="09:00 - 11:00">09:00 - 11:00</option>
                    <option value="11:00 - 13:00">11:00 - 13:00</option>
                    <option value="13:00 - 15:00">13:00 - 15:00</option>
                    <option value="15:00 - 17:00">15:00 - 17:00</option>
                    <option value="17:00 - 19:00">17:00 - 19:00</option>
                    <option value="19:00 - 21:00">19:00 - 21:00</option>
                </select>

                <div class="form-actions">
                    <button type="submit" class="btn btn-primary">Guardar y Programar Alerta</button>
                    <button type="button" id="btnCancelarForm" class="btn btn-ghost">Cancelar</button>
                </div>
            </form>
        </div>
    </main>

    <!-- VISTA 3: RUTA CEDA (4/8 MÓDULOS DE INGLÉS) Y CEFODE -->
    <main id="view-idiomas" class="view">
        <div class="card">
            <div class="card-header-flex">
                <h2>Ruta de Inglés (CEDA)</h2>
                <span id="badgeConstancia" class="badge-constancia">En proceso</span>
            </div>
            <p class="helper-text">Control desde fecha de registro hasta obtención de constancia.</p>

            <div class="form-row">
                <div>
                    <label>Modalidad de Plan</label>
                    <select id="cedaTotalModulos">
                        <option value="4">Plan 4 Módulos</option>
                        <option value="8" selected>Plan 8 Módulos</option>
                    </select>
                </div>
                <div>
                    <label>Fecha de Registro</label>
                    <input type="date" id="cedaFechaRegistro">
                </div>
            </div>

            <label>Horario asignado CEDA</label>
            <select id="cedaHorario">
                <option value="Lun-Vie 08:00 - 09:00">Lun-Vie 08:00 - 09:00</option>
                <option value="Lun-Vie 13:00 - 14:00">Lun-Vie 13:00 - 14:00</option>
                <option value="Lun-Vie 17:00 - 18:00">Lun-Vie 17:00 - 18:00</option>
                <option value="Sabatino 08:00 - 13:00">Sabatino 08:00 - 13:00</option>
            </select>

            <label>Progreso de Módulos (Toca para marcar acreditado)</label>
            <div id="cedaModulosGrid" class="modules-grid"></div>

            <div class="constancia-box">
                <label class="checkbox-inline">
                    <input type="checkbox" id="cedaConstanciaCheck">
                    <span>🎓 Constancia de Idioma Obtenida</span>
                </label>
            </div>

            <hr class="divider">

            <h2>Actividades CEFODE</h2>
            <div class="form-row">
                <div>
                    <label>Taller / Disciplina</label>
                    <input type="text" id="cefodeActividad" placeholder="Nombre del taller">
                </div>
                <div>
                    <label>Horario CEFODE</label>
                    <select id="cefodeHorario">
                        <option value="Lun y Mie 16:00 - 18:00">Lun y Mie 16:00 - 18:00</option>
                        <option value="Mar y Jue 16:00 - 18:00">Mar y Jue 16:00 - 18:00</option>
                        <option value="Vie 14:00 - 17:00">Vie 14:00 - 17:00</option>
                    </select>
                </div>
            </div>

            <div class="form-actions">
                <button id="btnGuardarCeda" class="btn btn-primary">Guardar Progreso CEDA / CEFODE</button>
                <button id="btnGenerarTareaCeda" class="btn btn-outline">+ Crear Tarea de Seguimiento</button>
            </div>
        </div>
    </main>

    <!-- VISTA 4: SUPABASE REST API, OFFLINE Y LOGS -->
    <main id="view-sistema" class="view">
        <div class="card">
            <h2>Conexión Supabase REST API (App + Web)</h2>
            <label>Supabase Project URL</label>
            <input type="url" id="supabaseUrlInput" placeholder="https://tu-proyecto.supabase.co">
            <label>Supabase Anon Public Key</label>
            <input type="text" id="supabaseKeyInput" placeholder="eyJhbGciOiJIUzI1NiIsInR5cCI6...">
            <div class="form-actions">
                <button id="btnGuardarEndpoint" class="btn btn-primary">Guardar Credenciales Supabase</button>
                <button id="btnSimularOffline" class="btn btn-warning">Alternar Modo Offline (Prueba)</button>
            </div>
        </div>

        <div class="card">
            <div class="card-header-flex">
                <h2>Registro de Eventos y Errores</h2>
                <button id="btnLimpiarLogs" class="btn-small">Limpiar</button>
            </div>
            <div id="listaLogs" class="logs-container"></div>
        </div>
    </main>

    <nav class="bottom-nav">
        <button class="nav-btn active" data-target="view-tareas">
            <span>📋</span>
            <small>Tareas</small>
        </button>
        <button class="nav-btn" data-target="view-form" id="navNuevaTarea">
            <span>➕</span>
            <small>Nueva</small>
        </button>
        <button class="nav-btn" data-target="view-idiomas">
            <span>🎓</span>
            <small>CEDA/CEFODE</small>
        </button>
        <button class="nav-btn" data-target="view-sistema">
            <span>⚙️</span>
            <small>API & Logs</small>
        </button>
    </nav>

    <div id="toast" class="toast"></div>

    <script src="cordova.js"></script>
    <script src="js/models/TareaModel.js"></script>
    <script src="js/services/LoggerService.js"></script>
    <script src="js/services/NotificationService.js"></script>
    <script src="js/services/SqliteService.js"></script>
    <script src="js/services/ApiService.js"></script>
    <script src="js/services/SyncService.js"></script>
    <script src="js/viewmodels/TaskViewModel.js"></script>
    <script src="js/app.js"></script>
</body>
</html>
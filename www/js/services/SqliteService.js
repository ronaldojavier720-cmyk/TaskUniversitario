const SqliteService = {
    db: null,
    useLocalStorage: false,

    async init() {
        if (window.sqlitePlugin) {
            this.db = window.sqlitePlugin.openDatabase({
                name: 'task_universitario.db',
                location: 'default'
            });
            await this.crearTablas();
            LoggerService.init(this.db);
            await LoggerService.registrar('INFO', 'SQLite Inicializado', 'Base de datos móvil lista');
        } else {
            this.useLocalStorage = true;
            await LoggerService.registrar('INFO', 'Modo Web Activo', 'Almacenamiento local del navegador listo');
        }
    },

    ejecutarSql(query, params = []) {
        return new Promise((resolve, reject) => {
            this.db.transaction(tx => {
                tx.executeSql(
                    query,
                    params,
                    (_, result) => resolve(result),
                    (_, error) => {
                        reject(error);
                        return false;
                    }
                );
            });
        });
    },

    async crearTablas() {
        await this.ejecutarSql(`
            CREATE TABLE IF NOT EXISTS tareas (
                id TEXT PRIMARY KEY,
                remoteId TEXT,
                notificationId INTEGER,
                titulo TEXT NOT NULL,
                descripcion TEXT,
                categoria TEXT,
                prioridad TEXT,
                fechaLimite TEXT,
                horaLimite TEXT,
                horario TEXT,
                estado TEXT,
                fechaCreacion TEXT,
                syncStatus TEXT
            )
        `);

        await this.ejecutarSql(`
            CREATE TABLE IF NOT EXISTS ceda_progreso (
                id INTEGER PRIMARY KEY,
                totalModulos INTEGER,
                fechaRegistro TEXT,
                horarioCeda TEXT,
                modulosCompletados TEXT,
                constanciaObtenida INTEGER,
                cefodeActividad TEXT,
                cefodeHorario TEXT
            )
        `);

        await this.ejecutarSql(`
            CREATE TABLE IF NOT EXISTS system_logs (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                nivel TEXT,
                evento TEXT,
                detalle TEXT,
                fecha TEXT
            )
        `);
    },

    _leerWebTareas() {
        return JSON.parse(localStorage.getItem('tu_web_tareas') || '[]');
    },

    _guardarWebTareas(lista) {
        localStorage.setItem('tu_web_tareas', JSON.stringify(lista));
    },

    async guardarTarea(tarea) {
        if (this.useLocalStorage) {
            const lista = this._leerWebTareas();
            const idx = lista.findIndex(t => t.id === tarea.id);
            if (idx >= 0) lista[idx] = tarea;
            else lista.push(tarea);
            this._guardarWebTareas(lista);
            return;
        }

        await this.ejecutarSql(
            `INSERT OR REPLACE INTO tareas 
            (id, remoteId, notificationId, titulo, descripcion, categoria, prioridad, fechaLimite, horaLimite, horario, estado, fechaCreacion, syncStatus)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [
                tarea.id,
                tarea.remoteId,
                tarea.notificationId,
                tarea.titulo,
                tarea.descripcion,
                tarea.categoria,
                tarea.prioridad,
                tarea.fechaLimite,
                tarea.horaLimite,
                tarea.horario,
                tarea.estado,
                tarea.fechaCreacion,
                tarea.syncStatus
            ]
        );
    },

    async obtenerTareasVisibles() {
        if (this.useLocalStorage) {
            return this._leerWebTareas()
                .filter(t => t.syncStatus !== 'pending_delete')
                .sort((a, b) => `${a.fechaLimite} ${a.horaLimite}`.localeCompare(`${b.fechaLimite} ${b.horaLimite}`))
                .map(item => new TareaModel(item));
        }

        const res = await this.ejecutarSql(
            "SELECT * FROM tareas WHERE syncStatus != 'pending_delete' ORDER BY fechaLimite ASC, horaLimite ASC",
            []
        );
        const lista = [];
        for (let i = 0; i < res.rows.length; i++) {
            lista.push(new TareaModel(res.rows.item(i)));
        }
        return lista;
    },

    async obtenerPendientesSync() {
        if (this.useLocalStorage) {
            return this._leerWebTareas()
                .filter(t => t.syncStatus !== 'synced')
                .map(item => new TareaModel(item));
        }

        const res = await this.ejecutarSql(
            "SELECT * FROM tareas WHERE syncStatus != 'synced'",
            []
        );
        const lista = [];
        for (let i = 0; i < res.rows.length; i++) {
            lista.push(new TareaModel(res.rows.item(i)));
        }
        return lista;
    },

    async eliminarFisicamente(id) {
        if (this.useLocalStorage) {
            const lista = this._leerWebTareas().filter(t => t.id !== id);
            this._guardarWebTareas(lista);
            return;
        }

        await this.ejecutarSql('DELETE FROM tareas WHERE id = ?', [id]);
    },

    async guardarProgresoCeda(data) {
        if (this.useLocalStorage) {
            localStorage.setItem('tu_web_ceda', JSON.stringify(data));
            return;
        }

        await this.ejecutarSql(
            `INSERT OR REPLACE INTO ceda_progreso 
            (id, totalModulos, fechaRegistro, horarioCeda, modulosCompletados, constanciaObtenida, cefodeActividad, cefodeHorario)
            VALUES (1, ?, ?, ?, ?, ?, ?, ?)`,
            [
                data.totalModulos,
                data.fechaRegistro,
                data.horarioCeda,
                JSON.stringify(data.modulosCompletados),
                data.constanciaObtenida ? 1 : 0,
                data.cefodeActividad,
                data.cefodeHorario
            ]
        );
    },

    async obtenerProgresoCeda() {
        if (this.useLocalStorage) {
            const guardado = localStorage.getItem('tu_web_ceda');
            if (guardado) return JSON.parse(guardado);
            return {
                totalModulos: 8,
                fechaRegistro: '',
                horarioCeda: '',
                modulosCompletados: [],
                constanciaObtenida: false,
                cefodeActividad: '',
                cefodeHorario: ''
            };
        }

        const res = await this.ejecutarSql('SELECT * FROM ceda_progreso WHERE id = 1', []);
        if (res.rows.length === 0) {
            return {
                totalModulos: 8,
                fechaRegistro: '',
                horarioCeda: '',
                modulosCompletados: [],
                constanciaObtenida: false,
                cefodeActividad: '',
                cefodeHorario: ''
            };
        }
        const row = res.rows.item(0);
        return {
            totalModulos: row.totalModulos,
            fechaRegistro: row.fechaRegistro || '',
            horarioCeda: row.horarioCeda || '',
            modulosCompletados: JSON.parse(row.modulosCompletados || '[]'),
            constanciaObtenida: row.constanciaObtenida === 1,
            cefodeActividad: row.cefodeActividad || '',
            cefodeHorario: row.cefodeHorario || ''
        };
    }
};
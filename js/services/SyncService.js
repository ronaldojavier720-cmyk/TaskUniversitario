const SyncService = {
    modoOfflineForzado: false,
    sincronizando: false,

    estaEnLinea() {
        if (this.modoOfflineForzado) return false;
        if (navigator.connection && window.Connection) {
            return navigator.connection.type !== Connection.NONE;
        }
        return navigator.onLine;
    },

    async sincronizar() {
        if (this.sincronizando) return { ok: false, mensaje: 'Sincronización en curso...' };
        if (!this.estaEnLinea()) {
            await LoggerService.registrar('INFO', 'Modo Offline', 'Guardado solo en SQLite local');
            return { ok: false, mensaje: 'Sin conexión. Guardado localmente.' };
        }
        if (!ApiService.estaConfigurado()) {
            return { ok: false, mensaje: 'Configura Supabase en la pestaña API & Logs.' };
        }

        this.sincronizando = true;
        let subidos = 0;
        let eliminadosRemotos = 0;

        try {
            // 1. Subir registros pendientes desde este dispositivo hacia Supabase
            const pendientes = await SqliteService.obtenerPendientesSync();
            for (const tarea of pendientes) {
                if (tarea.syncStatus === 'pending_create') {
                    const creada = await ApiService.crearTareaRemota(tarea);
                    tarea.remoteId = String(creada.id);
                    tarea.syncStatus = 'synced';
                    await SqliteService.guardarTarea(tarea);
                    await LoggerService.registrar('SYNC', 'POST Supabase', `Subida: ${tarea.titulo}`);
                    subidos++;
                } else if (tarea.syncStatus === 'pending_update') {
                    const act = await ApiService.actualizarTareaRemota(tarea);
                    tarea.remoteId = String(act.id);
                    tarea.syncStatus = 'synced';
                    await SqliteService.guardarTarea(tarea);
                    await LoggerService.registrar('SYNC', 'PATCH Supabase', `Actualizada: ${tarea.titulo}`);
                    subidos++;
                } else if (tarea.syncStatus === 'pending_delete') {
                    await ApiService.eliminarTareaRemota(tarea);
                    await SqliteService.eliminarFisicamente(tarea.id);
                    await LoggerService.registrar('SYNC', 'DELETE Supabase', `Eliminada: ${tarea.titulo}`);
                    subidos++;
                }
            }

            // 2. Descargar registros creados o editados desde otros dispositivos
            const remotas = await ApiService.consultarTareasRemotas();
            const locales = await SqliteService.obtenerTareasVisibles();

            for (const r of remotas) {
                const remoteIdStr = String(r.id);
                const localMatch = locales.find(l => l.remoteId === remoteIdStr);

                if (!localMatch) {
                    const nuevaDesdeWeb = new TareaModel({
                        id: 'web_' + remoteIdStr,
                        remoteId: remoteIdStr,
                        titulo: r.titulo,
                        descripcion: r.descripcion || '',
                        categoria: r.categoria || 'Materia',
                        prioridad: r.prioridad || 'Media',
                        fechaLimite: r.fecha_limite,
                        horaLimite: r.hora_limite || '09:00',
                        horario: r.horario || '',
                        estado: r.estado || 'pendiente',
                        fechaCreacion: r.fecha_creacion,
                        syncStatus: 'synced'
                    });
                    await SqliteService.guardarTarea(nuevaDesdeWeb);
                    NotificationService.programar(nuevaDesdeWeb);
                } else if (localMatch.syncStatus === 'synced') {
                    localMatch.titulo = r.titulo;
                    localMatch.descripcion = r.descripcion || '';
                    localMatch.categoria = r.categoria || 'Materia';
                    localMatch.prioridad = r.prioridad || 'Media';
                    localMatch.fechaLimite = r.fecha_limite;
                    localMatch.horaLimite = r.hora_limite || '09:00';
                    localMatch.horario = r.horario || '';
                    localMatch.estado = r.estado || 'pendiente';
                    await SqliteService.guardarTarea(localMatch);
                    NotificationService.programar(localMatch);
                }
            }

            // 3. Eliminar localmente tareas que fueron borradas en otro dispositivo
            const idsEnNube = new Set(remotas.map(r => String(r.id)));
            for (const local of locales) {
                if (local.syncStatus === 'synced' && local.remoteId && !idsEnNube.has(String(local.remoteId))) {
                    NotificationService.cancelar(local.notificationId);
                    await SqliteService.eliminarFisicamente(local.id);
                    await LoggerService.registrar('SYNC', 'Eliminada en otro dispositivo', `Quitada: ${local.titulo}`);
                    eliminadosRemotos++;
                }
            }

            await LoggerService.registrar(
                'SYNC',
                'Sincronización Completa',
                `${subidos} subidos, ${eliminadosRemotos} quitados, ${remotas.length} en nube`
            );
            return { ok: true, mensaje: `Sincronizado con Supabase (${remotas.length} en línea)` };
        } catch (error) {
            await LoggerService.registrar('ERROR', 'Error Supabase REST', error.message);
            return { ok: false, mensaje: error.message };
        } finally {
            this.sincronizando = false;
        }
    }
};
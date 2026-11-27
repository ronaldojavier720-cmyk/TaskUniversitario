class TareaModel {
    constructor({
        id = null,
        remoteId = null,
        notificationId = null,
        titulo = '',
        descripcion = '',
        categoria = 'Materia',
        prioridad = 'Media',
        fechaLimite = '',
        horaLimite = '09:00',
        horario = '',
        estado = 'pendiente',
        fechaCreacion = null,
        syncStatus = 'pending_create'
    } = {}) {
        this.id = id || 'local_' + Date.now() + '_' + Math.floor(Math.random() * 1000);
        this.remoteId = remoteId;
        this.notificationId = notificationId || Math.floor(Date.now() % 2147483647);
        this.titulo = titulo.trim();
        this.descripcion = descripcion.trim();
        this.categoria = categoria;
        this.prioridad = prioridad;
        this.fechaLimite = fechaLimite;
        this.horaLimite = horaLimite || '09:00';
        this.horario = horario.trim();
        this.estado = estado; // 'pendiente' | 'completada'
        this.fechaCreacion = fechaCreacion || new Date().toISOString();
        // 'synced' | 'pending_create' | 'pending_update' | 'pending_delete'
        this.syncStatus = syncStatus;
    }

    validar() {
        if (!this.titulo) return 'Escribe el título de la actividad.';
        if (!this.fechaLimite) return 'Selecciona una fecha límite.';
        if (!this.horaLimite) return 'Selecciona una hora para la notificación.';
        return null;
    }

    toSupabasePayload() {
        return {
            titulo: this.titulo,
            descripcion: this.descripcion,
            categoria: this.categoria,
            prioridad: this.prioridad,
            fecha_limite: this.fechaLimite,
            hora_limite: this.horaLimite,
            horario: this.horario,
            estado: this.estado,
            fecha_creacion: this.fechaCreacion
        };
    }
}
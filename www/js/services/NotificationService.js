const NotificationService = {
    programar(tarea) {
        if (!window.cordova || !cordova.plugins || !cordova.plugins.notification) {
            return;
        }

        // Cancelar notificación previa de esta tarea si existía
        this.cancelar(tarea.notificationId);

        if (tarea.estado === 'completada' || !tarea.fechaLimite || !tarea.horaLimite) {
            return;
        }

        const [year, month, day] = tarea.fechaLimite.split('-').map(Number);
        const [hour, minute] = tarea.horaLimite.split(':').map(Number);
        const fechaDisparo = new Date(year, month - 1, day, hour, minute, 0);

        // Solo programar si la fecha y hora elegidas son futuras
        if (fechaDisparo <= new Date()) {
            return;
        }

        cordova.plugins.notification.local.schedule({
            id: tarea.notificationId,
            title: `⏰ Recordatorio: ${tarea.titulo}`,
            text: `${tarea.categoria} (${tarea.prioridad}) - Vence hoy a las ${tarea.horaLimite}`,
            foreground: true,
            trigger: { at: fechaDisparo }
        });

        LoggerService.registrar(
            'INFO',
            'Notificación programada',
            `${tarea.titulo} para ${tarea.fechaLimite} ${tarea.horaLimite}`
        );
    },

    cancelar(notificationId) {
        if (window.cordova && cordova.plugins && cordova.plugins.notification && notificationId) {
            cordova.plugins.notification.local.cancel(notificationId);
        }
    }
};
async function iniciarApp() {
    try {
        if (window.cordova && cordova.plugins && cordova.plugins.notification) {
            cordova.plugins.notification.local.hasPermission((granted) => {
                if (!granted) {
                    cordova.plugins.notification.local.requestPermission();
                }
            });
        }

        await SqliteService.init();
        await TaskViewModel.init();

        const alRecuperarRed = async () => {
            await LoggerService.registrar('INFO', 'Red detectada', 'Conexión a Internet restablecida');
            TaskViewModel.actualizarEstadoRedUI();
            const res = await SyncService.sincronizar();
            TaskViewModel.mostrarToast(res.mensaje);
            await TaskViewModel.refrescarTodo();
        };

        const alPerderRed = async () => {
            await LoggerService.registrar('INFO', 'Red perdida', 'Modo sin conexión activo');
            TaskViewModel.actualizarEstadoRedUI();
        };

        document.addEventListener('online', alRecuperarRed, false);
        document.addEventListener('offline', alPerderRed, false);
        window.addEventListener('online', alRecuperarRed);
        window.addEventListener('offline', alPerderRed);

        await SyncService.sincronizar();
        await TaskViewModel.refrescarTodo();
    } catch (error) {
        console.error('Error crítico al iniciar Task-Universitario:', error);
        alert('Error inicializando la aplicación: ' + error.message);
    }
}

if (window.cordova) {
    document.addEventListener('deviceready', iniciarApp, false);
} else if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', iniciarApp);
} else {
    iniciarApp();
}
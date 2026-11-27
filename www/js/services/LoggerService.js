const LoggerService = {
    db: null,
    logsCache: [],

    init(sqliteDb) {
        this.db = sqliteDb;
    },

    async registrar(nivel, evento, detalle = '') {
        const registro = {
            nivel, // 'INFO' | 'SYNC' | 'ERROR'
            evento,
            detalle: typeof detalle === 'object' ? JSON.stringify(detalle) : String(detalle),
            fecha: new Date().toLocaleString()
        };

        this.logsCache.unshift(registro);
        if (this.logsCache.length > 100) this.logsCache.pop();

        console.log(`[${registro.nivel}] ${registro.evento}: ${registro.detalle}`);

        if (this.db) {
            try {
                await SqliteService.ejecutarSql(
                    'INSERT INTO system_logs (nivel, evento, detalle, fecha) VALUES (?, ?, ?, ?)',
                    [registro.nivel, registro.evento, registro.detalle, registro.fecha]
                );
            } catch (e) {
                console.error('Error guardando log en SQLite:', e);
            }
        }
    },

    async obtenerLogs() {
        if (!this.db) return this.logsCache;
        const res = await SqliteService.ejecutarSql(
            'SELECT * FROM system_logs ORDER BY id DESC LIMIT 50',
            []
        );
        const items = [];
        for (let i = 0; i < res.rows.length; i++) {
            items.push(res.rows.item(i));
        }
        return items;
    },

    async limpiarLogs() {
        this.logsCache = [];
        if (this.db) {
            await SqliteService.ejecutarSql('DELETE FROM system_logs', []);
        }
    }
};
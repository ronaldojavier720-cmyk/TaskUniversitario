// REEMPLAZA ESTOS DOS VALORES CON TUS CREDENCIALES DE SUPABASE:
const DEFAULT_SUPABASE_URL = 'https://ffohlamwlzqzhttjucvi.supabase.co';
const DEFAULT_SUPABASE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImZmb2hsYW13bHpxemh0dGp1Y3ZpIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTU1ODYyODUsImV4cCI6MjExMTE2MjI4NX0.jDtSvCAmWiLusHdDQY8ZB-PZ3cBJlOfq0qo7DXJd-9c';

const ApiService = {
    supabaseUrl: localStorage.getItem('supabase_url') ||
        (DEFAULT_SUPABASE_URL.startsWith('http') ? DEFAULT_SUPABASE_URL : ''),
    supabaseKey: localStorage.getItem('supabase_key') ||
        (DEFAULT_SUPABASE_KEY.startsWith('eyJ') ? DEFAULT_SUPABASE_KEY : ''),

    setCredenciales(url, key) {
        this.supabaseUrl = url.trim().replace(/\/$/, '');
        this.supabaseKey = key.trim();
        localStorage.setItem('supabase_url', this.supabaseUrl);
        localStorage.setItem('supabase_key', this.supabaseKey);
    },

    estaConfigurado() {
        return Boolean(this.supabaseUrl && this.supabaseKey);
    },

    getEndpoint() {
        return `${this.supabaseUrl}/rest/v1/tareas`;
    },

    async request(url, options = {}) {
        if (!this.estaConfigurado()) {
            throw new Error('Faltan credenciales de Supabase (URL o Anon Key).');
        }

        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 8000);

        try {
            const response = await fetch(url, {
                ...options,
                headers: {
                    'apikey': this.supabaseKey,
                    'Authorization': `Bearer ${this.supabaseKey}`,
                    'Content-Type': 'application/json',
                    'Prefer': 'return=representation',
                    ...(options.headers || {})
                },
                signal: controller.signal
            });
            clearTimeout(timeoutId);

            if (!response.ok) {
                const errText = await response.text();
                throw new Error(`Supabase HTTP ${response.status}: ${errText}`);
            }

            if (response.status === 204) return null;
            return await response.json();
        } catch (error) {
            clearTimeout(timeoutId);
            throw error;
        }
    },

    async consultarTareasRemotas() {
        return await this.request(`${this.getEndpoint()}?select=*&order=fecha_limite.asc`, {
            method: 'GET'
        });
    },

async crearTareaRemota(tarea) {
        const data = await this.request(this.getEndpoint(), {
            method: 'POST',
            body: JSON.stringify(tarea.toSupabasePayload())
        });
        const registro = Array.isArray(data) ? data[0] : data;
        if (!registro || !registro.id) {
            throw new Error('Supabase no devolvió el ID creado. Revisa la política SELECT en RLS.');
        }
        return registro;
    },

    async actualizarTareaRemota(tarea) {
        if (!tarea.remoteId) return await this.crearTareaRemota(tarea);
        const data = await this.request(`${this.getEndpoint()}?id=eq.${tarea.remoteId}`, {
            method: 'PATCH',
            body: JSON.stringify(tarea.toSupabasePayload())
        });
        const registro = Array.isArray(data) ? data[0] : data;

        // Si el ID anterior no existe en Supabase, insertarla como registro nuevo
        if (!registro || !registro.id) {
            return await this.crearTareaRemota(tarea);
        }
        return registro;
    },

    async eliminarTareaRemota(tarea) {
        if (!tarea.remoteId) return;
        await this.request(`${this.getEndpoint()}?id=eq.${tarea.remoteId}`, {
            method: 'DELETE'
        });
    }
};
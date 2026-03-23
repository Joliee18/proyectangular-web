import { Injectable } from '@angular/core';
import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { environment } from '../../environments/environment';

@Injectable({
    providedIn: 'root'
})
export class SupabaseService {
    private supabase: SupabaseClient;

    constructor() {
        this.supabase = createClient(environment.supabaseUrl, environment.supabaseKey);
    }

    // Método para registrar una nueva persona en la tabla "personas"
    async registrarPersona(personaData: any) {
        const { data, error } = await this.supabase
            .from('personas')
            .insert([personaData]);

        if (error) {
            throw error;
        }

        return data;
    }

    // Método para registrar mensajes en la tabla "mensajes"
    async insertarMensaje(mensajeData: any) {
        const { data, error } = await this.supabase
            .from('mensajes')
            .insert([mensajeData]);

        if (error) {
            throw error;
        }

        return data;
    }

    // Método para obtener todas las personas registradas
    async obtenerPersonas() {
        const { data, error } = await this.supabase
            .from('personas')
            .select('*')
            .order('created_at', { ascending: false });

        if (error) {
            throw error;
        }

        return data;
    }

    // Método para actualizar una persona
    async actualizarPersona(id: any, datos: any) {
        // Excluimos las columnas generadas automáticamente si existen
        const { id: _, created_at: __, ...datosAActualizar } = datos;

        const { data, error } = await this.supabase
            .from('personas')
            .update(datosAActualizar)
            .eq('id', id);

        if (error) throw error;
        return data;
    }

    // Método para eliminar una persona
    async eliminarPersona(id: any) {
        const { data, error } = await this.supabase
            .from('personas')
            .delete()
            .eq('id', id);

        if (error) throw error;
        return data;
    }
}

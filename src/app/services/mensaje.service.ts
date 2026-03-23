import { Injectable } from '@angular/core';
import { Observable, from } from 'rxjs';
import { SupabaseService } from './supabase.service';

@Injectable({
  providedIn: 'root'
})
export class MensajeService {

  constructor(private supabaseService: SupabaseService) {
    console.log('MensajeService ahora está conectado a Supabase');
  }

  enviarMensaje(texto: string): Observable<any> {
    // Usamos el cliente de supabase inyectado para insertar a la tabla 'mensajes'
    // from() convierte la Promesa de Supabase en el Observable que espera el componente original
    return from(
      this.supabaseService.insertarMensaje({ contenido: texto })
    );
  }
}
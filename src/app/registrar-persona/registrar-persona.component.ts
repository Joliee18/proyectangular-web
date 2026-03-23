import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { SupabaseService } from '../services/supabase.service';

@Component({
  selector: 'app-registrar-persona',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './registrar-persona.component.html',
  styleUrls: ['./registrar-persona.component.css']
})
export class RegistrarPersonaComponent implements OnInit {
  captchaCheck: boolean = false;
  mostrarFormulario: boolean = false; // Control de visibilidad del formulario
  personasGuardadas: any[] = []; // Arreglo para guardar los datos de la tabla
  personaEditandoId: any = null; // Guardará el ID del registro siendo editado

  // Variables para filtros
  filtroNombre: string = '';
  filtroFecha: string = '';
  filtroTelefono: string = '';

  // Variables para paginación
  paginaActual: number = 1;
  tamanoPagina: number = 5;

  get personasFiltradas() {
    const normalize = (str: string) => {
      if (!str) return '';
      return str.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
    };

    return this.personasGuardadas.filter(p => {
      const matchNombre = !this.filtroNombre || normalize(p.nombre).includes(normalize(this.filtroNombre));
      const matchFecha = !this.filtroFecha || (p.fechaNacimiento && p.fechaNacimiento.includes(this.filtroFecha));
      const matchTel = !this.filtroTelefono || (p.tel && p.tel.includes(this.filtroTelefono));
      return matchNombre && matchFecha && matchTel;
    });
  }

  get personasPaginadas() {
    const inicio = (this.paginaActual - 1) * this.tamanoPagina;
    const fin = inicio + this.tamanoPagina;
    return this.personasFiltradas.slice(inicio, fin);
  }

  get totalPaginas() {
    return Math.max(1, Math.ceil(this.personasFiltradas.length / this.tamanoPagina));
  }

  cambiarPagina(delta: number) {
    const nuevaPagina = this.paginaActual + delta;
    if (nuevaPagina >= 1 && nuevaPagina <= this.totalPaginas) {
      this.paginaActual = nuevaPagina;
    }
  }

  limpiarFiltros() {
    this.filtroNombre = '';
    this.filtroFecha = '';
    this.filtroTelefono = '';
    this.paginaActual = 1;
  }

  constructor(private supabaseService: SupabaseService) { }

  ngOnInit(): void {
    this.cargarPersonas();
  }

  async cargarPersonas() {
    try {
      this.personasGuardadas = await this.supabaseService.obtenerPersonas() || [];
      this.paginaActual = 1; // Reseteamos a la página 1 cuando se recargan datos
    } catch (error) {
      console.error('Error al cargar personas:', error);
    }
  }

  persona = {
    nombre: '',
    correo: '',
    fechaNacimiento: '',
    tel: '',
    pass: '',
    cpass: ''
  };

  // Objeto para almacenar estados de validación y mensajes de error
  errors = {
    nombre: { hasError: false, message: '' },
    correo: { hasError: false, message: '' },
    fechaNacimiento: { hasError: false, message: '' },
    tel: { hasError: false, message: '' },
    pass: { hasError: false, message: '' },
    cpass: { hasError: false, message: '' }
  };

  // Método para validar en tiempo real
  validateField(fieldName: keyof typeof this.persona, value: any): void {
    switch (fieldName) {
      case 'nombre':
        this.errors.nombre.hasError = !value || value.trim() === '';
        this.errors.nombre.message = this.errors.nombre.hasError ? 'El nombre es requerido' : '';

        // También validar patrón si hay valor
        if (value && !/^[^;\-]*$/.test(value)) {
          this.errors.nombre.hasError = true;
          this.errors.nombre.message = 'El nombre contiene caracteres no permitidos';
        }
        break;

      case 'correo':
        const emailPattern = /^[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,4}$/;
        this.errors.correo.hasError = !value || !emailPattern.test(value);
        this.errors.correo.message = this.errors.correo.hasError ? 'Correo electrónico inválido' : '';
        break;

      case 'fechaNacimiento':
        if (!value) {
          this.errors.fechaNacimiento.hasError = true;
          this.errors.fechaNacimiento.message = 'La fecha de nacimiento es requerida';
        } else {
          const hoy = new Date();
          const fechaNac = new Date(value);
          let age = hoy.getFullYear() - fechaNac.getFullYear();
          const m = hoy.getMonth() - fechaNac.getMonth();
          if (m < 0 || (m === 0 && hoy.getDate() < fechaNac.getDate())) {
            age--;
          }
          this.errors.fechaNacimiento.hasError = age < 18 || age > 99;
          this.errors.fechaNacimiento.message = this.errors.fechaNacimiento.hasError ? 'Debes ser mayor de 18 y menor de 99 años' : '';
        }
        break;

      case 'tel':
        const telPattern = /^[0-9]{10}$/;
        this.errors.tel.hasError = !value || !telPattern.test(value);
        this.errors.tel.message = this.errors.tel.hasError ? 'El teléfono debe tener 10 dígitos' : '';
        break;

      case 'pass':
        this.errors.pass.hasError = !value || value.length < 8;
        this.errors.pass.message = this.errors.pass.hasError ? 'La contraseña debe tener al menos 8 caracteres' : '';

        // Validar que las contraseñas coincidan si cpass ya tiene valor
        if (this.persona.cpass && value !== this.persona.cpass) {
          this.errors.cpass.hasError = true;
          this.errors.cpass.message = 'Las contraseñas no coinciden';
        } else if (this.persona.cpass) {
          this.errors.cpass.hasError = false;
          this.errors.cpass.message = '';
        }
        break;

      case 'cpass':
        this.errors.cpass.hasError = !value || value !== this.persona.pass;
        this.errors.cpass.message = this.errors.cpass.hasError ? 'Las contraseñas no coinciden' : '';
        break;
    }
  }

  // Método para validar todo el formulario
  validateAll(): boolean {
    // Validar cada campo
    Object.keys(this.persona).forEach(field => {
      this.validateField(field as keyof typeof this.persona, this.persona[field as keyof typeof this.persona]);
    });

    // Verificar si hay algún error
    return !Object.values(this.errors).some(error => error.hasError);
  }

  onCaptchaChange(event: any): void {
    this.captchaCheck = event.target.checked;
  }

  async finalizarRegistro(): Promise<void> {
    if (this.validateAll() && this.captchaCheck) {
      try {
        if (this.personaEditandoId) {
          // Estamos actualizando
          await this.supabaseService.actualizarPersona(this.personaEditandoId, this.persona);
          alert("✅ Registro actualizado exitosamente.");
        } else {
          // Estamos insertando
          await this.supabaseService.registrarPersona(this.persona);
          alert("✅ Registro procesado exitosamente en Supabase.");
        }

        // Refrescar la tabla
        this.cargarPersonas();
        // Limpiar y ocultar el formulario
        this.cerrarFormulario();
      } catch (error: any) {
        console.error('Error al guardar en Supabase:', error);
        alert("❌ Error al procesar en la base de datos: " + error.message);
      }
    } else {
      alert("❌ Por favor corrige los errores en el formulario.");
    }
  }

  cerrarFormulario() {
    this.persona = { nombre: '', correo: '', fechaNacimiento: '', tel: '', pass: '', cpass: '' };
    this.captchaCheck = false;
    this.mostrarFormulario = false;
    this.personaEditandoId = null;
  }

  cargarParaEditar(p: any) {
    this.persona = {
      nombre: p.nombre,
      correo: p.correo,
      fechaNacimiento: p.fechaNacimiento,
      tel: p.tel,
      pass: p.pass || '',
      cpass: p.cpass || p.pass || ''
    };
    this.personaEditandoId = p.id;
    this.mostrarFormulario = true;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  async eliminarRegistro(id: any) {
    if (confirm("⚠️ ¿Estás totalmente seguro de querer eliminar este registro de manera permanente?")) {
      try {
        await this.supabaseService.eliminarPersona(id);
        alert("✅ Registro eliminado correctamente.");
        this.cargarPersonas();
      } catch (error: any) {
        console.error('Error al eliminar:', error);
        alert("❌ Ocurrió un error al intentar eliminar el registro.");
      }
    }
  }

  // Método para limpiar errores cuando el usuario comienza a escribir
  onFieldFocus(fieldName: keyof typeof this.errors): void {
    this.errors[fieldName].hasError = false;
    this.errors[fieldName].message = '';
  }

  // Verificar si el formulario está listo para enviar
  isFormReady(): boolean {
    const allFieldsFilled = Object.values(this.persona).every(value =>
      value !== null && value !== '' && value !== undefined
    );

    const noErrors = !Object.values(this.errors).some(error => error.hasError);

    return allFieldsFilled && noErrors && this.captchaCheck;
  }
}
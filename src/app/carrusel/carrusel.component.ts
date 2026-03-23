import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
    selector: 'app-carrusel',
    standalone: true,
    imports: [CommonModule],
    templateUrl: './carrusel.component.html',
    styleUrls: ['./carrusel.component.css']
})
export class CarruselComponent implements OnInit {
    // Array de imágenes que se mostrarán en el carrusel
    imagenes: string[] = [];

    cargando: boolean = false;
    indiceActual: number = 0;

    ngOnInit() {
        // Cambiar automáticamente la imagen cada 4 segundos
        setInterval(() => {
            this.siguienteImagen();
        }, 4000);
    }

    siguienteImagen() {
        if (this.imagenes.length > 0) {
            this.indiceActual = (this.indiceActual + 1) % this.imagenes.length;
        }
    }

    anteriorImagen() {
        if (this.imagenes.length > 0) {
            this.indiceActual = (this.indiceActual - 1 + this.imagenes.length) % this.imagenes.length;
        }
    }

    async subirImagen(event: any) {
        const file = event.target.files[0];
        if (!file) return;

        this.cargando = true;

        // Preparar el archivo mediante FormData para la API
        const formData = new FormData();
        formData.append('image', file);

        // API Key de ImgBB - 
        // ¡OJO! Aquí colocarás la API KEY que generes gratis en api.imgbb.com
        const apiKey = 'cecf75c43ef5fe4e2acc1cd60d46f126';

        try {
            const response = await fetch(`https://api.imgbb.com/1/upload?key=${apiKey}`, {
                method: 'POST',
                body: formData
            });
            const data = await response.json();

            if (data.success) {
                // Obtenemos el link directo a la imagen subida en la nube ImgBB
                const imagenUrl = data.data.url;

                // La agregamos al principio del array (para verla inmediatamente)
                this.imagenes.unshift(imagenUrl);
                // Regresamos el carrusel a la primera posición
                this.indiceActual = 0;
            } else {
                alert('Hubo un error al subir la imagen en ImgBB. ¿Verificaste tu API-KEY?');
                console.error('Detalles ImgBB:', data);
            }
        } catch (error) {
            console.error('Error de red:', error);
            alert('Hubo un problema de red enviando la imagen.');
        } finally {
            this.cargando = false;
            // Reseteamos el input de tipo file por si queremos subir la misma archivo otra vez
            event.target.value = null;
        }
    }
}

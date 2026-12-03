# CódigoLibre Academy 2.1 — PWA

Versión mejorada de la base PWA de la academia personal.

## Funciones incluidas
- Interfaz adaptable a móvil, tableta, escritorio y Samsung DeX.
- Secciones de Inicio, Academia, Laboratorios, Tutor, Matemáticas y economía, Biblioteca y Configuración.
- Editor de JavaScript, HTML y CSS; ejecución de JavaScript en el navegador.
- Intérprete Python mediante Pyodide, cargado bajo demanda desde CDN.
- Tutor local orientativo y opción de conectar un backend IA HTTPS.
- Herramientas de funciones aritméticas sencillas, variación porcentual y estadística descriptiva.
- Proyectos y recursos guardados localmente.
- Exportación e importación de copias JSON.
- Preferencia de modo ligero.
- Manifiesto PWA y caché de archivos principales.

## Instalar como PWA
1. Descomprime el ZIP.
2. Publica la carpeta completa en un hosting estático con HTTPS, o utiliza un servidor local.
3. Abre la dirección en Chrome/Edge.
4. Selecciona «Instalar aplicación» o «Añadir a pantalla de inicio» si el navegador ofrece esa opción.

No abras `index.html` como archivo local esperando que funcionen la instalación PWA y el service worker: requieren HTTPS o localhost.

## Conexión del tutor IA
En Configuración, introduce la URL HTTPS de un backend que acepte:
```json
{
  "message": "pregunta del usuario",
  "history": [
    {"role":"user","content":"..."},
    {"role":"assistant","content":"..."}
  ],
  "app": "CodigoLibre Academy"
}
```
Y devuelva, por ejemplo:
```json
{"reply":"Respuesta del tutor"}
```
También se aceptan `answer` o `choices[0].message.content`.

**No introduzcas una API key en el frontend.** El backend debe guardar la clave como secreto en el servidor, validar solicitudes, limitar uso y proteger datos. Esta aplicación no incluye un backend ni una cuenta de IA, por lo que el modo IA avanzado no queda activado hasta configurar ese servicio. Si falla, el tutor local ofrece una orientación básica.

## Python y uso sin conexión
Pyodide se descarga desde CDN cuando se ejecuta Python por primera vez. Por tanto:
- La primera carga requiere Internet.
- El intérprete no está empaquetado dentro de este ZIP.
- El caché PWA incluido guarda los archivos propios de la interfaz, no el paquete completo de Pyodide.
- Para Python offline real, se debe alojar localmente el conjunto completo de archivos Pyodide y añadirlos a la estrategia de caché.

## Limitaciones y seguridad
- La ejecución de JavaScript se realiza en el navegador y no es un entorno de aislamiento para código desconocido. Úsalo solo con código propio o de confianza.
- HTML abre una vista previa en una pestaña nueva; algunos navegadores pueden bloquear ventanas emergentes.
- La zona CSS es un editor de texto básico; no es todavía un IDE visual con vista previa integrada.
- Las herramientas matemáticas son auxiliares educativas, no un sistema de cálculo simbólico ni un paquete estadístico profesional.
- La PWA no sincroniza datos entre dispositivos. Los datos están en el almacenamiento local del navegador; exporta/importa una copia para trasladarlos.
- El funcionamiento offline se limita a la interfaz cacheada y a funciones que no dependan de servicios externos.
- No se ha realizado una prueba física en todos los modelos Android. Debe validarse en los dispositivos objetivo.

## Estructura
- `index.html`: interfaz y módulos.
- `styles.css`: estilos adaptables.
- `app.js`: lógica de la aplicación.
- `manifest.webmanifest`: configuración PWA.
- `sw.js`: service worker.
- `assets/icon.svg`: icono.

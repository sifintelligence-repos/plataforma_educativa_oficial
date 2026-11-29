# Plataforma educativa · Strategic Intelligence Firm

Campus de la Academia SIF: programas, materiales, aula, agenda, perfil y administración del CEO.

## Arrancar en Ubuntu

Hace falta [Node.js 22](https://nodejs.org) o más nuevo y Git.

```bash
git clone https://github.com/sifintelligence-repos/plataforma_educativa_oficial.git
cd plataforma_educativa_oficial
bash scripts/arrancar.sh
```

Abrí [http://localhost:8080](http://localhost:8080).

## Arrancar en Windows

1. Instalá [Node.js 22](https://nodejs.org) y [Git](https://git-scm.com/download/win).
2. Abrí PowerShell en la carpeta donde quieras el proyecto y ejecutá:

```powershell
git clone https://github.com/sifintelligence-repos/plataforma_educativa_oficial.git
cd plataforma_educativa_oficial
scripts\arrancar.bat
```

Abrí [http://localhost:8080](http://localhost:8080).

## Instalarla en la laptop

Con el campus abierto en Chrome o Edge:

- **Windows:** menú del navegador → Instalar app, o el ícono de instalar en la barra de direcciones.
- **Ubuntu:** menú de Chrome → Guardar y compartir → Instalar página como app.

Queda un acceso directo. El servidor (`npm run dev` o el `.bat`) tiene que estar prendido en esa computadora.

## Primera cuenta

Creá la cuenta con el Gmail `direccion.sif@gmail.com` y una clave de al menos 8 caracteres. Esa cuenta entra como CEO y ve Dirección. Desde ahí el equipo publica los programas.

Cualquier otro Gmail completa la ficha (teléfono, edad y programa). Dirección recibe el aviso. Hasta que el CEO autorice y cargue el código único, esa persona no entra a clase.

Los Gmail fijos de dirección se editan en `src/lib/academy.config.ts`.

## Aviso por Gmail

Cuando alguien pide entrar, el campus manda un mail a los Gmail de dirección y deja el mismo aviso en la pantalla Dirección.

Para que el mail salga de verdad, arrancá el servidor con una cuenta de Gmail y una contraseña de aplicación (no la clave normal):

```bash
GMAIL_USER="direccion.sif@gmail.com" GMAIL_APP_PASSWORD="la clave de 16 letras" npm run dev
```

La contraseña de aplicación se crea en la cuenta de Google: Seguridad → Verificación en dos pasos → Contraseñas de aplicaciones.

## Datos

Sin una base externa, la app usa una base embebida que vive mientras el servidor está abierto. Si apagás la laptop, las cuentas de esa sesión no quedan. Para guardarlas de verdad:

```bash
DATABASE_URL="postgres://usuario:clave@localhost:5432/sif" GMAIL_USER="direccion.sif@gmail.com" GMAIL_APP_PASSWORD="la clave" npm run dev
```

## Instalador de Ubuntu

En la carpeta del proyecto:

```bash
bash scripts/instalar-ubuntu.sh
```

Eso instala una ventana de escritorio (Electron) llamada **Campus SIF**. La primera vez baja Electron, así que necesita internet. El campus sigue usando Node en esa misma computadora.

## App Store y Play Store

La ventana de Ubuntu no se sube a esas tiendas. Cada tienda pide su propio paquete.

**Play Store**

1. Publicá el campus en un dominio con HTTPS.
2. Creá una cuenta de [Google Play Console](https://play.google.com/console) (pago único).
3. Envolvés el sitio con [Bubblewrap](https://github.com/GoogleChromeLabs/bubblewrap) (Trusted Web Activity) o con Capacitor Android.
4. Generás el Android App Bundle (`.aab`) firmado.
5. En Play Console: crear app, ficha, política de privacidad, clasificación de contenido, y subís el `.aab` a prueba interna.
6. Cuando la prueba cierra, pasás a producción.

**App Store**

1. Hace falta una Mac con Xcode. Desde Ubuntu no se puede firmar ni subir el paquete de Apple.
2. Cuenta de [Apple Developer](https://developer.apple.com/programs/) (pago anual).
3. El mismo campus se abre dentro de una app iOS con Capacitor.
4. En Xcode: firma con el equipo, archivo, y subida con Transporter o Xcode a App Store Connect.
5. Completá ficha, privacidad, capturas y edad. La revisión de Apple puede tardar uno o dos días.

El campus no se reescribe: las tiendas solo abren esta misma plataforma.

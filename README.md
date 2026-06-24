# Control de Visitas — Litografía Romero

Aplicación web para el control de accesos a fábrica, optimizada para iPad. Registra entradas y salidas de visitantes con firma digital y muestra información de seguridad obligatoria (riesgos, EPIs, plan de autoprotección).

---

## Estructura del proyecto

```
Control_Viitas/
├── Control de Accesos.dc.html   # Aplicación principal
├── Stepper.dc.html              # Componente de progreso (4 pasos)
├── support.js                   # Runtime DC (React embebido, no editar)
├── server.js                    # Servidor Node.js con API REST
├── package.json                 # Dependencias (Express)
├── visitors.json                # Base de datos en disco (se crea automáticamente)
└── README.md                    # Este archivo
```

---

## Requisitos previos

- [Node.js](https://nodejs.org/) instalado en el PC que actuará de servidor (versión 16 o superior)
- El iPad y el PC deben estar en la **misma red WiFi** de la fábrica

---

## Instalación

Solo la primera vez:

```bash
cd Control_Viitas
npm install
```

---

## Arrancar el servidor

```bash
node server.js
```

La terminal mostrará:

```
Control de visitas en marcha → http://localhost:3000
```

El servidor queda escuchando en el puerto 3000 de todas las interfaces de red, por lo que es accesible desde cualquier dispositivo de la red local.

---

## Acceso desde el iPad

1. Averigua la IP local del PC servidor (en Windows: `ipconfig`, busca "Dirección IPv4", p.ej. `192.168.1.50`)
2. En Safari del iPad, abre `http://192.168.1.50:3000`
3. Pulsa el botón compartir → **Añadir a pantalla de inicio** para crear un acceso directo que se abre en pantalla completa

---

## Flujo de entrada (visitante)

1. **Inicio** — pantalla con reloj y botones Entrada / Salida
2. **Datos** — nombre, empresa y tipo de visita (Visitante / Servicio técnico / Proveedor)
3. **Riesgos** — información sobre riesgos de la instalación y EPIs obligatorios
4. **Autoprotección** — plan de emergencia y punto de reunión
5. **Firma** — el visitante firma digitalmente para confirmar que ha leído la información
6. **Badge** — credencial con hora de entrada e ID único (vuelve al inicio automáticamente a los 14 segundos)

## Flujo de salida

1. Buscar al visitante por nombre entre los que están actualmente en planta
2. Confirmar la salida — muestra el tiempo total en instalaciones
3. Pantalla de confirmación (vuelve al inicio automáticamente a los 6 segundos)

---

## Panel de administrador

Acceso mediante el botón de engranaje (esquina superior derecha de la pantalla de inicio).

**PIN por defecto: `1234`**

Para cambiarlo, edita la línea 396 de `Control de Accesos.dc.html`:
```
"adminPin":{"editor":"text","default":"1234",...}
```

### Funciones disponibles

| Función | Descripción |
|---|---|
| En planta | Listado en tiempo real de personas actualmente en las instalaciones |
| Histórico | Todos los registros con filtro por fecha |
| Exportar Excel | Descarga un `.xlsx` con los registros (filtrado o completo) |

---

## API REST

El servidor expone tres endpoints:

| Método | Ruta | Descripción |
|---|---|---|
| `GET` | `/api/visitors` | Devuelve todos los registros |
| `POST` | `/api/visitors` | Registra una entrada nueva |
| `PATCH` | `/api/visitors/:id` | Registra la salida de un visitante |

Los datos se guardan en `visitors.json` en la misma carpeta del servidor.

---

## Copias de seguridad

Basta con copiar el archivo `visitors.json`. Se recomienda automatizar una copia diaria a una carpeta de red o nube.

---

## Dependencias externas (requieren internet)

El runtime carga estas librerías desde CDN al abrir la app:

| Librería | Uso |
|---|---|
| React 18 (unpkg) | Motor de la interfaz |
| SignaturePad 4 (cdnjs) | Captura de firma digital |
| SheetJS / XLSX (cdnjs) | Exportación a Excel |

Si la red de la fábrica no tiene acceso a internet, estas librerías deberían descargarse y servirse localmente desde el mismo servidor.

---

## Opciones de configuración

Se pueden cambiar directamente en el `<script data-props>` del HTML principal:

| Prop | Tipo | Por defecto | Descripción |
|---|---|---|---|
| `adminPin` | texto | `1234` | PIN de acceso al panel de administrador |
| `requireCompany` | boolean | `false` | Si es `true`, el campo Empresa es obligatorio |
| `autoReturnHome` | boolean | `true` | Vuelve automáticamente al inicio tras badge/salida |

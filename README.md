# AI Receptionist — Demo Showcase

Demo showcase con dos chatbots de atención al cliente impulsados por IA:

- **Demo 1: Clínica** — un asistente virtual de recepción que informa sobre servicios, precios, horarios y simula la reserva de citas.
- **Demo 2: Restaurante** — un asistente virtual que informa sobre el menú, horarios y simula la reserva de mesas.

Cada demo muestra, en pantalla dividida, un widget de chat (izquierda) y un panel con los datos mock que usa la IA para responder (derecha), para que quede visualmente claro qué información "conoce" el bot.

## Stack

- [Next.js](https://nextjs.org) (App Router) + TypeScript
- Tailwind CSS
- Una API route (`/api/chat`) que hace de proxy hacia [OpenRouter](https://openrouter.ai), usando el modelo `openai/gpt-4o-mini`
- Datos mock estáticos (sin base de datos, sin autenticación, sin persistencia entre sesiones)

No hay backend separado: todo corre como Next.js, que Vercel despliega de forma nativa (App Router + API Routes = Serverless Functions automáticamente).

## Despliegue (Vercel + GitHub)

Este repositorio ya está preparado para desplegarse en Vercel sin pasos de configuración manuales más allá de la API key:

1. En [vercel.com](https://vercel.com), importa este repositorio de GitHub como nuevo proyecto (Vercel detecta que es Next.js automáticamente, no hace falta tocar el "Build Command" ni el "Output Directory").
2. Añade la variable de entorno `OPENROUTER_API_KEY` (instrucciones exactas abajo) **antes o después** del primer deploy.
3. Cada `git push` a la rama conectada (normalmente `main`) vuelve a desplegar automáticamente.

### Cómo y dónde pegar la `OPENROUTER_API_KEY` en Vercel

1. Consigue tu API key en [openrouter.ai/keys](https://openrouter.ai/keys) (crea una cuenta si no tienes).
2. Entra en tu proyecto dentro del [dashboard de Vercel](https://vercel.com/dashboard).
3. Ve a la pestaña **Settings** del proyecto.
4. En el menú lateral, entra en **Environment Variables**.
5. Rellena el formulario:
   - **Key**: `OPENROUTER_API_KEY`
   - **Value**: tu clave de OpenRouter (empieza por `sk-or-...`)
   - **Environments**: marca `Production`, `Preview` y `Development` (las tres, para que funcione en cualquier deploy)
6. Pulsa **Save**.
7. Si el proyecto ya se había desplegado antes de añadir la variable, ve a la pestaña **Deployments**, abre el último deploy y pulsa **Redeploy** para que recoja la nueva variable (los deploys posteriores ya la incluyen automáticamente).

La clave nunca se expone al navegador: solo vive en el servidor de Vercel y se usa dentro de la API route `/api/chat`.

## Desarrollo local (opcional)

Si en algún momento se trabaja desde un entorno con terminal:

```bash
npm install
npm run dev
```

Para probar la llamada real a OpenRouter en local, crea un archivo `.env.local` (no se sube al repo) con:

```
OPENROUTER_API_KEY=sk-or-tu-clave-aqui
```

## Estructura del proyecto

```
src/
  app/
    api/chat/route.ts   # Proxy server-side hacia OpenRouter
    page.tsx            # Página principal: tabs + layout de las 2 demos
    layout.tsx
  components/
    ChatWidget.tsx       # Widget de chat estilo WhatsApp (reutilizado por ambas demos)
    ContextPanel.tsx     # Panel de tarjetas con los datos mock
    DemoTabs.tsx          # Selector de demo
  data/
    clinic.ts            # Datos mock + system prompt de la Demo 1
    restaurant.ts         # Datos mock + system prompt de la Demo 2
    demos.ts              # Registro de demos disponibles
    types.ts
```

## Alcance

Este proyecto es una demo de showcase, deliberadamente simple:

- Sin login ni autenticación.
- Sin base de datos: los datos (horarios, precios, menú) son estáticos y viven en el código.
- Sin persistencia de conversación: al refrescar la página, el chat se reinicia.
- Sin multi-idioma: la interfaz y las respuestas del bot están en español.

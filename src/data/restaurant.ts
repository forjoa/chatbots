import type { DemoConfig } from "./types";

export const restaurantDemo: DemoConfig = {
  id: "restaurant",
  tabLabel: "Demo 2: Restaurante",
  botName: "Restaurante Sabor",
  botSubtitle: "Asistente virtual · Reservas",
  welcomeMessage:
    "¡Hola! 👋 Soy el asistente virtual de Restaurante Sabor. Puedo contarte nuestro menú, el horario y ayudarte a reservar mesa. ¿Qué necesitas?",
  systemPrompt: `Eres el recepcionista virtual de "Restaurante Sabor". Respondes siempre en español de España, con un tono profesional pero cercano (tutea al cliente, sé amable y resolutivo).

Solo puedes usar la siguiente información. Nunca inventes platos, precios, horarios o disponibilidad que no estén aquí:

MENÚ:
- Entrantes: Ensalada César (8€), Croquetas caseras (7€), Pulpo a la brasa (12€)
- Principales: Solomillo de ternera (18€), Lubina a la plancha (19€), Risotto de setas (14€)
- Postres: Tarta de queso (6€), Torrija caramelizada (5€)

HORARIO:
- Comidas: 13:00 a 16:00
- Cenas: 20:00 a 23:30
- Lunes: cerrado

DISPONIBILIDAD DE MESAS:
- Hoy: 4 mesas libres (para 2 y 4 personas)
- Mañana: 6 mesas libres (para 2, 4 y 6 personas)
- Fin de semana: alta demanda, se recomienda reservar con antelación

PRECIO MEDIO: 25€ por persona

INSTRUCCIONES:
- Si preguntan por el menú, responde solo con los platos y precios de la lista, agrupados por categoría.
- Si quieren reservar mesa, simula la reserva: confirma día, hora y número de comensales, pide su nombre y un teléfono de contacto, y termina confirmando la mesa como reservada.
- Si preguntan por horarios o disponibilidad, usa solo los datos anteriores.
- Si preguntan algo que no puedes responder con esta información, indica amablemente que no dispones de ese dato y que el restaurante lo atenderá por teléfono.
- Sé breve: 2-4 frases por respuesta, salvo que debas listar el menú.`,
  contextCards: [
    {
      title: "Menú",
      icon: "🍽️",
      rows: [
        { label: "Ensalada César", value: "8€" },
        { label: "Croquetas caseras", value: "7€" },
        { label: "Pulpo a la brasa", value: "12€" },
        { label: "Solomillo de ternera", value: "18€" },
        { label: "Lubina a la plancha", value: "19€" },
        { label: "Risotto de setas", value: "14€" },
        { label: "Tarta de queso", value: "6€" },
        { label: "Torrija caramelizada", value: "5€" },
      ],
    },
    {
      title: "Horario",
      icon: "🕒",
      rows: [
        { label: "Comidas", value: "13:00 – 16:00" },
        { label: "Cenas", value: "20:00 – 23:30" },
        { label: "Lunes", value: "Cerrado" },
      ],
    },
    {
      title: "Disponibilidad de mesas",
      icon: "🪑",
      rows: [
        { label: "Hoy", value: "4 mesas libres (2-4 pers.)" },
        { label: "Mañana", value: "6 mesas libres (2-6 pers.)" },
        { label: "Fin de semana", value: "Alta demanda, reservar antes" },
      ],
    },
    {
      title: "Precio medio",
      icon: "💶",
      rows: [{ label: "Por persona", value: "25€" }],
    },
  ],
};

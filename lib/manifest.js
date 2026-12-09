/* Datos de la marca — Tortería Las Planchadas.
   Fuente: sitio actual (index.md + asistente.js). El contenido visible está escrito
   directamente en index.html; aquí solo viven los datos que usa main.js
   (horario para la insignia Abierto/Cerrado, WhatsApp, enlaces). */
(function () {
  "use strict";
  window.__BRAND__ = {
    name: "Tortería Las Planchadas",
    tagline: "Una buena torta no se calienta… ¡se plancha!",
    hashtag: "#UnaTortaSePlancha",
    whatsapp: "522211564065",
    phoneLabel: "221 156 4065",
    instagram: "https://www.instagram.com/lplanchadas/",
    rappi: "https://www.rappi.com.mx/restaurantes/1930452883-torteria-las-planchadas",
    maps: "https://www.google.com/maps/search/?api=1&query=Torter%C3%ADa+Las+Planchadas+Calle+4+Nte+807+San+Pedro+Cholula",
    address: "Calle 4 Nte 807, Barrio de San Miguel Tianguisnahuitl, 72760 San Pedro Cholula, Puebla",
    timeZone: "America/Mexico_City",
    // 0 = domingo … 6 = sábado. Minutos desde medianoche. null = cerrado.
    hours: [
      null,
      { open: 480, close: 1035 },
      { open: 480, close: 1035 },
      { open: 480, close: 1035 },
      { open: 480, close: 1035 },
      { open: 480, close: 1035 },
      { open: 480, close: 1035 }
    ],
    hoursLabel: "Lunes a sábado de 8:00 am a 5:15 pm. Domingo cerrado.",
    included: ["frijoles", "aguacate", "quesillo"]
  };
})();

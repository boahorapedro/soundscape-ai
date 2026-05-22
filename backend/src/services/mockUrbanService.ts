import { Coordinates, LocalEvent, TrafficData } from "../types";

/**
 * Serviço de dados urbanos simulados (Mock).
 *
 * Para o MVP, tráfego e eventos locais são gerados de forma
 * contextualizada (baseada na hora do dia e dia da semana),
 * tornando a narração sempre coerente com a realidade.
 *
 * Em uma versão futura, estes dados podem ser conectados a:
 * - Waze API (tráfego)
 * - Sympla / Eventbrite API (eventos)
 * - APIs municipais abertas
 */

/** Retorna dados de tráfego simulados contextualizados */
export function getMockTraffic(coords: Coordinates): TrafficData {
  const hour = new Date().getHours();
  const dayOfWeek = new Date().getDay(); // 0=Dom, 6=Sáb
  const isWeekend = dayOfWeek === 0 || dayOfWeek === 6;

  // Horários de pico em dias de semana
  const isPeakHour =
    !isWeekend && ((hour >= 7 && hour <= 9) || (hour >= 17 && hour <= 19));

  // Madrugada tem tráfego leve
  const isLateNight = hour >= 23 || hour <= 5;

  if (isLateNight) {
    return {
      intensity: "baixo",
      description: "as ruas estão tranquilas neste horário",
    };
  }

  if (isPeakHour) {
    return {
      intensity: "intenso",
      description: "o trânsito está intenso no horário de pico",
    };
  }

  if (isWeekend && hour >= 18 && hour <= 22) {
    return {
      intensity: "moderado",
      description: "movimento moderado típico de fim de semana à noite",
    };
  }

  return {
    intensity: "moderado",
    description: "fluxo de veículos moderado na região",
  };
}

/** Retorna eventos locais simulados contextualizados */
export function getMockEvents(coords: Coordinates): LocalEvent[] {
  const hour = new Date().getHours();
  const dayOfWeek = new Date().getDay();
  const isWeekend = dayOfWeek === 0 || dayOfWeek === 6;
  const events: LocalEvent[] = [];

  // Eventos de fim de semana
  if (isWeekend) {
    events.push({
      name: "Feira de Artesanato Local",
      time: hour < 18 ? "acontecendo agora" : "encerrada hoje",
      type: "cultural",
    });

    if (hour >= 18) {
      events.push({
        name: "Festival Gastronômico",
        time: "esta noite",
        type: "gastronômico",
      });
    }
  }

  // Eventos noturnos em dias de semana
  if (!isWeekend && hour >= 17) {
    const eveningEvents = [
      { name: "Show de Música ao Vivo", time: "esta noite", type: "musical" },
      { name: "Exposição de Arte Urbana", time: "hoje à noite", type: "cultural" },
      { name: "Corrida Noturna", time: "às 19h", type: "esportivo" },
    ];
    // Adiciona 1 evento aleatório
    events.push(
      eveningEvents[Math.floor(Math.random() * eveningEvents.length)]
    );
  }

  // Evento fixo durante o dia em dias de semana
  if (!isWeekend && hour >= 9 && hour <= 17) {
    events.push({
      name: "Feira Livre do Bairro",
      time: "acontecendo agora",
      type: "comercial",
    });
  }

  return events;
}

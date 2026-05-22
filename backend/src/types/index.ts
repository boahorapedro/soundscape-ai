// ============================================
// Tipos centrais do SoundScape AI
// ============================================

/** Coordenadas geográficas enviadas pelo app */
export interface Coordinates {
  latitude: number;
  longitude: number;
}

/** Dados climáticos obtidos do OpenWeatherMap */
export interface WeatherData {
  description: string;   // Ex: "céu limpo", "chuva leve"
  temperature: number;   // Em graus Celsius
  humidity: number;      // Em percentual
  windSpeed: number;     // Em km/h
  cityName: string;      // Nome da cidade/bairro
}

/** Um ponto de interesse retornado pelo Google Places */
export interface PlaceOfInterest {
  name: string;
  type: string;          // Ex: "parque", "restaurante", "monumento"
  distance: number;      // Em metros
}

/** Evento local simulado (mock para o MVP) */
export interface LocalEvent {
  name: string;
  time: string;          // Ex: "hoje à noite", "agora"
  type: string;          // Ex: "gastronômico", "cultural", "esportivo"
}

/** Dados de tráfego simulados (mock para o MVP) */
export interface TrafficData {
  intensity: "baixo" | "moderado" | "intenso";
  description: string;
}

/** Conjunto completo de dados urbanos coletados */
export interface UrbanContext {
  coordinates: Coordinates;
  weather: WeatherData;
  places: PlaceOfInterest[];
  events: LocalEvent[];
  traffic: TrafficData;
}

/** Resposta final do endpoint /soundscape */
export interface SoundscapeResponse {
  success: boolean;
  narration?: string;    // Texto gerado pela LLM (útil para debug)
  audioBase64?: string;  // Áudio MP3 em base64
  error?: string;
}

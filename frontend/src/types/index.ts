/** Status possíveis do app */
export type AppStatus =
  | "idle"        // Estado inicial — aguardando ação do usuário
  | "locating"    // Obtendo localização GPS
  | "loading"     // Gerando o SoundScape no backend
  | "ready"       // Áudio pronto para reprodução
  | "playing"     // Reproduzindo o áudio
  | "error";      // Ocorreu um erro

/** Resposta do endpoint /api/soundscape */
export interface SoundscapeResponse {
  success: boolean;
  narration?: string;    // Texto da narração
  audioBase64?: string;  // MP3 em base64
  error?: string;
}

/** Dados de localização do usuário */
export interface UserLocation {
  latitude: number;
  longitude: number;
}

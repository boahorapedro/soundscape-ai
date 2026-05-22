import { SoundscapeResponse } from "../types";

/**
 * URL base do backend.
 * - Desenvolvimento local (Expo Go no mesmo Wi-Fi): use o IP da sua máquina.
 *   Exemplo: "http://192.168.1.100:3000"
 * - Emulador Android: use "http://10.0.2.2:3000"
 * - Produção: substitua pela URL do seu servidor (Railway, Render, etc.)
 */
const API_BASE_URL =
  process.env.EXPO_PUBLIC_API_URL ?? "http://localhost:3000";

/**
 * Envia as coordenadas para o backend e recebe o SoundScape gerado.
 *
 * @param latitude - Latitude atual do usuário
 * @param longitude - Longitude atual do usuário
 * @returns Objeto com a narração em texto e o áudio em base64
 */
export async function fetchSoundscape(
  latitude: number,
  longitude: number
): Promise<SoundscapeResponse> {
  const controller = new AbortController();
  // Timeout de 30 segundos (a geração de áudio pode levar alguns segundos)
  const timeoutId = setTimeout(() => controller.abort(), 30_000);

  try {
    const response = await fetch(`${API_BASE_URL}/api/soundscape`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ latitude, longitude }),
      signal: controller.signal,
    });

    clearTimeout(timeoutId);

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.error ?? `Erro HTTP: ${response.status}`);
    }

    const data: SoundscapeResponse = await response.json();
    return data;
  } catch (err: any) {
    clearTimeout(timeoutId);
    if (err.name === "AbortError") {
      throw new Error("A requisição demorou muito. Tente novamente.");
    }
    throw err;
  }
}

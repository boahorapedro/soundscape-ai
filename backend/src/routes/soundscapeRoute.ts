import { Router, Request, Response } from "express";
import { fetchWeather } from "../services/weatherService";
import { fetchPlaces } from "../services/placesService";
import { getMockTraffic, getMockEvents } from "../services/mockUrbanService";
import { generateNarration, generateAudio } from "../services/aiService";
import { Coordinates, UrbanContext } from "../types";

const router = Router();

/**
 * POST /api/soundscape
 *
 * Endpoint principal do SoundScape AI.
 * Recebe coordenadas, agrega dados urbanos e retorna áudio em base64.
 *
 * Body: { latitude: number, longitude: number }
 * Response: { success: boolean, narration: string, audioBase64: string }
 */
router.post("/soundscape", async (req: Request, res: Response) => {
  const startTime = Date.now();

  // ─── 1. Validação das coordenadas ─────────────────────────────────────────
  const { latitude: rawLat, longitude: rawLon } = req.body;

    // Converte para número caso chegue como string
    const latitude = Number(rawLat);
    const longitude = Number(rawLon);
    
    if (
      isNaN(latitude) ||
      isNaN(longitude) ||
      latitude < -90 ||
      latitude > 90 ||
      longitude < -180 ||
      longitude > 180
    ) {
    return res.status(400).json({
      success: false,
      error:
        "Coordenadas inválidas. Envie latitude (-90 a 90) e longitude (-180 a 180).",
    });
  }

  const coords: Coordinates = { latitude, longitude };
  console.log(`\n[SoundScape] Nova requisição: lat=${latitude}, lon=${longitude}`);

  try {
    // ─── 2. Coleta de dados urbanos em paralelo ────────────────────────────
    // Executa chamadas de API simultaneamente para reduzir latência total
    console.log("[SoundScape] Coletando dados urbanos em paralelo...");

    const [weather, places] = await Promise.all([
      fetchWeather(coords),
      fetchPlaces(coords),
    ]);

    // Dados simulados (sem necessidade de API externa)
    const traffic = getMockTraffic(coords);
    const events = getMockEvents(coords);

    // ─── 3. Monta o contexto urbano completo ──────────────────────────────
    const context: UrbanContext = {
      coordinates: coords,
      weather,
      places,
      events,
      traffic,
    };

    console.log(`[SoundScape] Contexto montado:`, {
      cidade: weather.cityName,
      clima: weather.description,
      lugares: places.length,
      eventos: events.length,
      trafego: traffic.intensity,
    });

    // ─── 4. Geração da narração via LLM ───────────────────────────────────
    console.log("[SoundScape] Gerando narração com GPT-4o-mini...");
    const narration = await generateNarration(context);

    // ─── 5. Conversão texto → áudio via TTS ───────────────────────────────
    console.log("[SoundScape] Gerando áudio com TTS...");
    const audioBuffer = await generateAudio(narration);
    const audioBase64 = audioBuffer.toString("base64");

    const duration = ((Date.now() - startTime) / 1000).toFixed(2);
    console.log(`[SoundScape] ✅ Concluído em ${duration}s`);

    // ─── 6. Retorna a resposta ─────────────────────────────────────────────
    return res.status(200).json({
      success: true,
      narration,   // Texto da narração (útil para exibição e acessibilidade)
      audioBase64, // MP3 em base64 para reprodução no app
    });
  } catch (err: any) {
    console.error("[SoundScape] ❌ Erro:", err.message);
    return res.status(500).json({
      success: false,
      error: "Erro ao gerar o SoundScape. Tente novamente.",
    });
  }
});

/**
 * GET /api/health
 * Endpoint de verificação de saúde do servidor.
 */
router.get("/health", (_req: Request, res: Response) => {
  res.status(200).json({
    status: "ok",
    service: "SoundScape AI Backend",
    timestamp: new Date().toISOString(),
  });
});

export default router;

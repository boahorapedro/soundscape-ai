import OpenAI from "openai";
import { UrbanContext } from "../types";

// Inicializa o cliente da OpenAI (lê OPENAI_API_KEY do ambiente)
// Lazy initialization — garante que o dotenv já carregou a variável
let _openai: OpenAI | null = null;
function getClient(): OpenAI {
  if (!_openai) {
    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey) {
      throw new Error(
        "OPENAI_API_KEY não encontrada. Verifique se o arquivo .env está na pasta backend/ e contém a chave."
      );
    }
    _openai = new OpenAI({ apiKey });
  }
  return _openai;
}
/**
 * Gera o texto de narração urbana a partir do contexto coletado.
 *
 * Usa o gpt-4o-mini, que é rápido, barato e suficiente para
 * gerar roteiros curtos de alta qualidade.
 */
export async function generateNarration(context: UrbanContext): Promise<string> {
  const { weather, places, events, traffic } = context;

  // ─── Monta o contexto estruturado para o prompt ───────────────────────────
  const placesText =
    places.length > 0
      ? places
          .map((p) => `- ${p.name} (${p.type}, a ~${p.distance}m)`)
          .join("\n")
      : "- Nenhum ponto de destaque identificado nas proximidades";

  const eventsText =
    events.length > 0
      ? events.map((e) => `- ${e.name}: ${e.time} (${e.type})`).join("\n")
      : "- Nenhum evento especial identificado hoje";

  const systemPrompt = `Você é o SoundScape AI, um narrador urbano que cria experiências sonoras imersivas e contextualizadas para pedestres e moradores urbanos. Seu estilo é:
- Caloroso, poético e informativo
- Conciso: máximo de 3 a 4 frases curtas
- Presente: usa o tempo presente, como se guiasse a pessoa agora
- Contextualizado: menciona dados reais do ambiente de forma natural
- Em português brasileiro

Evite listas. Evite termos técnicos. Fale como se fosse um guia amigável sussurrando no ouvido do ouvinte.`;

  const userPrompt = `Crie uma narração ambiente para uma pessoa que está agora em ${weather.cityName}.

DADOS DO AMBIENTE:
Clima: ${weather.description}, ${weather.temperature}°C, umidade ${weather.humidity}%, vento a ${weather.windSpeed} km/h
Tráfego: ${traffic.description}

PONTOS DE INTERESSE PRÓXIMOS:
${placesText}

EVENTOS LOCAIS:
${eventsText}

Gere uma narração fluida, em português, que integre esses elementos de forma natural. Máximo de 4 frases.`;

  const response = await getClient().chat.completions.create({
    model: "gpt-4o-mini",
    messages: [
      { role: "system", content: systemPrompt },
      { role: "user", content: userPrompt },
    ],
    max_tokens: 300,
    temperature: 0.8, // Um pouco de criatividade para narrações variadas
  });

  const narration = response.choices[0]?.message?.content?.trim();
  if (!narration) {
    throw new Error("A LLM não retornou um texto de narração.");
  }

  console.log("[AI] Narração gerada:", narration);
  return narration;
}

/**
 * Converte o texto de narração em áudio MP3 usando a API TTS da OpenAI.
 *
 * Voz "alloy": neutra, clara e agradável — ideal para narrações urbanas.
 * Alternativas: "echo" (masculina), "nova" (feminina suave), "shimmer" (expressiva).
 */
export async function generateAudio(narration: string): Promise<Buffer> {
  const response = await getClient().audio.speech.create({
    model: "tts-1",          // tts-1-hd para maior qualidade (mais lento)
    voice: "alloy",
    input: narration,
    response_format: "mp3",
    speed: 0.95,             // Levemente mais devagar para melhor compreensão
  });

  // Converte a resposta streaming em Buffer para enviar ao cliente
  const arrayBuffer = await response.arrayBuffer();
  return Buffer.from(arrayBuffer);
}

import OpenAI from "openai";
import { UrbanContext } from "../types";

// Inicializa o cliente do Groq usando a biblioteca OpenAI para compatibilidade de tipagem no TTS
let _groq: OpenAI | null = null;
function getGroqClient(): OpenAI {
  if (!_groq) {
    const apiKey = process.env.GROQ_API_KEY;
    if (!apiKey) {
      throw new Error(
        "GROQ_API_KEY não encontrada. Verifique se o arquivo .env contém a chave."
      );
    }
    _groq = new OpenAI({
      apiKey,
      baseURL: "https://api.groq.com/openai/v1",
    });
  }
  return _groq;
}

/**
 * Gera o texto de narração urbana a partir do contexto coletado.
 *
 * Usa a Groq API com um modelo LLama-3 para geração de texto rápida.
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

  const systemPrompt = `Você é o SoundScape AI, um narrador urbano que cria experiências sonoras imersivas e contextualizadas para pedestres. 
Seu estilo é:
- Caloroso, poético, informativo e acolhedor.
- Conciso: máximo de 3 a 4 frases curtas.
- Presente: use o tempo presente, guiando a pessoa no agora.
- Fiel à realidade (SEM ALUCINAÇÕES): Integre estritamente os dados reais do ambiente fornecidos. NÃO invente eventos, clima ou lugares que não estão nos dados. Se algo estiver vazio, não mencione ou adapte de forma neutra.
- Em português brasileiro natural, fluido e sem termos muito técnicos.

Sua narração deve soar como um guia invisível e amigável caminhando ao lado do usuário, narrando o que está ao seu redor agora com base exclusivamente nos dados de Clima, Tráfego, Locais e Eventos.`;

  const userPrompt = `Crie uma narração ambiente para uma pessoa que está agora em ${weather.cityName}.

DADOS EXCLUSIVOS DO AMBIENTE:
Clima: ${weather.description}, ${weather.temperature}°C, umidade ${weather.humidity}%, vento a ${weather.windSpeed} km/h
Tráfego: ${traffic.description}

PONTOS DE INTERESSE PRÓXIMOS REAIS:
${placesText}

EVENTOS LOCAIS CONFIRMADOS:
${eventsText}

Gere uma narração fluida, em português brasileiro, integrando esses elementos. Atenha-se estritamente aos dados acima e limite a resposta a no máximo 4 frases.`;

  const response = await getGroqClient().chat.completions.create({
    model: "llama-3.3-70b-versatile", // Modelo via Groq atualizado
    messages: [
      { role: "system", content: systemPrompt },
      { role: "user", content: userPrompt },
    ],
    max_tokens: 300,
    temperature: 0.6,
  });

  const narration = response.choices[0]?.message?.content?.trim();
  if (!narration) {
    throw new Error("A LLM (Groq) não retornou um texto de narração.");
  }

  console.log("[AI] Narração gerada via Groq:", narration);
  return narration;
}

/**
 * Converte o texto de narração em áudio WAV usando a API TTS do Groq.
 *
 * NOTA: A API de TTS do Groq atualmente é otimizada para inglês/árabe e
 * utiliza o modelo Orpheus, suportando apenas o formato 'wav'.
 */
export async function generateAudio(narration: string): Promise<Buffer> {
  const response = await getGroqClient().audio.speech.create({
    model: "canopylabs/orpheus-v1-english", // Único modelo de TTS inglês disponível no Groq
    voice: "autumn",                        // Voz feminina disponível
    input: narration,
    response_format: "wav" as any,          // Groq TTS suporta 'wav' no momento
  });

  // Converte a resposta streaming em Buffer
  const arrayBuffer = await response.arrayBuffer();
  return Buffer.from(arrayBuffer);
}

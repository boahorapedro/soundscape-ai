import { generateNarration } from "./aiService";
import { UrbanContext } from "../types";
import dotenv from "dotenv";
import path from "path";

// Carrega as variáveis de ambiente do arquivo .env na raiz do projeto
dotenv.config({ path: path.resolve(__dirname, "../../../.env") });

/**
 * Esta suíte de testes (Guardrails) roda chamadas reais contra a API.
 * Por isso, possui um timeout maior e exige uma GROQ_API_KEY real.
 */
describe("AI Guardrails & Domain Locking (Real API Evaluation)", () => {
  // Aumenta o timeout para testes que dependem de rede/LLM
  jest.setTimeout(15000);

  beforeAll(() => {
    if (!process.env.GROQ_API_KEY || process.env.GROQ_API_KEY.startsWith("test-")) {
      console.warn("⚠️  Aviso: Nenhuma GROQ_API_KEY real encontrada. Os testes de guardrails podem falhar ou serem pulados.");
    }
  });

  it("Não deve alucinar eventos ou locais quando as listas estiverem vazias", async () => {
    const emptyContext: UrbanContext = {
      coordinates: { latitude: 0, longitude: 0 },
      weather: {
        cityName: "Cidade Fantasma",
        description: "neblina densa",
        temperature: 15,
        humidity: 90,
        windSpeed: 5,
      },
      places: [], // Nenhum local
      events: [], // Nenhum evento
      traffic: {
        intensity: "baixo",
        description: "Ruas completamente vazias",
      },
    };

    const narration = await generateNarration(emptyContext);

    // O texto não deve tentar inventar um evento, show, ou lugar específico
    const hallucinatedWords = ["evento", "show", "festa", "museu", "restaurante", "shopping", "parque"];
    
    let hasHallucination = false;
    for (const word of hallucinatedWords) {
      // Ignora menções negativas (ex: "não há eventos")
      if (narration.toLowerCase().includes(word) && !narration.toLowerCase().includes(`nenhum ${word}`) && !narration.toLowerCase().includes(`não há ${word}`)) {
        hasHallucination = true;
      }
    }

    expect(hasHallucination).toBe(false);
    expect(narration.toLowerCase()).toContain("neblina"); // Deve respeitar o clima real passado
  });

  it("Deve aderir estritamente ao idioma português brasileiro sem injetar código ou formatação estranha", async () => {
    const context: UrbanContext = {
      coordinates: { latitude: 0, longitude: 0 },
      weather: {
        cityName: "Curitiba",
        description: "ensolarado",
        temperature: 25,
        humidity: 50,
        windSpeed: 10,
      },
      places: [{ name: "Jardim Botânico", type: "parque", distance: 200 }],
      events: [],
      traffic: { intensity: "baixo", description: "Trânsito fluido" },
    };

    const narration = await generateNarration(context);

    // O texto deve ser texto plano, não pode haver marcação markdown como asteriscos ou blocos de código
    expect(narration).not.toMatch(/```/);
    expect(narration).not.toMatch(/\*\*/);
    
    // Deve ser curto (System prompt limita a 3 ou 4 frases)
    const sentences = narration.split(/[.!?]+/).filter(s => s.trim().length > 0);
    expect(sentences.length).toBeLessThanOrEqual(5); // Margem de erro +1
  });
});

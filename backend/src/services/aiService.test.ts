import { generateNarration, generateAudio } from "./aiService";
import OpenAI from "openai";
import { UrbanContext } from "../types";

// Setup global mock para simular o cliente da OpenAI (utilizado com as configs do Groq)
const mockCreateChat = jest.fn().mockResolvedValue({
  choices: [
    { message: { content: "Aqui está sua narração de São Paulo." } },
  ],
});

const mockCreateAudio = jest.fn().mockResolvedValue({
  arrayBuffer: jest.fn().mockResolvedValue(Buffer.from("fake-audio-data").buffer),
});

jest.mock("openai", () => {
  return jest.fn().mockImplementation(() => ({
    chat: {
      completions: {
        create: mockCreateChat,
      },
    },
    audio: {
      speech: {
        create: mockCreateAudio,
      },
    },
  }));
});

describe("aiService", () => {
  const originalEnv = process.env;

  beforeEach(() => {
    jest.clearAllMocks();
    process.env = { ...originalEnv };
    process.env.GROQ_API_KEY = "test-groq-key";
  });

  afterAll(() => {
    process.env = originalEnv;
  });

  const mockContext: UrbanContext = {
    coordinates: { latitude: -23.5505, longitude: -46.6333 },
    weather: {
      cityName: "São Paulo",
      description: "chuva leve",
      temperature: 20,
      humidity: 80,
      windSpeed: 15,
    },
    places: [
      { name: "Praça da Sé", type: "monumento", distance: 100 },
    ],
    events: [
      { name: "Feirinha", type: "cultural", time: "hoje à noite" },
    ],
    traffic: {
      intensity: "moderado",
      description: "Tráfego moderado na região",
    },
  };

  describe("generateNarration", () => {
    it("deve chamar a API do Groq e retornar a narração gerada", async () => {
      const result = await generateNarration(mockContext);

      expect(result).toBe("Aqui está sua narração de São Paulo.");
      expect(OpenAI).toHaveBeenCalledWith({
        apiKey: "test-groq-key",
        baseURL: "https://api.groq.com/openai/v1",
      });
      expect(mockCreateChat).toHaveBeenCalledWith(
        expect.objectContaining({
          model: "llama-3.3-70b-versatile",
          messages: expect.arrayContaining([
            expect.objectContaining({ role: "system" }),
            expect.objectContaining({ role: "user" }),
          ]),
        })
      );
    });

    it("deve jogar um erro se GROQ_API_KEY não estiver definida", async () => {
      delete process.env.GROQ_API_KEY;

      jest.resetModules();
      const { generateNarration } = require("./aiService");

      await expect(generateNarration(mockContext)).rejects.toThrow(
        "GROQ_API_KEY não encontrada"
      );
    });
  });

  describe("generateAudio", () => {
    it("deve chamar a API Groq TTS e retornar um buffer de áudio", async () => {
      jest.resetModules();
      process.env.GROQ_API_KEY = "test-groq-key";
      const { generateAudio } = require("./aiService");

      const narration = "Uma narração de teste.";
      const result = await generateAudio(narration);

      expect(result).toBeInstanceOf(Buffer);
      expect(mockCreateAudio).toHaveBeenCalledWith({
        model: "canopylabs/orpheus-v1-english",
        voice: "autumn",
        input: narration,
        response_format: "wav",
      });
    });

    it("deve jogar um erro se GROQ_API_KEY não estiver definida", async () => {
      delete process.env.GROQ_API_KEY;

      jest.resetModules();
      const { generateAudio } = require("./aiService");

      await expect(generateAudio("teste")).rejects.toThrow(
        "GROQ_API_KEY não encontrada"
      );
    });
  });
});

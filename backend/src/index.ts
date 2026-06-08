import express from "express";
import cors from "cors";
import path from "path";
import dotenv from "dotenv";
import soundscapeRouter from "./routes/soundscapeRoute";

// Carrega as variáveis de ambiente do arquivo .env (tanto do backend quanto da raiz)
dotenv.config();
dotenv.config({ path: path.resolve(__dirname, "../../.env") });

const app = express();
const PORT = process.env.PORT ?? 3000;

// ─── Middlewares ──────────────────────────────────────────────────────────────

// Habilita CORS para o app Expo (desenvolvimento local e produção)
app.use(
  cors({
    origin: "*", // Em produção, restrinja ao domínio/IP do seu app
    methods: ["GET", "POST"],
  })
);

// Interpreta JSON no corpo das requisições
app.use(express.json());

// Log básico de requisições
app.use((req, _res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.path}`);
  next();
});

// ─── Rotas ────────────────────────────────────────────────────────────────────
app.use("/api", soundscapeRouter);

// Rota raiz
app.get("/", (_req, res) => {
  res.json({
    name: "SoundScape AI",
    version: "1.0.0",
    docs: "POST /api/soundscape com { latitude, longitude }",
  });
});

// ─── Inicialização ────────────────────────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`\n🎙️  SoundScape AI Backend rodando em http://localhost:${PORT}`);
  console.log(`   Ambiente: ${process.env.NODE_ENV ?? "development"}`);
  console.log(`   Groq (Texto/TTS): ${process.env.GROQ_API_KEY ? "✅ configurada" : "❌ ausente"}`);
  console.log(`   OpenWeather: ${process.env.OPENWEATHER_API_KEY ? "✅ configurada" : "⚠️  usando mock"}`);
  console.log(`   Google Places: ${process.env.GOOGLE_PLACES_API_KEY ? "✅ configurada" : "⚠️  usando mock"}\n`);
});

export default app;

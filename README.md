# 🎙️ SoundScape AI

> **Narração urbana contextualizada — a voz da cidade ao seu redor**

Projeto desenvolvido para a disciplina **Tendências, Mídia e Interação**.  
O SoundScape AI consome dados de clima, pontos de interesse e eventos locais em tempo real, e usa IA para transformá-los em uma **narração sonora do ambiente urbano**.

---

## ✨ Como Funciona

```
App (lat/long)
    ↓
Backend Node.js
    ├── OpenWeatherMap API → dados de clima
    ├── Google Places API  → pontos de interesse
    └── Mock Service       → tráfego e eventos
    ↓
Groq Llama 3 (70b) → texto narrativo
    ↓
Groq TTS (voz Autumn via Orpheus) → áudio WAV
    ↓
App → reprodução com expo-av
```

---

## 📁 Estrutura do Repositório

```
soundscape-ai/
├── backend/                  # Servidor Node.js + TypeScript
│   ├── src/
│   │   ├── index.ts          # Entry point do servidor Express
│   │   ├── routes/
│   │   │   └── soundscapeRoute.ts   # POST /api/soundscape
│   │   ├── services/
│   │   │   ├── weatherService.ts    # OpenWeatherMap
│   │   │   ├── placesService.ts     # Google Places
│   │   │   ├── mockUrbanService.ts  # Tráfego e eventos (mock)
│   │   │   └── aiService.ts         # Groq LLM + TTS
│   │   ├── types/
│   │   │   └── index.ts      # Interfaces TypeScript
│   │   └── utils/
│   ├── .env.example          # Template de variáveis de ambiente
│   ├── package.json
│   └── tsconfig.json
│
├── frontend/                 # App React Native + Expo
│   ├── src/
│   │   ├── hooks/
│   │   │   └── useSoundscape.ts     # Lógica principal (localização, API, áudio)
│   │   ├── services/
│   │   │   └── api.ts               # Chamadas ao backend
│   │   └── types/
│   │       └── index.ts             # Tipos do frontend
│   ├── App.tsx               # Tela única (UI completa)
│   ├── app.json              # Configuração do Expo
│   └── package.json
│
└── README.md
```

---

## 🚀 Como Rodar

### Pré-requisitos
- Node.js 18+
- npm ou yarn
- Expo CLI (`npm install -g expo-cli`)
- Conta no [Groq Cloud](https://console.groq.com/) (obrigatório)
- Conta no [OpenWeatherMap](https://openweathermap.org/api) (opcional — tem mock)
- Conta no [Google Cloud](https://console.cloud.google.com/) com Places API (opcional — tem mock)

---

### 1. Backend

```bash
cd backend

# Instala as dependências
npm install

# Configura as variáveis de ambiente
cp .env.example .env
# Edite o .env e adicione suas chaves de API

# Roda em modo desenvolvimento (com hot-reload)
npm run dev
```

O servidor estará disponível em `http://localhost:3000`.

**Testando o endpoint:**
```bash
curl -X POST http://localhost:3000/api/soundscape \
  -H "Content-Type: application/json" \
  -d '{"latitude": -8.0476, "longitude": -34.8770}'
```

---

### 2. Frontend

```bash
cd frontend

# Instala as dependências
npm install

# Configure a URL do backend no arquivo .env (ou app.json)
# Se estiver no mesmo Wi-Fi com Expo Go, use o IP da sua máquina:
# EXPO_PUBLIC_API_URL=http://192.168.X.X:3000

# Inicia o servidor Expo
npm start
```

Escaneie o QR Code com o **Expo Go** (Android/iOS) ou use um emulador.

> ⚠️ **Atenção:** Se usar Expo Go no celular físico, o `localhost` não funciona!  
> Use o IP da máquina na rede local (ex: `http://192.168.1.100:3000`).

---

## 🔑 Variáveis de Ambiente (Backend)

| Variável | Obrigatória | Descrição |
|---|---|---|
| `GROQ_API_KEY` | ✅ Sim | Chave do Groq (Llama-3 + Groq TTS) |
| `OPENWEATHER_API_KEY` | ⚠️ Opcional | Clima real (usa mock se ausente) |
| `GOOGLE_PLACES_API_KEY` | ⚠️ Opcional | POIs reais (usa mock se ausente) |
| `PORT` | ❌ Não | Porta do servidor (padrão: 3000) |

---

## 🎯 Tecnologias

| Camada | Tecnologia |
|---|---|
| Mobile | React Native + Expo |
| Localização | expo-location |
| Reprodução de Áudio | expo-av |
| Backend | Node.js + Express + TypeScript |
| LLM | Groq Llama 3 (70b) |
| Text-to-Speech | Groq TTS (voz Autumn via Orpheus) |
| Clima | OpenWeatherMap API |
| Pontos de Interesse | Google Places API |

---

## 👥 Equipe
- 
- 
- 
- 
- 
- 
- 
- 

Projeto desenvolvido para a disciplina de **Tendências, Mídia e Interação**  


Universidade Federal de Pernambuco — 2026

---

## 📄 Licença

MIT — use, modifique e distribua livremente.

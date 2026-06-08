# Core AI - Documentação da Sprint (João Teles)

## 📌 Visão Geral
Este documento descreve as implementações realizadas na Epic **Orquestração de Inteligência Artificial**, especificamente nas integrações de LLM e TTS utilizando a API da Groq. As mudanças garantem que os dados consolidados do ambiente sejam transformados em uma narrativa imersiva, natural e em áudio.

## 🛠️ Mudanças Realizadas

### 1. Integração com Groq (`llama-3.3-70b-versatile`) no `aiService.ts`
A inteligência artificial foi implementada utilizando a infraestrutura da **Groq**.
- **Modelo Utilizado**: `llama-3.3-70b-versatile`
- **Por que**: Alta velocidade de inferência (ideal para contextos em tempo real como caminhadas).
- **Configuração**: Requer a chave `GROQ_API_KEY` no arquivo `.env`.

### 2. Refinamento do System Prompt (Sem Alucinações)
O prompt de sistema em `generateNarration` foi estruturado para evitar invenções do modelo:
- **Regra Rígida**: O modelo é instruído a usar estritamente os dados recebidos do `UrbanContext` (Clima, Locais, Eventos e Tráfego).
- **Estilo**: Conciso (3 a 4 frases curtas), poético, caloroso, e no tempo presente, atuando como um guia invisível.
- **Formato**: Ignora dados ausentes em vez de inventá-los, mantendo a coesão com a realidade do usuário.

### 3. Integração com Groq TTS (`orpheus-v1-english`)
A geração de voz (Text-to-Speech) utiliza o modelo beta de áudio da Groq:
- **Voz Selecionada**: `autumn` (voz feminina).
- **Formato de Saída**: `wav` (formato exigido pela API atual da Groq).
- **Retorno**: A função `generateAudio` retorna o `Buffer` do áudio, pronto para ser enviado na resposta HTTP do Express.

---

## 🔗 Conexão com as Demais Partes do Projeto

Esta seção detalha como o trabalho desenvolvido em `aiService.ts` deve ser consumido pelas outras etapas do pipeline de execução.

### Endpoint `POST /api/soundscape` (`soundscapeRoute.ts`)
A equipe responsável pela rota de entrega (Iasmin Gomes) deve conectar as peças da seguinte forma:

1. **Coleta de Dados**: A rota recebe `lat` e `long` e consome as APIs de base (`weatherService`, `placesService`, `mockUrbanService`).
2. **Construção do Contexto**: Esses dados devem formar o objeto `UrbanContext`.
3. **Geração de Texto**:
   ```typescript
   import { generateNarration, generateAudio } from '../services/aiService';
   // ...
   const narration = await generateNarration(context);
   ```
4. **Geração e Envio de Áudio**:
   ```typescript
   const audioBuffer = await generateAudio(narration);
   res.setHeader('Content-Type', 'audio/wav');
   res.send(audioBuffer);
   ```

### Infraestrutura e Setup (`.env`)
- É **obrigatório** garantir que o `.env` de todos contenha a variável `GROQ_API_KEY` da conta do projeto.
- O arquivo `.env.example` reflete essa chave.

### Testes de Integração (Postman / cURL)
Ao realizar os testes, o validador da task deve se atentar:
- O retorno do cURL ou Postman será um binário (`audio/wav`). Para testar facilmente, pode-se usar a opção `Send and Download` no Postman para escutar o `.wav` gerado.
- O tempo de resposta para o LLM será extremamente rápido devido à LPU da Groq.

### Frontend React Native (`useSoundscape.ts`)
O hook do frontend deve estar preparado para processar a requisição e interpretar a resposta como um `Blob` de áudio WAV (ou gravá-lo no file system temporário do dispositivo), para então reproduzi-lo usando uma biblioteca de áudio.
Como a rota rodará localmente durante a demontração com o Mock Location ativado, certifiquem-se de que as permissões de internet estão configuradas no emulador/device.
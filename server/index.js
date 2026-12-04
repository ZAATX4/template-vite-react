import express from 'express';
import cors from 'cors';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';

const __dirname = dirname(fileURLToPath(import.meta.url));
process.loadEnvFile(resolve(__dirname, '.env'));

const app = express();
const PORT = process.env.PORT || 3001;
const MODEL = process.env.DEEPSEEK_MODEL || 'deepseek-chat';
const SYSTEM_PROMPT = process.env.DEEPSEEK_SYSTEM_PROMPT || 'Você é um assistente útil e responde em português.';

// Falha cedo: se a chave não estiver configurada, o servidor nem sobe.
// Isso evita o erro confuso de "401" só na primeira requisição.
if (!process.env.DEEPSEEK_API_KEY) {
  console.error('❌ DEEPSEEK_API_KEY não definida em server/.env');
  console.error('   Copie server/.env.example para server/.env e preencha a chave.');
  process.exit(1);
}

app.use(cors()); // Permite que o frontend (porta 5173) acesse este backend
app.use(express.json()); // Permite ler JSON no corpo da requisição

app.post('/api/chat', async (req, res) => {
  const { messages } = req.body;

  if (!Array.isArray(messages) || messages.lenght === 0) {
    return res.status(400).json({ error: 'Histórico de mensagem vazio.' });
  }

  try {
    console.log(`[${new Date().toISOString()}] 2. Chamando DeepSeek...`);
  const response = await fetch('https://api.deepseek.com/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${process.env.DEEPSEEK_API_KEY}`
    },
    body: JSON.stringify({
      model: MODEL,
      messages: [
        { role: 'system', content: SYSTEM_PROMPT },
        ... messages
      ],
      stream: false
    })
  });
  console.log(`[${ new Date().toISOString()}] 3. DeepSeek respondeu status ${response.status}`);

  if (!response.ok) {
    const err = await response.text();
    return res.status(response.status).json({ error: `Erro da API: ${err}` });
  }

  const data = await response.json();
  console.log(`[${new Date().toISOString()}] 4. JSON parseando`);
  const reply = data.choices?.[0]?.message?.content;
  res.json({ reply });
  console.log(`[${new Date().toISOString()}] 5. Resposta enviada`);
} catch (error) {
  console.error(`[${new Date().toISOString()}] ERRO:`, error);
  res.status(500).json({ error: 'Falha ao contatar a API do DeepSeek.' });
}
});

app.listen(PORT, () => {
  console.log(`Backend rodando em http://localhost:${PORT}`);
  console.log(`   Modelo Deepseek: ${MODEL}`);
});
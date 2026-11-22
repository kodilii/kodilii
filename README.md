# Kodilii

Plataforma acadêmica de alfabetização em IA com o tutor Kodi, quatro lições básicas, uma missão de prompts, uma investigação de respostas e acesso sem login.

O percurso permite discussão coletiva em uma tela compartilhada. Na missão “Uma ideia cheia de detalhes”, basta contar uma ideia sobre um animal e acrescentar um detalhe na conversa com Kodi. Vale fantasia, palavras soltas e escrita aproximada, sem reescrever um pedido completo. Veja a [sequência pedagógica](docs/sequencia-pedagogica.md).

## Executar

Requisito: Node.js **24.14 ou superior** (validado no 24.14.1).
Na primeira execução: `npm --prefix frontend install`. O backend não exige instalação de pacotes.

Na raiz do repositório:

```powershell
npm run dev
```

Abra **http://127.0.0.1:5173**. O comando inicia frontend e backend juntos; Ctrl+C encerra ambos.
Encerre servidores antigos nas portas 5173 e 3001 antes de executar.
O aviso de SQLite experimental no Node 24 não é erro.

Para rodar separadamente, em dois terminais:

```powershell
npm --prefix backend run dev
npm --prefix frontend run dev
```

## Funcionalidades desta etapa

- Quatro lições, três perguntas cada, correção e dicas no servidor.
- Na unidade 2, após a missão com Kodi, a atividade “Confira antes de confiar” ensina a investigar afirmações e fontes em três perguntas, sem consumir Gemini.
- A investigação concede 40 XP uma única vez; a jornada completa totaliza 200 XP (120 + 40 + 40).
- Recompensas de 20, 30, 30 e 40 XP. Repetições não duplicam pontos.
- Desbloqueio sequencial e retomada na primeira questão ainda não acertada.
- Progresso salvo em `backend/data/kodilii.sqlite`, criado automaticamente.
- Sessão anônima por cookie HttpOnly, sem nome, e-mail ou senha.
- Importação única do progresso da versão anterior (localStorage).
- Falhas de conexão permitem tentar novamente, sem mostrar conclusão antes da confirmação do servidor.
- Reenvios da mesma mensagem já processada recuperam a resposta recente sem outra chamada ao Gemini, enquanto a conversa estiver em memória.
- Confirmações simples e repetições não contam como detalhe novo.
- Mini-história com a ideia e o detalhe na mesma chamada da descoberta; “Mude uma coisa” revisa a criação e permite comparar antes e depois, sem novos XP. Histórias ficam temporariamente na conversa, ainda sem galeria.

O cookie representa um navegador. Outro navegador, janela anônima ou remoção do cookie criam uma nova jornada. Use sempre o mesmo endereço: localhost e 127.0.0.1 têm cookies separados.

## Verificar

O [roteiro de apresentação](docs/apresentacao.md) descreve como demonstrar a trilha e o tutor. No chat, envie uma ideia e depois um detalhe novo. A conclusão acontece na conversa e concede 40 XP uma única vez, sem botão de avaliação. Reabrir a missão recupera o último resultado enquanto o histórico estiver disponível.

```powershell
npm test
npm run build
```

Para conferir o build: mantenha `npm run backend` em um terminal e execute `npm --prefix frontend run preview` em outro. Abra http://127.0.0.1:4173.
Os testes usam bancos isolados e não alteram o progresso da apresentação.

## Organização

- frontend/src: React e comunicação com a API.
- backend/src/app.js: HTTP e sessão anônima.
- backend/src/store.js: SQLite, correção e conclusão transacional.
- backend/src/lessonContent.js: conteúdo e gabaritos exclusivos do servidor.
- shared/catalog.js: títulos e recompensas públicos.
- backend/test: testes de integração.
- docs/backend.md: contrato da API, migração e backup.

A unidade 2 inclui uma missão de melhoria de prompts com feedback do Kodi via Gemini. Configure `GEMINI_API_KEY` no `.env` da raiz e reinicie `npm run dev`. Modelo padrão: `gemini-3.1-flash-lite`. Após concluir as quatro lições, a missão é liberada e concede 40 XP uma única vez. A integração é uma demonstração acadêmica para adultos, com exemplos fictícios. Veja limites e detalhes em [docs/backend.md](docs/backend.md). Para testar a chave com uma chamada real: `node scripts/check-gemini.js`.

Para publicar, será necessária hospedagem Node com disco persistente para SQLite, HTTPS e proxy /api no mesmo domínio. Hospedagem apenas estática não executa este backend.

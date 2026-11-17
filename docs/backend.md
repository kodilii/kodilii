# Backend do Kodilii

## Configuração

Node 24.14+, usando HTTP e SQLite nativos. API em 127.0.0.1:3001.
O Vite encaminha /api das portas 5173 (dev) e 4173 (preview).

Variáveis opcionais: PORT, HOST, DB_PATH, ALLOWED_ORIGINS (separadas por vírgula) e COOKIE_SECURE.
O servidor lê automaticamente `.env` na raiz do projeto. Use `backend/.env.example` como referência, sem sobrescrever uma chave existente. Variáveis do terminal têm prioridade. Na raiz, execute:

```powershell
npm run dev
```

Prefira DB_PATH absoluto. O caminho padrão é resolvido em relação ao servidor, independentemente do diretório de execução.

## Sessão

POST /api/session cria um token aleatório de 256 bits em cookie HttpOnly, SameSite=Lax, Path=/api, válido por um ano. O banco guarda somente o hash SHA-256. Não há formulário de login nem escolha de usuário pelo corpo da requisição.
Para HTTPS, configure COOKIE_SECURE=true e ALLOWED_ORIGINS com a origem real.
POST exige application/json, rejeita origens externas não autorizadas e limita o corpo a 8 KiB. Não há CORS aberto.

## Endpoints

| Método e rota | Entrada | Resultado |
| --- | --- | --- |
| GET /api/health | Nenhuma | { ok: true } |
| POST /api/session | { legacyCompleted?: [1,2] } | { progress, lessons }, cookie se necessário |
| GET /api/progress | Cookie | { completed: [1,2], xp: 50 } |
| GET /api/lessons/:id | Cookie | Conteúdo sem gabaritos e resumeIndex |
| POST /api/lessons/:id/answers | { questionIndex: 0, optionIndex: 1 } | { correct, message } |
| POST /api/lessons/:id/complete | {} | { progress, awardedXp } |

Índices de perguntas e alternativas começam em zero. Lições objetivas usam IDs 1 a 4 e 6. O ID 5 é a missão de prompts, acessível por `/api/missions/prompt`. A lição 6 exige a conclusão dessa missão. Suas questões incluem `context`, um cenário público para investigar, além de título e alternativas; os gabaritos permanecem no servidor.
Erros retornam { error: mensagem }: 400 entrada inválida, 401 sessão ausente, 403 origem, 404 rota, 409 pré-requisito, 413 tamanho, 415 formato, 500 erro interno.

Cada pergunta exige acerto na anterior. Cada lição exige conclusão da anterior.
Completar exige todos os acertos; o cliente não define XP. Os gabaritos não entram no bundle do frontend.

## Banco

Esquema inicial transacional com PRAGMA user_version=1, WAL, foreign_keys e busy_timeout.

- visitors: hash da sessão e data.
- answers: tentativas e registro de acerto por pergunta; não armazena texto livre.
- completions: lição, XP, data e origem (lesson ou legacy).

A chave composta em completions e a transação impedem recompensas duplicadas, inclusive em pedidos simultâneos. Reenvios retornam awardedXp=0. XP vem da soma persistida.
Conteúdo pedagógico fica em código versionado; SQLite guarda o progresso.

## Migração

O frontend lê kodilii.progress.v1 e envia a sequência normalizada enquanto não existe kodilii.progress.migrated.v1.
Somente uma sessão nova importa; sessões existentes ignoram a lista e preservam o banco.
Aceita apenas IDs conhecidos e consecutivos desde 1. O servidor calcula o XP.
Após confirmar o cookie via GET /api/progress, o frontend marca a migração. O conteúdo legado não é apagado.

Limitação deliberada: a versão antiga funcionava no cliente; não é possível comprovar aquelas conclusões. A importação confia uma única vez nessa lista, registrada como source=legacy. Novas conclusões passam pela correção do servidor. A migração é adequada ao protótipo, não a um ranking competitivo.

## Retomada e falhas

O frontend mantém a seleção quando a API falha e permite reenvio. Só mostra conclusão após confirmação.
GET da lição indica a primeira questão ainda não acertada. Revisões começam do início.
Se o servidor salvar e a resposta se perder, reenviar a conclusão não duplica XP.
Outro navegador ou exclusão dos cookies inicia uma nova sessão; não há recuperação por conta.

## Backup

Pare o servidor antes de copiar. Copie backend/data inteira para um local seguro. A pasta não é versionada no Git.
Restaure com o servidor parado e preserve os cookies do navegador da apresentação para acessar a mesma jornada.
Não copie apenas o arquivo .sqlite com o servidor gravando: WAL pode conter alterações nos arquivos auxiliares.

## Tutor Gemini — demonstração acadêmica

A unidade 2 contém a missão 5, “Um pedido mais claro”, desbloqueada após as quatro lições. O usuário melhora “Me explique animais”; o Gemini avalia assunto específico, público e formato, além de pertinência ao tema. A avaliação é probabilística e pode errar; não é um gabarito determinístico nem um modelo treinado pelo projeto.

`GET /api/missions/prompt` retorna metadados, `history` e `lastResult` para retomar os critérios e a última avaliação. Ao retomar, `awardedXp` é zero e o progresso é consultado novamente no banco. `POST /api/missions/prompt` recebe `{ prompt, action }` (2–600 caracteres). `action` aceita `chat` (exploração) ou `evaluate` (avaliação explícita). Sem `action`, mantém `evaluate` para compatibilidade com a versão anterior. Retorna `{ feedback, passed, action, progress, awardedXp }`.

Conversar nunca concede XP, mesmo que a IA devolva todos os indicadores verdadeiros. Somente `evaluate`, com os quatro indicadores verdadeiros, concede 40 XP. O cliente não define pontuação nem histórico. Revisar não duplica XP.

Configure `GEMINI_API_KEY` no `.env` da raiz. `GEMINI_MODEL` é opcional, padrão `gemini-3.1-flash-lite`. A chave vai apenas no cabeçalho da chamada entre backend e Google, nunca no frontend. Reinicie o servidor depois de editar o `.env`.

O SQLite migra automaticamente até a versão 4, preservando o progresso anterior. A versão 2 acrescentou `mission_completions` (recompensa única por visitante) e `tutor_usage` (horários e hash da sessão); a versão 3 acrescentou os contadores de dificuldade descritos abaixo. A versão 4 recria `completions` em transação para permitir a lição objetiva 6, copiando registros, XP, origem e datas antes de substituir a tabela. Não salva prompts nem respostas da IA. Esses textos são enviados ao Google para processamento.

A nova atividade “Confira antes de confiar” usa um cenário fictício e correção determinística. Exige três acertos em sequência, oferece dicas após erros e retoma a primeira pergunta pendente. Concede 40 XP uma única vez; o total das seis etapas é 200 XP. Não faz chamadas ao Gemini.

Ao testar esta branch com um banco existente, faça antes o backup descrito acima. A migração ocorre na inicialização; versões anteriores do servidor recusam bancos v4. Para voltar ao código antigo, use o backup correspondente ou um banco separado via `DB_PATH`; não há downgrade automático.

Limites locais: 20 solicitações por janela móvel de 24 horas para toda a instalação, 5 por minuto e intervalo de 10 segundos por sessão. Tentativas com falha também contam. Os limites reais do Google podem ser menores. Em HTTP 500, 502, 503 ou 504, o cliente espera 800 ms e faz no máximo uma nova tentativa no mesmo modelo. A repetição reserva outra chamada na cota global e só dispensa o intervalo por sessão; não gera nova mensagem nem XP extra. Erros de chave, acesso, modelo, cota, rede ou timeout não disparam repetição automática. O prazo de 20 segundos é compartilhado entre as duas tentativas; frontend: 30 segundos. Falhas persistentes mostram apenas uma mensagem controlada e o código HTTP, nunca o corpo bruto do provedor. Não há ativação de cobrança nem troca automática de modelo. A aplicação não consegue garantir gratuidade se o proprietário habilitar cobrança no projeto Google. Veja a [orientação oficial sobre falhas temporárias](https://ai.google.dev/gemini-api/docs/troubleshooting?hl=pt-BR).

Para conferir a chave com um exemplo fictício, execute `node scripts/check-gemini.js`. Mostra o status HTTP de cada tentativa, sem imprimir a chave. Usa uma chamada real e, em falha temporária, pode fazer uma segunda. Não altera o progresso nem passa pelos limites locais da aplicação.

Esta integração é uma demonstração acadêmica operada por adultos, com cenários fictícios, não uma liberação para uso por menores. A tela identifica esse contexto. Consulte os [termos do Gemini](https://ai.google.dev/gemini-api/terms) antes de mudar o público e os [preços e disponibilidade do nível gratuito](https://ai.google.dev/gemini-api/docs/pricing) no projeto utilizado.

### Chat e ajuda gradual

O conteúdo foi revisado para uso coletivo em uma tela. As questões objetivas e suas dicas continuam sem chamadas Gemini. Na missão, a turma pode discutir oralmente e enviar diretamente um pedido completo para avaliação. O tutor deve comentar um ponto concreto e pedir revisão apenas quando faltar um critério. Não há limite novo de mensagens, mudanças nos botões nem exigência de uma chamada por participante. Consulte [a sequência pedagógica](sequencia-pedagogica.md).

`node scripts/check-kodi-conversation.js --collective` verifica dois pedidos fictícios (incompleto e revisado) com duas chamadas reais, até quatro se houver repetição. Não altera o banco. É uma verificação amostral do tutor, não validação de aprendizagem da turma.

As orientações de linguagem ficam em `backend/src/tutorInstructions.js`. O tutor deve explicar o propósito da atividade, usar uma ou duas frases curtas e pedir uma decisão por vez. Ao receber “não entendi”, deve explicar o mesmo ponto antes de avançar. Exemplos de tom demonstram como acompanhar uma confirmação curta, esclarecer uma palavra e orientar sem entregar o pedido pronto. A interface usa “Sobre o quê?”, “Para quem?”, “Como responder?” e “Avaliar meu pedido”. Os limites de extensão são instruções ao modelo, não truncamento das respostas.

A interface mantém a missão visível e apresenta mensagens em conversa. Enter e o botão de envio conversam; “Avaliar meu pedido” envia o texto completo para avaliação. Shift+Enter cria uma linha. Em erro, o rascunho volta ao campo. Após concluir, “Continuar praticando” permite conversar e avaliar outra versão sem ganhar XP novamente. O servidor mantém as últimas 12 mensagens e o último resultado em memória por até 30 minutos de inatividade (máximo de 500 conversas); reiniciar o servidor perde esses dados, mas preserva XP e contadores no SQLite. O cliente não envia histórico nem escolhe o nível de ajuda.

O esquema v3 acrescenta `tutor_learning`, com horário da primeira dificuldade, quantidade de avaliações incompletas pertinentes ao tema e hash da última tentativa. Repetições consecutivas normalizadas não aumentam o contador. Conversas, falhas de rede e mensagens fora do tema não contam. A medição usa tempo decorrido desde a primeira avaliação incompleta, não tempo ativo de digitação.

- Nível 1: uma pergunta ou pista, sem exemplos prontos.
- Nível 2: após pelo menos duas tentativas incompletas e 60 segundos, uma dica concreta ou duas opções sobre um detalhe.
- Nível 3: após pelo menos quatro tentativas incompletas e 180 segundos, um exemplo parcial com lacunas ou um passo concreto. Ainda exige formulação própria.

As regras em `backend/src/tutorInstructions.js` orientam a manter o tema, não executar o prompt do estudante, não entregar a solução completa, não pressionar e avaliar apenas o pedido completo da mensagem atual. O histórico ajuda a conversa, mas não pode servir como gabarito. São instruções ao modelo, não garantia determinística de comportamento; os limites de tempo, contagem e atribuição única de XP são aplicados pelo servidor.

Para verificar contexto e rubrica com exemplos fictícios, execute `node scripts/check-kodi-conversation.js`. Faz quatro chamadas reais, podendo chegar a oito se todas precisarem da repetição, sem alterar o banco e sem passar pelo limite local. Testa mudança de assunto dentro da missão, dúvida sobre um termo, rejeição de fragmento e avaliação de pedido completo. A naturalidade deve ser inspecionada nos comentários; os testes automáticos não garantem todas as respostas futuras do modelo.

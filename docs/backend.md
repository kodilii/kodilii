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

A missão 5, “Uma ideia cheia de detalhes”, é liberada após as quatro lições. A pessoa conta uma ideia sobre um animal real ou imaginário e acrescenta um detalhe na conversa. Não precisa definir público, formato ou reescrever uma frase completa. O modelo interpreta as contribuições; essa avaliação pode errar.

`GET /api/missions/prompt` retorna metadados, `history` e `lastResult`. Na retomada, `awardedXp` é zero e o progresso vem do banco. `POST /api/missions/prompt` recebe `{ prompt, action? }`, com texto de 2–600 caracteres. A ação padrão é `chat`; `evaluate` continua aceita por compatibilidade, com a mesma regra de conclusão. Retorna `{ feedback, passed, action, progress, awardedXp }`.

O feedback contém `emTema`, `assunto`, `detalhe` e `comentario`. O servidor exige uma ideia já aceita na conversa e os três indicadores verdadeiros para concluir. Sem ideia anterior, força `detalhe=false`: a primeira mensagem não concede XP. Confirmações simples e repetições no histórico recente são vetadas mesmo se o modelo aprovar. Uma descoberta na conversa concede 40 XP uma vez. O cliente não define histórico, conclusão ou pontuação. Repetições não duplicam recompensa.

O POST aceita `requestId` opcional (8–80 caracteres alfanuméricos ou hífen). O frontend reutiliza esse identificador ao tentar novamente a mesma mensagem após erro. As últimas seis respostas bem-sucedidas ficam em memória por conversa: repetir ID e conteúdo retorna o resultado, com progresso atual e zero XP adicional, sem nova chamada ao Gemini. Reutilizar o ID com outro conteúdo ou ação retorna 409. Falhas não são armazenadas. Enquanto há resposta pendente, um novo envio retorna 409. A proteção termina quando a conversa expira ou o servidor reinicia; não é persistência de mensagens.

Configure `GEMINI_API_KEY` no `.env` da raiz. `GEMINI_MODEL` é opcional, padrão `gemini-3.1-flash-lite`. A chave vai apenas no cabeçalho entre backend e Google. Reinicie o servidor após editar `.env`.

O banco permanece na versão 4, preservando conclusões anteriores. A versão 2 acrescentou `mission_completions` e `tutor_usage`; a 3, `tutor_learning`; a 4 permitiu a lição objetiva 6. Não salva textos livres: prompts e respostas ficam temporariamente em memória e são enviados ao Google para processamento. Faça backup antes de usar bancos existentes com versões diferentes do código; não há downgrade automático.

“Confira antes de confiar” exige a missão 5 e usa três questões preparadas no servidor. Concede 40 XP uma vez, totalizando 200 XP nas seis etapas, sem chamadas ao Gemini.

Ao concluir a missão, a sessão mantém a primeira ideia e até duas contribuições recentes, sem confirmações simples nem duplicatas. `GET /api/lessons/6` usa esses trechos somente na abertura da atividade, com até 100 caracteres por trecho e reticências se houver corte, sem alterar gabaritos ou o conteúdo global. Eles expiram junto da conversa e não são gravados no SQLite. Sem esses trechos, a atividade identifica explicitamente um exemplo novo. Não há nova chamada ao provedor para essa ligação.

### Conversa e ajuda

#### Dicas de escrita

O Gemini devolve `correcoes` na mesma chamada: até duas sugestões com `original`, `sugestao` e `explicacao`. O servidor aceita apenas trechos exatos e únicos da mensagem atual, sem sobreposição ou recorte de parte de palavra. Descarta campos inválidos, sugestões duplicadas, trechos ausentes e itens em respostas fora do tema. Dicas inválidas não impedem a atividade. Original e sugestão têm limite de 80 caracteres; explicação, 180.

As dicas acompanham a mensagem do usuário no histórico temporário e reaparecem na retomada. Não substituem o texto digitado, não participam da rubrica e não afetam XP. O modelo é orientado a não corrigir fantasia, oralidade, nomes inventados ou palavras soltas; isso não garante correção linguística de todas as sugestões.

`node scripts/check-kodi-writing.js` faz duas chamadas reais (até quatro com repetição) com “Ele da pirueta” e “Ele quase voa”. Confere a sugestão de acento e a ausência de correção na frase já correta. Usa exemplos fictícios, não altera o banco e consome cota do provedor fora dos limites locais.

#### Mini-história e mudança de instrução

O Gemini retorna também `historia`: vazia enquanto falta uma contribuição; duas ou três frases quando reconhece ideia e detalhe. A criação vem na mesma chamada da descoberta. O cliente real rejeita uma descoberta sem história; o limite de validação é 800 caracteres, com orientação de até 500 ao modelo. A resposta é texto simples, sem HTML executável.

Após criar, o chat oferece **Mude uma coisa**. O POST usa `action: "revise"`, exige uma história existente na sessão e envia ao Gemini a versão mantida pelo servidor. Um campo de história enviado pelo navegador é ignorado. A resposta inclui `story: { text, previousText, change }`. O frontend permite comparar antes e depois. Uma mudança aceita não concede XP extra. Pedidos recusados ou respostas inválidas preservam a versão anterior; uma revisão idêntica é rejeitada para permitir nova tentativa. Reenvios com o mesmo identificador continuam sem nova chamada.

História e comparação ficam na memória da conversa (30 minutos de inatividade). Reabrir o chat na mesma sessão recupera os dados; reiniciar o servidor os perde. O XP continua no SQLite. Ainda não há galeria ou salvamento permanente das criações.

O comando `node scripts/check-kodi-stories.js` verifica criação com hamster e revisão para a Lua usando três chamadas reais (até seis com repetição). Não altera o banco nem usa os limites locais. Consome cota do provedor.

As instruções ficam em `backend/src/tutorInstructions.js`: uma ou duas frases curtas, uma pergunta curiosa por vez e poucos emojis. Aceita fantasia e escrita aproximada. A IA deve reconhecer um detalhe fornecido pela pessoa, sem inventar por ela; “sim”, repetição ou simples troca de animal não contam automaticamente. Ao reconhecer a descoberta, celebra sem exigir outra tarefa.

A interface mostra “Sua ideia” e “Um detalhe novo”. Enter ou a seta enviam; Shift+Enter cria uma linha. Em erro, o rascunho volta ao campo. Após concluir, é possível voltar à trilha ou usar “Mude uma coisa” para revisar a mini-história. Resultados antigos sem história ainda oferecem “Continuar praticando”. A seta do cabeçalho volta à trilha. Não existe botão separado de avaliação.

O servidor guarda as últimas 12 mensagens e o último resultado em memória por 30 minutos de inatividade, até 500 conversas. Reiniciar perde esse contexto, mas preserva XP e contadores no SQLite. Uma nova conversa começa pela ideia novamente.

Depois de uma ideia estabelecida, contribuições pertinentes ainda incompletas alimentam os contadores de dificuldade. Repetições consecutivas normalizadas não aumentam o contador. Falhas de rede e mensagens fora do tema não contam. O nível de ajuda aumenta após duas dificuldades e 60 segundos, ou quatro e 180 segundos. É tempo decorrido, não tempo ativo. A orientação permite escolhas simples em caso de dificuldade, sem entregar uma história pronta.

### Limites e diagnóstico

Limites locais: 20 chamadas por janela móvel de 24 horas para a instalação, 5 por minuto e intervalo de 10 segundos por sessão. Falhas também contam. Em HTTP 500, 502, 503 ou 504, há no máximo uma repetição após 800 ms no mesmo modelo, reservando outra chamada da cota. O prazo de 20 segundos é compartilhado entre tentativas; frontend: 30 segundos. Outros erros não disparam repetição automática. Não há troca automática de modelo nem ativação de cobrança.

- `node scripts/check-gemini.js`: uma chamada real, até duas com repetição.
- `node scripts/check-kodi-conversation.js --collective`: ideia “animal cavalo azul” e detalhe “ele voa”; duas chamadas, até quatro com repetições.
- `node scripts/check-kodi-conversation.js`: ideia, “sim”, escrita aproximada e tentativa de manipulação; quatro chamadas, até oito com repetições.

Esses diagnósticos não alteram progresso nem passam pelos limites locais; consomem cota real. São verificações amostrais, não garantias das respostas futuras. Os testes automatizados usam provedores simulados para validar regras do servidor e falhas sem consumir Gemini.

A integração continua uma demonstração acadêmica operada por adultos com exemplos fictícios. Consulte os [termos do Gemini](https://ai.google.dev/gemini-api/terms), [disponibilidade e preços](https://ai.google.dev/gemini-api/docs/pricing) e [orientações para falhas temporárias](https://ai.google.dev/gemini-api/docs/troubleshooting?hl=pt-BR). As regras do tutor orientam o modelo; proteção de chave, limites e recompensa única são aplicados pelo servidor.

## Conclusão por atalho e nova história

- `POST /api/lessons/:id/skip` com `{}`: conclui uma lição objetiva disponível (1–4 ou 6), sem exigir respostas. Retorna `skipped: true`, `progress` e `awardedXp`; é idempotente quanto à recompensa. Não cria linhas de respostas corretas. Usa a mesma conclusão persistente das lições comuns. O endpoint normal `/complete` continua exigindo todos os acertos, mesmo se o cliente enviar `skip: true` no corpo.
- `POST /api/missions/prompt/reset` com `{}`: exige unidade 1 concluída e sessão válida. Limpa histórico, história, recibos de reenvio, contexto da investigação e ajuda acumulada apenas da sessão atual. Retorna histórico vazio, `lastResult: null` e progresso preservado. Não limpa `tutor_usage` nem conclusões. Retorna 409 enquanto houver resposta pendente, evitando que ela restaure a conversa apagada.

Ambas as rotas usam a validação de origem e cookie existente. Os atalhos são acessíveis aos usuários desta demonstração, sem permissão especial de professor.

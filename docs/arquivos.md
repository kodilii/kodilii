# Guia dos arquivos do Kodilii

Este guia descreve os arquivos versionados nesta etapa. Frontend e backend são publicados em lotes separados; a interface precisa da API para iniciar uma jornada real.

## Raiz e catálogo compartilhado

| Arquivo | Responsabilidade |
| --- | --- |
| `.gitignore` | Exclui chaves `.env`, dependências instaladas, build e bancos SQLite locais. |
| `package.json` | Comandos conjuntos de desenvolvimento, testes e build; requisito de versão do Node. |
| `README.md` | Instruções de instalação, execução, funcionalidades e organização geral. |
| `shared/package.json` | Define o catálogo compartilhado como módulo JavaScript ESM. |
| `shared/catalog.js` | IDs, nomes e XP públicos das quatro lições básicas, da missão de prompts e da investigação de respostas; não contém gabaritos. |

## Frontend

| Arquivo | Responsabilidade |
| --- | --- |
| `frontend/package.json` | Dependências React, Vite e Lucide e comandos de desenvolvimento/build. |
| `frontend/package-lock.json` | Registra versões e integridade das dependências para instalações reproduzíveis. |
| `frontend/index.html` | Documento de entrada e elemento em que o React monta a interface. |
| `frontend/vite.config.js` | Plugin React, endereço e portas locais, proxy de `/api` para o backend. |
| `frontend/src/main.jsx` | Monta o React em StrictMode e carrega o CSS global. |
| `frontend/src/App.jsx` | Tela inicial, sidebar, trilha horizontal, unidade 2, navegação e estado do progresso recebido da API. |
| `frontend/src/styles.css` | Tema escuro roxo/amarelo, tipografia, responsividade e estilos de trilha, exercícios e chat. |
| `frontend/src/studio.css` | Tokens e composição do ateliê: diálogo e folha separados, ações da história, home reorganizada e adaptação para celular. |
| `frontend/src/Lesson.jsx` | Introdução, cenários de investigação, perguntas, seleção, feedback, novas tentativas e conclusão das lições objetivas. |
| `frontend/src/PromptMission.jsx` | Chat com Kodi: histórico recente, missão, critérios, envio, estados de espera/erro e conclusão. |
| `frontend/src/textAnnotations.js` | Compara palavras das duas versões e separa os trechos da mensagem com dica de escrita, preservando o texto. |
| `frontend/src/textAnnotations.test.js` | Verifica comparação, acentos, repetições, espaços, emojis e preservação da mensagem original. |
| `frontend/src/api.js` | Requisições com cookie, timeout, mensagens de erro e migração do progresso local para a sessão. |
| `frontend/src/progress.js` | Normalização do progresso antigo e cálculo de estado das lições; a API é a autoridade do progresso atual. |
| `frontend/src/api.test.js` | Verifica inicialização da sessão, confirmação do cookie, migração e falhas de comunicação. |
| `frontend/src/progress.test.js` | Verifica desbloqueio, XP, repetição de lições e leitura de dados locais inválidos. |

## Imagens

### Vídeo de apresentação da unidade 2

`frontend/assets/wqewqeewqeqw.mp4` é o vídeo fornecido pelo usuário (25,24 segundos, largura de 1920 px, aproximadamente 58 MB). `frontend/src/KodiVideo.jsx` apresenta uma capa com reprodução manual na folha do ateliê. O elemento de vídeo só é montado ao tocar em assistir e usa controles nativos, reprodução inline e `preload="none"`. A história pronta substitui o vídeo; o botão de rever permite alternar sem perder a história. Ao desmontar o player, a reprodução é pausada. Em erro, a atividade permanece disponível.

Verificado em Chrome com dados fictícios: nenhum download do MP4 antes do clique, decodificação do arquivo, substituição pela história e retorno à explicação. Capturas em desktop e celular, sem transbordamento horizontal. Build aprovado. O arquivo original foi preservado; ainda não há faixa de legendas sincronizadas. A orientação textual da atividade continua disponível na interface.

Todas ficam em `frontend/assets/`. Além de tablet e aceno, `frontend/src/kodiExpressions.js` centraliza quatro expressões inspecionadas visualmente e usadas conforme o contexto. As demais imagens são preservadas para evolução do projeto.

| Arquivo | Uso nesta etapa |
| --- | --- |
| `mascote-tablet.png` | Kodi na abertura, nas lições e no avatar do chat. |
| `mascote-acenando.png` | Kodi acompanhando a trilha. |
| `mascote-feliz.png` | Feedback de acerto, mensagens com história pronta e assinatura da criação. |
| `Kodi Compartilha uma Dica.png` | Introduções das lições básicas e dica após resposta incorreta. |
| `Mascote Amarelo Pensando com Interrogação.png` | Abertura e contexto da investigação; espera pela resposta da IA no chat. |
| `Mascote Amarelo em Pulo de Celebração.png` | Conclusão de uma lição, substituindo o troféu genérico. |
| `kodili-morro.png` | Material visual adicional, sem importação na interface atual. |
| `logo-branco.png` | Imagem de logo disponível; a marca atual também é composta em React/CSS. |
| `Imagem do ChatGPT 5 de nov. de 2026, 10_40_33-1.png` | Variante visual preservada com o nome original, sem uso no código atual. |
| `Imagem do ChatGPT 5 de nov. de 2026, 10_40_33-2.png` | Variante visual preservada com o nome original, sem uso no código atual. |
| `Imagem do ChatGPT 5 de nov. de 2026, 10_40_34-3.png` | Variante visual preservada com o nome original, sem uso no código atual. |
| `Imagem do ChatGPT 5 de nov. de 2026, 10_40_35-4.png` | Variante visual preservada com o nome original, sem uso no código atual. |

## Backend

| Arquivo | Responsabilidade |
| --- | --- |
| `backend/package.json` | Comandos de execução e testes do backend; utiliza HTTP e SQLite nativos do Node. |
| `backend/.env.example` | Exemplo sem segredo: chave vazia, modelo Gemini, porta, host, origem e cookie. O `.env` real fica na raiz. |
| `backend/src/server.js` | Carrega o `.env` da raiz, configura o tutor e o banco, abre a porta HTTP e trata encerramento. |
| `backend/src/app.js` | Rotas HTTP, sessão anônima, validação de pedidos, histórico em memória e ligação entre tutor e progresso. |
| `backend/src/missionLogic.js` | Veta confirmações e repetições como novos detalhes; preserva a ideia inicial e limita os trechos exibidos na investigação. |
| `backend/src/store.js` | Esquema e migrações SQLite até v4, correção objetiva, pré-requisitos, XP sem duplicação, limites de uso e níveis de ajuda. |
| `backend/src/lessonContent.js` | Conteúdo pedagógico, perguntas, alternativas, dicas e gabaritos exclusivos do servidor. |
| `backend/src/tutor.js` | Cliente Gemini, instruções pedagógicas, ajuda gradual, rubrica, validação de resposta estruturada e tratamento de falhas. |
| `backend/src/writingSuggestions.js` | Filtra dicas para aceitar somente trechos exatos e únicos da mensagem atual, sem afetar a conclusão. |
| `backend/test/writingSuggestions.test.js` | Verifica limites, campos inválidos, duplicatas e trechos inexistentes ou ambíguos. |
| `backend/src/tutorInstructions.js` | Tom amigável com emojis, fantasia e escrita aproximada; reconhecimento de ideia e detalhe novo, segurança e ajuda gradual. |
| `backend/test/api.test.js` | Testes HTTP de sessão, isolamento, correção, progressão, persistência, missão e limites. |
| `backend/test/missionLogic.test.js` | Testa conclusões indevidas do modelo, memória da ideia inicial e corte seguro de trechos com emojis. |
| `backend/test/tutor.test.js` | Testa cliente Gemini com respostas simuladas, erros, migrações, recompensa única e progressão de ajuda. |
| `backend/test/content.test.js` | Valida a estrutura das questões e dos gabaritos; separado dos testes do frontend. |

## Scripts e documentação

| Arquivo | Responsabilidade |
| --- | --- |
| `scripts/dev.js` | Inicia frontend e backend juntos e encerra os dois quando o processo é interrompido. |
| `scripts/check-gemini.js` | Diagnostica configuração com exemplo fictício e imprime apenas status HTTP e feedback, nunca a chave. Consome uma chamada real, no máximo duas em falha temporária. |
| `scripts/check-kodi-stories.js` | Verifica criação e revisão de mini-história com três chamadas reais (até seis com repetição), sem alterar o progresso. |
| `scripts/check-kodi-writing.js` | Verifica com Gemini uma sugestão de acento e uma frase sem erro; duas chamadas reais, até quatro com repetição. |
| `docs/backend.md` | Contrato da API, persistência, migrações, configuração Gemini, limites, ajuda gradual e backup. |
| `docs/leraquicodex.md` | Anotação original sobre as imagens, preservada como contexto do projeto. |
| `docs/arquivos.md` | Este inventário, com a responsabilidade de cada arquivo. |
| `docs/design.md` | Direção visual, referências consultadas, limites da avaliação de skills e verificação em desktop/celular. |
| `docs/apresentacao.md` | Preparação, roteiro de demonstração e tratamento de falhas durante a apresentação acadêmica. |
| `docs/sequencia-pedagogica.md` | Objetivos das seis etapas para uso coletivo, discussão oral, rubrica de observação, uso pontual de IA e limites da proposta. |
| `scripts/check-kodi-conversation.js` | Diagnóstico real de ideia, confirmação sem detalhe, escrita aproximada e tentativa de manipulação; quatro chamadas, até oito com repetições. `--collective` usa duas, até quatro com repetições. Não altera o banco. |

## O que não é publicado

O `.env` real contém a chave e permanece local. `backend/data/` contém o progresso local, também excluído. `frontend/node_modules/`, `backend/node_modules/` e `frontend/dist/` são dependências ou artefatos gerados e não fazem parte dos commits.

Os commits usam Conventional Commits com descrições em português: `feat` para funcionalidades, `chore` para configuração, `test` para validações e `docs` para documentação. Os escopos distinguem `frontend`, `backend`, `compartilhado`, `repositorio` e `desenvolvimento`.

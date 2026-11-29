# Roteiro de demonstração coletiva do Kodilii

## Preparar

1. Use Node 24.14 ou superior e instale as dependências com `npm --prefix frontend install`.
2. Configure a chave em `.env` na raiz; não abra esse arquivo durante a apresentação nem o inclua em capturas de tela.
3. Execute `npm test` e `npm run build`.
4. Inicie `npm run dev` e abra `http://127.0.0.1:5173`. Use sempre o mesmo navegador e endereço para manter a sessão.

O projeto é uma demonstração acadêmica operada por adultos com cenários fictícios. Não há login. O progresso pertence ao cookie daquele navegador e é salvo no SQLite.

Use uma tela compartilhada. A turma discute e uma pessoa digita ou seleciona. Não é preciso abrir uma sessão em cada máquina nem cadastrar participantes. Consulte os objetivos e as sugestões de fechamento na [sequência pedagógica](sequencia-pedagogica.md). O progresso é da sessão no navegador; ele não registra aprendizagem individual nem separa turmas automaticamente.

## Demonstrar em sequência

1. Mostre a abertura com Kodi e a trilha horizontal com desbloqueio sequencial.
2. Abra uma lição. Antes de selecionar, discutam o motivo da escolha. Se ocorrer um erro, usem a dica para reconsiderar. As questões objetivas e seus feedbacks são preparados no backend, sem consumir Gemini.
3. Após as quatro lições (120 XP), abra “Criar com o Kodi”. Se a apresentação for curta, conclua as lições antecipadamente no mesmo navegador.
4. Enviem uma ideia curta, como “animal cavalo azul”. Pode ser um animal real ou inventado.
5. Kodi acolhe a ideia e faz uma pergunta curiosa. Respondam com um detalhe, como “ele voa”. Não precisa escrever uma frase completa nem corrigir a escrita.
6. Ao reconhecer o novo detalhe na conversa, Kodi celebra e a missão conclui automaticamente. Não há botão separado de avaliação nem reescrita obrigatória. Se houver dúvida, continuem conversando; “sim” ou repetir a ideia não acrescentam um detalhe.
7. A conclusão concede 40 XP uma vez, totalizando 160. Kodi mostra uma mini-história usando a ideia e o detalhe. Toque em “Mude uma coisa”, envie algo como “na lua” e confira a versão alterada. Abra “O que mudou na história?” para comparar. A mudança não concede novos pontos; consome uma chamada ao Gemini, sujeita ao intervalo entre mensagens. A criação permanece apenas durante a sessão em memória.
8. Volte à trilha e abra “Investigar resposta”, liberada após concluir a missão com Kodi. A primeira pergunta retoma trechos da conversa e propõe um poder novo para o animal. Sem histórico disponível, anuncia um exemplo novo com um hamster. Descubram a diferença entre imaginar, conferir num livro e corrigir uma resposta errada da IA.
9. A investigação acrescenta 40 XP e encerra as seis etapas com 200 XP. Revisões não duplicam XP. Explique que essa segunda atividade da unidade 2 usa cenários preparados e não consome chamadas Gemini.

10. Fechem oralmente com outro tema: que pedido fariam para aprender as regras de um jogo? O que precisariam conferir na resposta? O XP mostra conclusão das etapas, não comprova que cada participante aprendeu.

## Explicar a implementação

- React e Vite apresentam as telas; Lucide fornece ícones.
- O backend Node protege a chave e envia ao Gemini a missão, o histórico curto e as regras pedagógicas.
- O Gemini gera comentários e avalia critérios; o servidor decide quando atribuir XP.
- A conversa aceita palavras soltas; o histórico permite reconhecer uma ideia e um novo detalhe, sem exigir um pedido completo.
- A ajuda mais concreta exige tentativas incompletas e tempo, controlados pelo servidor.
- O modelo não foi treinado pelo projeto: o comportamento é orientado por instruções e contexto.

## Se houver falha

- Não abre: confira o endereço e se `npm run dev` está ativo; encerre instâncias antigas antes de reiniciar.
- Gemini indisponível: confira a configuração e a cota do projeto no AI Studio. As lições objetivas continuam disponíveis; não há resposta falsa fingindo ser IA.
- Intervalo entre mensagens: aguarde 10 segundos. Há limites locais de 5 chamadas/minuto e 20 por janela móvel de 24 horas, além da cota do Google.
- Histórico sumiu: ele expira após 30 minutos sem uso ou reinício do servidor. XP permanece no SQLite; excluir cookies cria outra sessão.

Os diagnósticos `node scripts/check-gemini.js` (uma chamada, até duas com repetição) e `node scripts/check-kodi-conversation.js` (quatro chamadas, até oito com repetições) usam exemplos fictícios e não alteram o progresso. Consomem a cota real do provedor; não execute repetidamente durante a apresentação.

## Atalhos para apresentação

Nas lições objetivas, **Pular e concluir lição** conclui a lição atual sem responder às perguntas, concede seus XP uma única vez e libera o próximo passo. O botão aparece na introdução e nas perguntas, identificado como apresentação. A sequência de desbloqueio continua valendo. Esse atalho também está disponível na investigação final; não pula a conversa com IA. Não registra respostas fictícias como acertos. A conclusão usa o mesmo registro de progresso das lições comuns, portanto o banco não distingue permanentemente uma conclusão pelo atalho.

No ateliê, **Nova história** apaga a conversa atual, a história, as comparações, as dicas de escrita e o contexto usado na investigação. A interface volta à mensagem inicial e à capa do vídeo. Os XP, lições concluídas e limites de chamadas permanecem. O reset não chama o Gemini e não recupera a história apagada. Aguarde uma resposta pendente antes de recomeçar.

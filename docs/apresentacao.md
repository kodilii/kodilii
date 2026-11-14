# Roteiro de demonstração do Kodilii

## Preparar

1. Use Node 24.14 ou superior e instale as dependências com `npm --prefix frontend install`.
2. Configure a chave em `.env` na raiz; não abra esse arquivo durante a apresentação nem o inclua em capturas de tela.
3. Execute `npm test` e `npm run build`.
4. Inicie `npm run dev` e abra `http://127.0.0.1:5173`. Use sempre o mesmo navegador e endereço para manter a sessão.

O projeto é uma demonstração acadêmica operada por adultos com cenários fictícios. Não há login. O progresso pertence ao cookie daquele navegador e é salvo no SQLite.

## Demonstrar em sequência

1. Mostre a abertura com Kodi e a trilha horizontal com desbloqueio sequencial.
2. Abra uma lição. Mostre um erro e a dica; corrija e conclua. Explique que as questões objetivas usam gabaritos no backend, sem consumir Gemini.
3. Após as quatro lições (120 XP), abra “Criar com o Kodi”. Se a apresentação for curta, conclua as lições antecipadamente no mesmo navegador.
4. Converse: “Gosto do husky siberiano”. Depois mude: “Prefiro um gato. O que quer dizer público?”. Observe se o tutor acompanha a mudança e explica a dúvida sem escrever a solução.
5. Mostre que conversar não concede XP. O envio e a tecla Enter servem para explorar ideias; o botão “Avaliar meu prompt” é a tentativa explícita.
6. Escreva uma tentativa incompleta, como “Um gato”, e clique em avaliar. Ela deve receber orientação, sem concluir.
7. Formule seu próprio pedido com assunto, leitor e formato; avalie. A conclusão concede 40 XP, totalizando 160.
8. Volte à trilha e abra “Investigar resposta”, liberada após concluir a missão com Kodi. Investigue a afirmação suspeita, escolha como verificar a pesquisa citada e decida como tratar a informação ainda não confirmada.
9. A investigação acrescenta 40 XP e encerra as seis etapas com 200 XP. Revisões não duplicam XP. Explique que essa segunda atividade da unidade 2 usa cenários preparados e não consome chamadas Gemini.

## Explicar a implementação

- React e Vite apresentam as telas; Lucide fornece ícones.
- O backend Node protege a chave e envia ao Gemini a missão, o histórico curto e as regras pedagógicas.
- O Gemini gera comentários e avalia critérios; o servidor decide quando atribuir XP.
- A conversa pode explorar escolhas anteriores, mas a avaliação exige um pedido completo na mensagem atual.
- A ajuda mais concreta exige tentativas incompletas e tempo, controlados pelo servidor.
- O modelo não foi treinado pelo projeto: o comportamento é orientado por instruções e contexto.

## Se houver falha

- Não abre: confira o endereço e se `npm run dev` está ativo; encerre instâncias antigas antes de reiniciar.
- Gemini indisponível: confira a configuração e a cota do projeto no AI Studio. As lições objetivas continuam disponíveis; não há resposta falsa fingindo ser IA.
- Intervalo entre mensagens: aguarde 10 segundos. Há limites locais de 5 chamadas/minuto e 20 por janela móvel de 24 horas, além da cota do Google.
- Histórico sumiu: ele expira após 30 minutos sem uso ou reinício do servidor. XP permanece no SQLite; excluir cookies cria outra sessão.

Os diagnósticos `node scripts/check-gemini.js` (uma chamada, até duas com repetição) e `node scripts/check-kodi-conversation.js` (quatro chamadas, até oito com repetições) usam exemplos fictícios e não alteram o progresso. Consomem a cota real do provedor; não execute repetidamente durante a apresentação.

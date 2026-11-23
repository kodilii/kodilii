# Experimento de massinha e desenho à mão

## Contexto e comparação

O visual anterior foi preservado na branch `backup/design-atelie-antes-clay`. A alternativa está em `feat/design-clay-sketch`. Para comparar, encerre o servidor, use `git switch` com o nome desejado e rode `npm run dev`. Não houve push nem alteração na main nesta etapa.

O objetivo é tornar controles e navegação mais lúdicos, mantendo o tema roxo escuro, a tipografia Fredoka/Nunito e o Kodi estático. Abertura, menu, trilha, ateliê e exercícios compartilham o novo acabamento.

## Referência consultada

Foi lida a [skill Claymorphism](https://github.com/bergside/awesome-design-skills/blob/main/skills/claymorphism/SKILL.md), de bergside/awesome-design-skills, indicada pela [página OpenDesign](https://open-design.ai/plugins/claymorphism-ui-style/), em 23/11/2026. O arquivo consultado contém instruções de design, sem comandos executáveis. Esta revisão se limita ao Markdown consultado; não é auditoria do repositório inteiro. Nenhum plugin, launcher ou script externo foi instalado ou executado.

Aplicamos volumes arredondados, tokens consistentes e estados explícitos. A paleta azul/branca e as fontes propostas pela referência foram substituídas pela identidade Kodilii. O pedido do usuário de misturar sketch prevalece sobre a orientação de evitar mistura de estilos: os traços ficam nas decorações, não no texto ou nas alternativas. CSS e SVG foram escritos no projeto, sem copiar código da referência.

## Tokens e componentes

- `frontend/src/clay.css`: camada experimental carregada após `studio.css`, com cores lavanda, pêssego, menta e amarelo, raios de 14–38 px e sombras internas/externas para volume. Preserva as cores semânticas de acerto e aviso.
- `frontend/src/Doodles.jsx`: SVG decorativo próprio, sem foco, oculto da leitura assistiva.
- `frontend/src/App.jsx`: ícones Lucide existentes em bases coloridas, Kodi no menu e abertura, ícones de criar/investigar e símbolos específicos para as lições disponíveis.
- `frontend/src/main.jsx`: importa o acabamento experimental. Backend, dados, regras pedagógicas e chamadas de IA não mudaram.

Botões têm altura mínima de 52 px, hover discreto e deslocamento ao pressionar. Estados desabilitados perdem saturação e permanecem bloqueados pelo HTML. Foco usa contorno de 3 px. O movimento respeita `prefers-reduced-motion`. A leitura da história permanece em folha clara, sem textura atrás do texto; marcas de revisão continuam visíveis. Ícones decorativos não substituem os rótulos.

## Responsividade e verificação

Em até 760 px, o menu usa o controle móvel existente, as criações ficam empilhadas e a trilha mantém a rolagem horizontal. Sem animação automática ou novas dependências. Evitar acrescentar enfeites dentro das respostas, diminuir contraste para simular relevo ou usar cor como único indicador de estado.

- Build concluído e 46 testes aprovados.
- Capturas com dados fictícios em 1440 e 390 px: abertura, home, ateliê e investigação.
- Verificação automática de largura: nenhum transbordamento horizontal da página.
- Menu móvel abre/fecha; selecionar uma alternativa e conferir exibe feedback.
- A revisão usou Chrome headless em perfil temporário porque o navegador integrado estava indisponível. Sem chamadas Gemini ou alterações no banco real.

A revisão visual não substitui avaliação com usuários: o objetivo desta branch é comparar a preferência antes de adotar o estilo.

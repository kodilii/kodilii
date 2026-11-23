# Direção visual do Kodilii

Desde 23/11/2026, o estilo oficial aprovado é **claymorphism com detalhes sketch**, documentado em [design-clay.md](design-clay.md). As descrições abaixo registram a base do ateliê; o acabamento atual usa `clay.css`, carregado após `studio.css`. Novas telas devem seguir a direção aprovada.

## Ateliê e trilha

A identidade mantém Kodi, Fredoka/Nunito e roxo escuro com amarelo. A conversa e o resultado têm lugares distintos: diálogo à esquerda e folha de criação à direita em telas grandes. No celular, as áreas ficam em sequência. A folha lavanda clara dá contraste à leitura sem transformar toda a aplicação em tema claro.

O conteúdo gerado não fica mais aninhado em cartões dentro de balões. A última história aparece na folha; a comparação anterior fica recolhida abaixo dela. Mudar a história é a ação principal, e voltar à trilha é secundária. O aviso acadêmico permanece na conversa. Os dados, limites e chamadas ao Gemini não mudaram.

A home preserva a sidebar e a trilha horizontal sinuosa. O mascote recebe espaço na abertura, a unidade 1 ganha uma área delimitada e criar/conferir ficam lado a lado na unidade 2, empilhadas no celular. O progresso vem da API, sem métricas decorativas. A trilha aceita foco de teclado e possui indicação de deslize em telas pequenas.

`frontend/src/studio.css` concentra tokens e estilos dessa revisão, carregados após os estilos existentes. `PromptMission.jsx` organiza conversa, folha, comparação e ações. `App.jsx` organiza a home. Não foram adicionadas dependências ou animações do mascote.

## Última descoberta

A última descoberta, “Confira antes de confiar”, também segue o ateliê. A abertura apresenta Kodi; nas perguntas, a situação fica em uma folha lavanda e as alternativas ao lado. No celular, a situação vem antes das respostas. Os passos “Imaginar”, “Conferir” e “Corrigir” indicam a sequência, e a barra avança assim que uma resposta correta é confirmada. A conclusão usa a mesma folha e mantém a recompensa existente. Os estilos ficam restritos à investigação em `Lesson.jsx` e `studio.css`, sem novas chamadas ao Gemini.

A investigação foi conferida com dados fictícios em 1440 px e 390 px, sem transbordamento horizontal. O fluxo visual percorreu resposta incorreta, nova tentativa, três acertos e conclusão. Os 46 testes e o build passaram; a simulação não alterou o banco do usuário.

## Referências e avaliação de instalação

Foram consultados os repositórios indicados pelo usuário:

- [Impeccable](https://github.com/pbakaus/impeccable/tree/b49177d32788f2dc585c42831d845dacf1ebed2c), versão consultada `b49177d`: instruções de entrada descrevem launcher que executa ou baixa binário, além de hooks opcionais.
- [Hallmark](https://github.com/Nutlope/hallmark/tree/04977e15f3dfd6ee4b74c887dac3eb52665d6c92), versão consultada `04977e1`: instruções de entrada e referências de redesign, direção própria e gênero lúdico; o workflow completo depende de scripts de geração, inspeção e captura.

Esta foi uma revisão documental de escopo limitado, não auditoria do código executável nem garantia de segurança. Nenhuma das duas skills foi instalada, nenhum launcher/script externo executado e nenhum acesso a credenciais concedido. As referências ajudaram a avaliar hierarquia, identidade e excesso de cartões; o código visual foi escrito no projeto. A skill local `skill-installer` foi lida para orientar a avaliação de instalação.

## Verificação visual

A revisão de escrita acrescenta sublinhado pontilhado apenas no trecho com sugestão, com explicação recolhida em “Dica de escrita do Kodi”. A mensagem original permanece intacta. Na folha, marca-texto amarelo indica palavras novas ou alteradas; na versão anterior, texto riscado indica remoções. Legendas explicam as marcas sem depender só da cor. A comparação é calculada localmente e mostra diferenças textuais, não uma análise de erros. Esses estados também foram conferidos em 1440 px e 390 px com dados fictícios, sem transbordamento horizontal.

Capturas locais com Chrome headless e dados fictícios isolados: ateliê com história, estado vazio e home em desktop; ateliê e home em 390 px. Não houve transbordamento horizontal da página; a trilha mantém sua própria rolagem. O botão de mudança foi acionado e o campo de texto recebeu foco. O navegador integrado estava indisponível, por isso a captura usou perfil temporário separado. A simulação visual não fez chamadas ao Gemini nem alterou o banco do usuário.

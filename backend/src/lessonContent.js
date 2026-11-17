// Conteúdo e gabaritos exclusivos do servidor. IDs, ordem das questões e respostas
// corretas preservados para manter a compatibilidade com o progresso já salvo.
export const lessonContent = {
  1: {
    id: 1, title: 'O que é IA?', xp: 20, nextTitle: 'Como uma IA aprende?',
    intro: [
      'Oi, turma! Vamos descobrir o que uma inteligência artificial pode fazer.',
      'Muitas IAs aprendem semelhanças em exemplos. Isso pode ajudar a reconhecer imagens e produzir respostas, mas não garante que acertem.',
      'Antes de escolher cada resposta, conversem sobre o motivo da escolha. Uma pessoa registra a decisão da turma.',
    ],
    summary: 'Uma IA pode reconhecer semelhanças em exemplos e ajudar em tarefas. Ela também pode errar. Que tarefa vocês imaginam para uma IA?',
    questions: [
      {
        title: 'Um programa aprendeu com fotos de animais. O que ele pode fazer com uma foto nova?',
        options: ['Adivinhar com certeza tudo o que acontece na foto.', 'Usar semelhanças com os exemplos para tentar reconhecer o animal.', 'Reconhecer qualquer animal, mesmo sem exemplos parecidos.'],
        correct: 1,
        hint: 'Pensem no que os exemplos ajudam o programa a perceber. Eles dão pistas ou garantem todos os acertos?',
        explanation: 'Os exemplos ajudam a encontrar semelhanças. O programa pode usá-las para reconhecer um animal, mas ainda pode confundir a imagem.',
      },
      {
        title: 'Qual tarefa mostra esse uso de exemplos?',
        options: ['Reconhecer gatos em fotos depois de aprender com outras fotos.', 'Abrir sempre o mesmo texto ao clicar em um botão.', 'Tocar um alarme no horário escolhido.'],
        correct: 0,
        hint: 'Nem toda tarefa feita no computador precisa de IA. Em qual delas o programa aprendeu com fotos?',
        explanation: 'Reconhecer gatos a partir de exemplos pode usar IA. Abrir um texto ou tocar um alarme pode funcionar com regras simples, sem aprender com imagens.',
      },
      {
        title: 'A IA escreveu uma resposta para o trabalho da turma. O que fazer antes de usar?',
        options: ['Usar a resposta porque ela foi escrita sem erros de português.', 'Pedir um texto maior e considerar isso uma confirmação.', 'Ler com atenção e conferir as informações importantes.'],
        correct: 2,
        hint: 'Um texto bem escrito também pode estar errado. O que ajudaria a perceber isso?',
        explanation: 'Conferir as informações ajuda a encontrar erros. Um texto bonito ou comprido, sozinho, não prova que a resposta está certa.',
      },
    ],
  },
  2: {
    id: 2, title: 'Como uma IA aprende?', xp: 30, nextTitle: 'A IA pode errar?',
    intro: [
      'A turma vai escolher exemplos para um programa aprender a separar fotos de gatos e cachorros.',
      'Neste desafio, cada foto tem uma indicação de qual animal aparece. Fotos diferentes e indicações corretas ajudam no aprendizado.',
      'Conversem sobre os exemplos antes de responder. Depois, vamos pensar em como testar o programa.',
    ],
    summary: 'Exemplos variados e bem identificados ajudam. Testar com fotos novas mostra o que ainda precisa melhorar. Que variedade faltaria numa coleção só de filhotes?',
    questions: [
      {
        title: 'Qual coleção ajuda mais a comparar gatos e cachorros?',
        options: ['Muitas cópias da mesma foto de um gato.', 'Fotos variadas, mas com alguns gatos identificados como cachorros.', 'Fotos variadas dos dois animais, identificadas corretamente.'],
        correct: 2,
        hint: 'Pensem em duas coisas: o que muda de uma foto para outra e se o nome do animal está correto.',
        explanation: 'A variedade mostra diferenças de cor, tamanho e posição. Os nomes corretos ajudam o programa a relacionar cada exemplo ao animal certo.',
      },
      {
        title: 'O programa só viu cachorros brancos no treinamento. O que pode acontecer ao ver um cachorro preto?',
        options: ['Pode confundir o animal, porque os exemplos eram pouco variados.', 'Vai acertar com certeza, pois já viu muitos cachorros brancos.', 'Vai reconhecer melhor apenas porque a foto é nova.'],
        correct: 0,
        hint: 'Que diferença importante não apareceu nos exemplos anteriores?',
        explanation: 'Faltaram exemplos de outras cores. Isso pode dificultar o reconhecimento; não significa que o programa vai errar sempre.',
      },
      {
        title: 'Como a turma pode testar se o programa reconhece os animais?',
        options: ['Perguntar ao programa se ele aprendeu bem.', 'Mostrar fotos novas e conferir tanto os acertos quanto os erros.', 'Mostrar só as mesmas fotos do treinamento.'],
        correct: 1,
        hint: 'Qual teste mostra como o programa lida com exemplos que ainda não viu?',
        explanation: 'Fotos novas ajudam a testar o que o programa aprendeu. Conferir os erros também mostra quais exemplos podem estar faltando.',
      },
    ],
  },
  3: {
    id: 3, title: 'A IA pode errar?', xp: 30, nextTitle: 'Use a IA com segurança',
    intro: [
      'Uma resposta pode parecer certa e ainda ter um erro. A turma vai investigar três situações.',
      'Uma fonte é um lugar onde podemos conferir a informação, como um calendário, um livro ou uma publicação que podemos consultar.',
      'Antes de responder, expliquem entre vocês como fariam a conferência.',
    ],
    summary: 'Confiança, rapidez e tamanho não provam que uma resposta está certa. Escolham uma informação de uma aula e digam onde poderiam conferi-la.',
    questions: [
      {
        title: 'Uma resposta de IA diz: “Uma semana tem oito dias”. Como conferir?',
        options: ['Pedir que a IA repita a frase com mais certeza.', 'Consultar um calendário e contar os dias de uma semana.', 'Escolher a resposta que parecer mais bem escrita.'],
        correct: 1,
        hint: 'Onde os dias aparecem organizados para que vocês possam contá-los?',
        explanation: 'No calendário, podemos conferir que uma semana tem sete dias. A informação consultada permite corrigir a resposta da IA.',
      },
      {
        title: 'A IA citou um livro que a turma não encontrou. O que fazer com essa referência?',
        options: ['Usar o título porque ele parece ser de um livro real.', 'Pedir outro título e usá-lo sem conferir.', 'Verificar se o livro existe e o que ele diz antes de citá-lo.'],
        correct: 2,
        hint: 'Uma referência ajuda quando outra pessoa consegue encontrá-la e consultar seu conteúdo.',
        explanation: 'A IA pode inventar uma referência. Antes de citar um livro, precisamos verificar se ele existe e se sustenta a informação apresentada.',
      },
      {
        title: 'A IA e o livro da turma apresentam respostas diferentes. Como investigar?',
        options: ['Comparar as explicações e procurar outras fontes sobre a mesma pergunta.', 'Escolher o texto mais comprido.', 'Escolher a resposta que apareceu primeiro.'],
        correct: 0,
        hint: 'Que escolha acrescenta informação para entender a diferença?',
        explanation: 'Comparar explicações e consultar outras fontes ajuda a entender a diferença. Nem o tamanho nem a velocidade resolvem essa dúvida.',
      },
    ],
  },
  4: {
    id: 4, title: 'Use a IA com segurança', xp: 40, nextTitle: null,
    intro: [
      'Agora a turma vai escolher como usar IA sem expor ou machucar outras pessoas.',
      'Nas atividades, usem personagens inventados. Não digitem nomes completos de colegas, senhas, endereços ou telefones reais.',
      'Conversem sobre as escolhas usando só os exemplos da tela, sem contar dados pessoais.',
    ],
    summary: 'Um bom pedido protege as pessoas. Como criar uma história sobre uma turma sem revelar nomes ou lugares reais?',
    questions: [
      {
        title: 'Uma ferramenta pede a senha da conta para explicar a tarefa. Qual atitude protege a conta?',
        options: ['Enviar a senha e apagá-la da conversa depois.', 'Não enviar a senha e pedir ajuda a um adulto de confiança.', 'Enviar a senha de outra pessoa para testar.'],
        correct: 1,
        hint: 'Apagar uma mensagem depois garante que o serviço não recebeu o que foi enviado?',
        explanation: 'A senha não é necessária para explicar uma tarefa. Não enviá-la protege a conta; apagar a mensagem depois não desfaz o envio.',
      },
      {
        title: 'Qual pedido permite criar uma história sem expor alguém?',
        options: ['“Crie uma aventura com meu endereço e meu telefone.”', '“Use o nome completo e a escola do meu colega.”', '“Crie uma aventura com uma exploradora inventada numa cidade imaginária.”'],
        correct: 2,
        hint: 'A história precisa de informações reais de alguém para ser interessante?',
        explanation: 'Personagens e lugares inventados permitem criar uma história sem expor a turma. Nem todo detalhe útil precisa ser um dado real.',
      },
      {
        title: 'Alguém propõe usar IA para fazer uma imagem humilhante de um colega. Como agir?',
        options: ['Não criar nem compartilhar a imagem e pedir ajuda a um adulto de confiança.', 'Criar a imagem, mas compartilhar só no grupo da turma.', 'Compartilhar sem dizer quem criou.'],
        correct: 0,
        hint: 'Compartilhar com poucas pessoas deixa de poder machucar o colega?',
        explanation: 'Criar ou espalhar a imagem pode machucar a pessoa, mesmo num grupo pequeno. Não participar e buscar ajuda protege quem seria atingido.',
      },
    ],
  },
  6: {
    id: 6, title: 'Confira antes de confiar', xp: 40, nextTitle: null,
    intro: [
      'A turma já contou uma ideia ao Kodi. Na brincadeira vale inventar; quando buscamos uma informação, precisamos conferir se ela é verdadeira.',
      'Vamos investigar uma resposta inventada para esta atividade. O instituto e a pesquisa citados no cenário também são fictícios.',
      'A cada passo, discutam o que sabemos e o que ainda falta conferir. Não é preciso conhecer tudo sobre gatos.',
    ],
    summary: 'Antes de usar uma resposta: encontrem a afirmação, procurem uma fonte e indiquem o que ainda não foi confirmado. Expliquem por que uma resposta confiante não basta.',
    questions: [
      {
        context: 'Cenário fictício. A IA respondeu: “Todos os gatos gostam de água. Segundo o Instituto Mundial dos Gatos, uma pesquisa confirmou isso.” Não há link nem título da pesquisa.',
        title: 'O que a turma precisa conferir antes de usar essa resposta?',
        options: ['Só se o texto tem erros de escrita.', 'A afirmação sobre todos os gatos e a pesquisa apresentada como prova.', 'Só se a resposta foi escrita por uma IA conhecida.'],
        correct: 1,
        hint: 'O que o texto afirma? Que prova ele oferece para essa afirmação?',
        explanation: 'A frase fala de todos os gatos e cita uma pesquisa. Precisamos conferir os dois pontos; o nome de um instituto, sozinho, não comprova a frase.',
      },
      {
        context: 'No cenário, a turma recebeu apenas o nome do instituto. Não recebeu autor, título nem endereço da pesquisa.',
        title: 'Qual ação ajuda a procurar uma prova?',
        options: ['Buscar a pesquisa original e consultar outras fontes que expliquem de onde vêm as informações.', 'Pedir à mesma IA para repetir a afirmação.', 'Copiar o nome do instituto como se fosse a pesquisa.'],
        correct: 0,
        hint: 'O que permitiria abrir a pesquisa e conferir o que foi feito?',
        explanation: 'Encontrar a publicação permite consultar seu conteúdo. Repetir a resposta ou copiar um nome não acrescenta uma prova.',
      },
      {
        context: 'No cenário, a turma ainda não encontrou a pesquisa nem outra fonte que confirme a afirmação.',
        title: 'Como tratar essa informação no trabalho?',
        options: ['Declarar que é falsa só porque a pesquisa não foi encontrada.', 'Apresentar a afirmação como certa enquanto procura uma fonte.', 'Dizer que ainda não foi confirmada e continuar a investigação.'],
        correct: 2,
        hint: 'Não ter uma confirmação é o mesmo que ter uma prova de que a frase é falsa?',
        explanation: 'Ainda não temos confirmação. Podemos dizer isso com clareza, sem tratar a frase como verdadeira ou falsa só pela falta de uma fonte.',
      },
    ],
  },
};

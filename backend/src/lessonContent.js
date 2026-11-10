// Conteúdo e gabaritos usados exclusivamente pelo servidor.
export const lessonContent = {
  1: {
    id: 1, title: 'O que é IA?', xp: 20, nextTitle: 'Como uma IA aprende?',
    intro: [
      'Oi! Eu sou o Kodi. Vamos descobrir o que é inteligência artificial?',
      'Uma IA é uma tecnologia que pode aprender padrões a partir de exemplos para realizar tarefas, como reconhecer imagens ou responder perguntas.',
      'Ela não sabe tudo e pode errar. Por isso, pensar e conferir continuam sendo importantes!',
    ],
    summary: 'Uma IA aprende padrões, ajuda em tarefas e também pode errar.',
    questions: [
  {
    title: 'O que uma inteligência artificial pode fazer?',
    options: ['Sentir fome como uma pessoa.', 'Encontrar padrões em exemplos para realizar tarefas.', 'Saber tudo sem nunca errar.'],
    correct: 1,
    hint: 'Pense em uma ferramenta que usa exemplos para reconhecer coisas parecidas.',
    explanation: 'Isso! Uma IA pode encontrar padrões em dados, como imagens e textos, para ajudar em uma tarefa.',
  },
  {
    title: 'Qual destas tarefas pode usar IA?',
    options: ['Reconhecer gatos em fotos depois de aprender com exemplos.', 'Guardar lápis em um estojo.', 'Molhar uma planta com um regador.'],
    correct: 0,
    hint: 'Em qual opção um programa reconhece algo usando exemplos?',
    explanation: 'Boa descoberta! Um programa pode aprender padrões em fotos para reconhecer gatos. Mesmo assim, ele pode confundir algumas imagens.',
  },
  {
    title: 'Uma IA respondeu à sua pergunta. O que você faz?',
    options: ['Acredito em tudo, porque uma IA nunca erra.', 'Compartilho a resposta sem ler.', 'Leio com atenção e confiro as informações.'],
    correct: 2,
    hint: 'Uma IA pode errar. Qual atitude ajuda você a perceber um possível erro?',
    explanation: 'Exatamente! Conferir em uma fonte confiável ou pedir ajuda a um adulto é uma boa ideia. Seu raciocínio continua sendo importante.',
  },
],
  },
  2: {
    id: 2, title: 'Como uma IA aprende?', xp: 30, nextTitle: 'A IA pode errar?',
    intro: [
      'Vamos ajudar uma IA a reconhecer gatos e cachorros!',
      'Durante o treinamento, podemos mostrar fotos com o nome do animal. A IA procura padrões nesses exemplos, como formas e detalhes.',
      'Exemplos variados e identificados corretamente ajudam. Depois, precisamos testar com fotos que ela ainda não viu. Ela ainda pode errar!',
    ],
    summary: 'Bons exemplos, variedade e testes com novos dados ajudam a avaliar e melhorar uma IA.',
    questions: [
      {
        title: 'Qual coleção ajuda a ensinar a diferença entre gatos e cachorros?',
        options: ['A mesma foto de um gato repetida muitas vezes.', 'Fotos sem dizer qual animal aparece.', 'Fotos variadas de gatos e cachorros, com os nomes corretos.'],
        correct: 2,
        hint: 'Para comparar os dois animais, a IA precisa conhecer exemplos diferentes de cada um.',
        explanation: 'Isso! Fotos variadas e com os nomes corretos ajudam a IA a encontrar padrões dos dois animais.',
      },
      {
        title: 'A IA só treinou com fotos de cachorros brancos. O que pode acontecer ao ver um cachorro preto?',
        options: ['Ela pode confundir o animal, porque faltaram exemplos variados.', 'Ela vai acertar sempre, porque já viu cachorros.', 'Ela vai mudar a cor do cachorro.'],
        correct: 0,
        hint: 'Será que os exemplos mostraram todas as cores que um cachorro pode ter?',
        explanation: 'Exatamente! Exemplos pouco variados podem levar a erros. Mostrar cachorros de cores e tamanhos diferentes pode ajudar.',
      },
      {
        title: 'Como descobrir se a IA aprendeu a reconhecer os animais?',
        options: ['Perguntar se ela acha que aprendeu.', 'Testar com fotos novas e conferir os acertos e erros.', 'Mostrar só as fotos que ela já viu e parar de conferir.'],
        correct: 1,
        hint: 'Pense em um desafio novo: ele mostra melhor se a IA consegue usar o que aprendeu.',
        explanation: 'Boa! Testar com fotos que não estavam no treinamento ajuda a avaliar o aprendizado. Precisamos conferir tanto os acertos quanto os erros.',
      },
    ],
  },
  3: {
    id: 3, title: 'A IA pode errar?', xp: 30, nextTitle: 'Use a IA com segurança',
    intro: [
      'Hoje você vai ser um detetive de respostas!',
      'Uma IA pode escrever uma resposta que parece certa, mas contém erros. Ela pode até inventar informações ou fontes.',
      'Leia com atenção, compare com uma fonte confiável e peça ajuda a um adulto quando tiver dúvida. Uma resposta confiante não é prova de que está correta!',
    ],
    summary: 'Desconfie de respostas sem comprovação, confira as fontes e use seu próprio raciocínio.',
    questions: [
      {
        title: 'A IA disse: “Uma semana tem oito dias”. O que você faz?',
        options: ['Copio a resposta porque foi uma IA que escreveu.', 'Confiro em um calendário e percebo que são sete dias.', 'Peço para ela escrever com mais confiança.'],
        correct: 1,
        hint: 'Que objeto você pode consultar para contar os dias de uma semana?',
        explanation: 'Muito bem! Um calendário permite conferir: uma semana tem sete dias. Uma IA pode errar até informações simples.',
      },
      {
        title: 'A IA citou um livro que você não conseguiu encontrar. Qual é o próximo passo?',
        options: ['Uso a citação mesmo sem encontrar o livro.', 'Invento o nome de um autor para completar.', 'Peço ajuda para verificar se o livro existe antes de usar a citação.'],
        correct: 2,
        hint: 'Uma fonte precisa existir e poder ser consultada. Quem pode ajudar você a conferir?',
        explanation: 'Isso! A IA pode inventar uma referência. Um professor ou outro adulto de confiança pode ajudar a verificar a fonte.',
      },
      {
        title: 'A IA e seu livro da escola deram respostas diferentes. Como investigar?',
        options: ['Comparo as explicações e peço ajuda ao professor para conferir.', 'Escolho a resposta mais comprida.', 'Acredito na IA porque ela respondeu mais rápido.'],
        correct: 0,
        hint: 'O tamanho e a velocidade da resposta não mostram se ela está correta. O que ajuda a conferir?',
        explanation: 'Boa investigação! Comparar fontes e conversar com o professor ajuda a entender a diferença e verificar a informação.',
      },
    ],
  },
  4: {
    id: 4, title: 'Use a IA com segurança', xp: 40, nextTitle: null,
    intro: [
      'Vamos aprender a proteger você e as outras pessoas ao usar IA!',
      'Não envie senhas, endereço de casa, telefone ou informações pessoais suas e de outras pessoas. Para praticar, use personagens e dados inventados.',
      'Se uma ferramenta pedir algo estranho ou mostrar algo que incomoda você, pare e procure um adulto de confiança.',
    ],
    summary: 'Proteja os dados pessoais, respeite as outras pessoas e procure um adulto de confiança quando precisar.',
    questions: [
      {
        title: 'Uma ferramenta pede sua senha para ajudar na tarefa. O que você faz?',
        options: ['Envio a senha para receber a resposta.', 'Não envio e procuro um adulto de confiança.', 'Envio a senha de um amigo.'],
        correct: 1,
        hint: 'Sua senha protege sua conta. A ferramenta precisa mesmo desse segredo para explicar a tarefa?',
        explanation: 'Isso! Não compartilhe sua senha. Pare e peça ajuda a um adulto de confiança para avaliar o pedido.',
      },
      {
        title: 'Qual pedido protege melhor sua privacidade?',
        options: ['“Crie uma história com meu endereço real e meu telefone.”', '“Use o nome completo e a escola do meu colega.”', '“Crie uma história sobre uma exploradora inventada numa cidade imaginária.”'],
        correct: 2,
        hint: 'Você pode criar uma boa história sem revelar dados reais de ninguém.',
        explanation: 'Boa escolha! Personagens e lugares inventados permitem criar sem compartilhar informações pessoais suas ou dos colegas.',
      },
      {
        title: 'Um colega quer usar IA para fazer uma imagem humilhante de outra criança. Como agir?',
        options: ['Não participo nem compartilho e procuro um adulto de confiança.', 'Compartilho se parecer engraçado.', 'Faço a imagem sem contar para ninguém.'],
        correct: 0,
        hint: 'Pense em como a outra criança se sentiria e em quem pode ajudar a protegê-la.',
        explanation: 'Você escolheu cuidar do outro! Não criar nem espalhar a imagem e pedir ajuda são formas de agir com respeito.',
      },
    ],
  },
};

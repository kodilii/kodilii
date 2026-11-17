// Conteúdo e gabaritos exclusivos do servidor. IDs, ordem das questões e respostas
// corretas preservados para manter a compatibilidade com o progresso já salvo.
export const lessonContent = {
  1: {
    id: 1, title: 'O que é IA?', xp: 20, nextTitle: 'Como uma IA aprende?',
    intro: [
      'Oi! IA é o nome curto de inteligência artificial.',
      'Ela pode aprender com exemplos, como fotos de animais. Vamos descobrir? 🐾',
    ],
    summary: 'A IA pode aprender com exemplos e ajudar em tarefas. Mas também pode errar!',
    questions: [
      {
        title: 'A IA aprendeu com fotos de gatos. O que ela pode tentar fazer?',
        options: ['Saber tudo sobre qualquer animal.', 'Reconhecer um gato em outra foto.', 'Acertar sempre, sem confundir nada.'],
        correct: 1,
        hint: 'Pense no animal que apareceu nos exemplos.',
        explanation: 'As fotos dão pistas para reconhecer outros gatos. A IA ainda pode confundir uma imagem.',
      },
      {
        title: 'Qual tarefa usa o que a IA aprendeu com fotos?',
        options: ['Encontrar gatos em novas fotos.', 'Abrir um texto ao clicar num botão.', 'Tocar um alarme na hora marcada.'],
        correct: 0,
        hint: 'Qual tarefa precisa reconhecer o que aparece numa imagem?',
        explanation: 'Encontrar gatos pode usar esse aprendizado. Abrir um texto ou tocar um alarme não precisa de IA.',
      },
      {
        title: 'A IA respondeu uma pergunta. E agora?',
        options: ['Copiar porque o texto ficou bonito.', 'Pedir um texto maior e confiar nele.', 'Ler e conferir antes de usar.'],
        correct: 2,
        hint: 'Um texto bonito também pode ter uma informação errada.',
        explanation: 'Isso! Conferir ajuda a encontrar erros. Um texto maior não é uma prova de acerto.',
      },
    ],
  },
  2: {
    id: 2, title: 'Como uma IA aprende?', xp: 30, nextTitle: 'A IA pode errar?',
    intro: [
      'Vamos escolher fotos para uma IA aprender sobre gatos e cachorros!',
      'Cada foto vem com o nome do animal. Quais exemplos ajudam mais?',
    ],
    summary: 'Fotos diferentes e nomes certos ajudam a IA. Depois, testamos com fotos novas e conferimos os erros.',
    questions: [
      {
        title: 'Quais fotos você escolheria?',
        options: ['A mesma foto de gato muitas vezes.', 'Fotos de gatos com o nome “cachorro”.', 'Fotos diferentes dos dois, com os nomes certos.'],
        correct: 2,
        hint: 'Os animais são todos iguais? E se o nome da foto estiver errado?',
        explanation: 'Boa escolha! Animais de cores e tamanhos diferentes ajudam. O nome de cada animal também precisa estar certo.',
      },
      {
        title: 'A IA só aprendeu com cachorros brancos. E se aparecer um preto?',
        options: ['Ela pode confundir, pois faltaram exemplos diferentes.', 'Ela vai acertar com certeza.', 'Ela vai acertar só porque a foto é nova.'],
        correct: 0,
        hint: 'Que cor ainda não apareceu nas fotos usadas para aprender?',
        explanation: 'Faltaram cachorros de outras cores. A IA pode confundir, mas isso não quer dizer que sempre vai errar.',
      },
      {
        title: 'Como testar o que a IA aprendeu?',
        options: ['Perguntar se ela aprendeu tudo.', 'Mostrar fotos novas e conferir as respostas.', 'Mostrar só as fotos que ela já viu.'],
        correct: 1,
        hint: 'Ela precisa tentar reconhecer animais em fotos que ainda não viu.',
        explanation: 'Fotos novas ajudam a testar. Os acertos e os erros mostram o que a IA consegue reconhecer.',
      },
    ],
  },
  3: {
    id: 3, title: 'A IA pode errar?', xp: 30, nextTitle: 'Use a IA com segurança',
    intro: [
      'A IA pode responder com certeza e mesmo assim errar.',
      'Vamos procurar pistas para conferir? Um livro ou calendário pode ajudar!',
    ],
    summary: 'Uma resposta rápida ou bonita pode estar errada. Procure onde conferir antes de acreditar!',
    questions: [
      {
        title: 'A IA disse: “Uma semana tem oito dias”. Como conferir?',
        options: ['Pedir que a IA diga de novo.', 'Contar os dias de uma semana no calendário.', 'Confiar porque a frase está bem escrita.'],
        correct: 1,
        hint: 'Onde você consegue ver os dias da semana juntos?',
        explanation: 'Uma semana tem sete dias. O calendário ajuda a conferir e corrigir a resposta!',
      },
      {
        title: 'A IA falou de um livro que ninguém encontrou. O que fazer?',
        options: ['Acreditar porque o nome parece real.', 'Pedir outro nome e copiar sem conferir.', 'Buscar o livro com ajuda e conferir o que ele diz.'],
        correct: 2,
        hint: 'Um nome sozinho não mostra se o livro existe.',
        explanation: 'A IA pode inventar o nome de um livro. Precisamos encontrá-lo e conferir antes de usar essa informação.',
      },
      {
        title: 'A IA diz uma coisa e o livro diz outra. E agora?',
        options: ['Comparar e buscar outra explicação com ajuda.', 'Escolher o texto maior.', 'Escolher quem respondeu primeiro.'],
        correct: 0,
        hint: 'O que ajuda a entender por que as respostas são diferentes?',
        explanation: 'Comparar e buscar mais informações ajuda a entender. Responder primeiro não significa acertar!',
      },
    ],
  },
  4: {
    id: 4, title: 'Use a IA com segurança', xp: 40, nextTitle: null,
    intro: [
      'Vamos criar e aprender sem machucar ninguém!',
      'Use personagens inventados. Senhas, endereços e telefones reais ficam fora da conversa.',
    ],
    summary: 'Cuide de você e dos outros: guarde seus dados e use personagens inventados para brincar.',
    questions: [
      {
        title: 'O chat pediu sua senha para ajudar na tarefa. O que fazer?',
        options: ['Mandar e apagar depois.', 'Não mandar e pedir ajuda a um adulto de confiança.', 'Mandar a senha de um colega.'],
        correct: 1,
        hint: 'Sua senha abre sua conta. Ela precisa ficar protegida.',
        explanation: 'Isso! Não mande a senha no chat. Apagar depois não desfaz o envio.',
      },
      {
        title: 'Qual ideia protege os dados das pessoas?',
        options: ['Uma história com meu endereço e telefone.', 'Uma história com o nome completo e a escola do colega.', 'Uma aventura com uma exploradora e uma cidade inventadas.'],
        correct: 2,
        hint: 'Dá para criar uma aventura sem contar onde alguém mora ou estuda?',
        explanation: 'Sim! Personagens e lugares inventados deixam a aventura divertida sem revelar dados de ninguém.',
      },
      {
        title: 'Alguém quer usar IA para fazer uma imagem que humilha um colega. E agora?',
        options: ['Não criar nem espalhar. Pedir ajuda a um adulto de confiança.', 'Mandar a imagem só no grupo da turma.', 'Espalhar sem contar quem fez.'],
        correct: 0,
        hint: 'Mesmo num grupo pequeno, a imagem pode deixar alguém muito triste.',
        explanation: 'Boa escolha! Não espalhar e pedir ajuda protege o colega. Usar IA também exige cuidar das pessoas.',
      },
    ],
  },
  6: {
    id: 6, title: 'Confira antes de confiar', xp: 40, nextTitle: null,
    intro: [
      'Vamos imaginar um animal com um poder divertido! 🐾',
      'Uma coisa pode acontecer numa história e não na vida real. Vamos conferir?',
    ],
    summary: 'Na história, vale inventar. Para aprender sobre o mundo real, vale conferir! Se a IA errar, podemos corrigir a resposta.',
    questions: [
      {
        context: 'Vamos usar um exemplo novo: imagine um hamster que solta estrelas pelo nariz!',
        title: 'Esse poder pode existir na nossa história?',
        options: ['Não. Toda história precisa ser igual à vida real.', 'Sim! Na imaginação, podemos inventar.', 'Sim. Isso prova que o animal tem esse poder na vida real.'],
        correct: 1,
        hint: 'Você está criando uma aventura ou contando um fato sobre a natureza?',
        explanation: 'Pode, sim! A gente inventou esse poder para a história. Isso não prova que ele existe na vida real.',
      },
      {
        context: 'Agora imagine que a IA diz: “Esse animal solta estrelas pelo nariz na vida real também”.',
        title: 'Como conferir essa resposta?',
        options: ['Consultar um livro sobre animais com a turma.', 'Pedir à IA para falar a mesma coisa de novo.', 'Acreditar porque foi a IA que falou.'],
        correct: 0,
        hint: 'Qual escolha ajuda a buscar informação fora dessa conversa?',
        explanation: 'O livro ajuda a conferir. Ouvir a mesma resposta da IA outra vez não prova que ela está certa.',
      },
      {
        context: 'Nesta atividade, a turma consultou um livro sobre o animal: ele não solta estrelas pelo nariz. Esse poder foi inventado para a história.',
        title: 'E agora, o que fazer com a resposta da IA?',
        options: ['Copiar que ele solta estrelas na vida real.', 'Dizer que toda resposta de IA está errada.', 'Corrigir: esse poder só existe na nossa história.'],
        correct: 2,
        hint: 'Você descobriu algo no livro. Como usar essa descoberta?',
        explanation: 'Boa! Você conferiu e corrigiu um erro. A IA pode ajudar, mas não acerta sempre.',
      },
    ],
  },
};

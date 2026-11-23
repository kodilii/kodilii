<p align="center">
  <img src="frontend/assets/mascote-acenando.png" width="120" alt="Kodi acenando" />
</p>

<h1 align="center">Kodilii</h1>

<p align="center"><strong>Pequenas ideias, grandes descobertas.</strong><br />Uma plataforma educacional para aprender sobre inteligência artificial com o Kodi.</p>

<p align="center">
  <a href="#conheça-o-kodilii">O projeto</a> ·
  <a href="#rodar-localmente">Como executar</a> ·
  <a href="#tecnologias">Tecnologias</a> ·
  <a href="#documentação">Documentação</a>
</p>

## Conheça o Kodilii

O Kodilii é um projeto acadêmico de alfabetização em IA. Combina lições curtas, uma trilha de descobertas e um ateliê de histórias com **Kodi**, o tutor que ajuda a explorar ideias e pensar sobre as respostas de uma IA.

A proposta pedagógica é voltada à faixa de 9 a 13 anos e ao uso coletivo em aulas de informática, com discussão em uma tela compartilhada. **A integração atual com IA é uma demonstração acadêmica para adultos, usando exemplos fictícios**, não uma versão validada para uso autônomo por crianças.

Sem login, ranking competitivo ou pagamentos. A gamificação se concentra em XP, progresso e desbloqueio sequencial.

### Uma trilha para descobrir

![Trilha de aprendizagem com menu do Kodi, progresso e atividades em um caminho horizontal sinuoso](docs/screenshots/trilha-desktop.png)

O visual combina roxo escuro, amarelo e formas de massinha com detalhes desenhados à mão. As expressões do Kodi acompanham dicas, reflexão, acertos e conquistas.

### Um ateliê para imaginar

![Ateliê do Kodi com conversa à esquerda e vídeo de orientação na folha da direita](docs/screenshots/atelie-video.png)

Basta começar com poucas palavras, como “um hamster na Lua”, e acrescentar um detalhe na conversa. O Kodi transforma a descoberta em uma mini-história. Depois, **“Mude uma coisa”** permite experimentar uma nova instrução e comparar as versões.

O vídeo de orientação é opcional e só carrega após o clique. Quando a história fica pronta, ela ocupa a folha; a explicação continua disponível para rever.

<details>
<summary><strong>Veja também a abertura no celular</strong></summary>
<br />
<p align="center"><img src="docs/screenshots/inicio-mobile.png" width="300" alt="Abertura responsiva com Kodi, Aprenda IA brincando e botão Começar" /></p>
</details>

*Capturas da interface com dados fictícios de demonstração. O progresso mostrado é ilustrativo.*

## O percurso de aprendizagem

| Etapa | O que se aprende | XP |
| --- | --- | ---: |
| O que é IA? | Reconhecer usos e limites da inteligência artificial | 20 |
| Como uma IA aprende? | Entender o papel de exemplos e padrões | 30 |
| A IA pode errar? | Questionar respostas e conferir informações | 30 |
| Use a IA com segurança | Proteger dados e respeitar outras pessoas | 40 |
| Uma ideia cheia de detalhes | Explorar uma ideia com Kodi e criar uma mini-história | 40 |
| Confira antes de confiar | Distinguir fantasia de fatos, consultar fontes e corrigir erros | 40 |

As quatro primeiras lições têm três perguntas cada. A investigação final também usa correção tradicional, sem consumir Gemini. A jornada completa soma **200 XP**, e revisar uma atividade não duplica pontos.

Sugestões pontuais de português preservam a mensagem original. Marca-texto destaca mudanças na história; essas marcas indicam diferenças entre versões, não erros gramaticais.

## Tecnologias

| Camada | Ferramentas |
| --- | --- |
| Interface | React, JavaScript e Vite |
| Estilo e ícones | CSS responsivo, Lucide React, Fredoka e Nunito |
| Backend | Node.js e HTTP nativo |
| Dados | SQLite nativo do Node.js |
| Tutor | API Google Gemini; padrão `gemini-3.1-flash-lite` |
| Testes | Node.js Test Runner |
| Versionamento | Git, GitHub e Conventional Commits em português |

## Rodar localmente

Requisito: **Node.js 24.14 ou superior**. O backend não exige instalação de pacotes externos.

**1. Instale as dependências do frontend**, na raiz do repositório:

```sh
npm --prefix frontend install
```

**2. Configure o tutor.** Crie um arquivo `.env` na raiz com sua própria chave:

```dotenv
GEMINI_API_KEY=sua_chave_aqui
GEMINI_MODEL=gemini-3.1-flash-lite
```

Veja as outras opções em [backend/.env.example](backend/.env.example). A chave fica exclusivamente no backend e o `.env` não deve ser publicado. As lições objetivas não dependem do Gemini; a conversa com Kodi precisa de uma chave válida e disponibilidade do provedor.

**3. Inicie o projeto:**

```sh
npm run dev
```

Abra **http://127.0.0.1:5173**. O comando inicia frontend e backend juntos; `Ctrl+C` encerra ambos. Após mudar o `.env`, reinicie o servidor.

<details>
<summary>Portas, execução separada e problemas comuns</summary>

- Frontend: porta **5173**. Backend: porta **3001**.
- Encerre servidores antigos nessas portas antes de iniciar.
- O aviso de SQLite experimental no Node 24 não é erro.
- Use sempre o mesmo endereço: `localhost` e `127.0.0.1` têm cookies separados.

Para executar em dois terminais:

```sh
# Terminal 1
npm --prefix backend run dev

# Terminal 2
npm --prefix frontend run dev
```

Para diagnosticar a integração com uma chamada real ao Gemini:

```sh
node scripts/check-gemini.js
```

Esse diagnóstico consome cota da API. Veja o tratamento de falhas e limites em [docs/backend.md](docs/backend.md).

</details>

## Dados e limites do MVP

- O progresso fica em `backend/data/kodilii.sqlite`, criado automaticamente. Lições incompletas retomam na primeira questão ainda não acertada.
- Um cookie HttpOnly identifica o navegador, sem pedir nome, e-mail ou senha. Outro navegador ou a remoção do cookie inicia uma nova jornada.
- O progresso da versão anterior em localStorage pode ser importado uma única vez.
- Conversas e histórias ficam temporariamente em memória, expiram após inatividade e não formam uma galeria persistente.
- Reenvios de mensagens já processadas podem recuperar a resposta recente sem outra chamada à IA, enquanto a conversa estiver disponível.
- Confirmações simples e repetições não contam como detalhe novo. Revisar a história não concede XP adicional.
- Falhas de conexão permitem tentar novamente; a conclusão depende da confirmação do servidor.
- O backend limita as chamadas do tutor. A cota e a disponibilidade do Gemini também dependem do provedor.
- O vídeo é um arquivo local incluído no projeto: reproduzi-lo não consome tokens de IA.

## Testes e build

```sh
npm test
npm run build
```

Os testes usam bancos isolados e não alteram o progresso da apresentação. Para visualizar o build, mantenha `npm run backend` em um terminal e execute `npm --prefix frontend run preview` em outro. Abra **http://127.0.0.1:4173**.

Para hospedar a aplicação completa, é necessário um servidor Node com disco persistente para SQLite, HTTPS e proxy `/api` no mesmo domínio. Hospedagem apenas estática não executa este backend.

## Documentação

| Guia | Conteúdo |
| --- | --- |
| [Roteiro de apresentação](docs/apresentacao.md) | Preparação e demonstração do projeto |
| [Sequência pedagógica](docs/sequencia-pedagogica.md) | Objetivos, uso coletivo e critérios de aprendizagem |
| [Backend e API](docs/backend.md) | Rotas, sessões, SQLite, Gemini e limites |
| [Estilo visual oficial](docs/design-clay.md) | Claymorphism, detalhes sketch e acessibilidade |
| [Base do ateliê](docs/design.md) | Organização visual e referências consultadas |
| [Guia dos arquivos](docs/arquivos.md) | Responsabilidades do código, imagens e vídeo |

```text
frontend/   Interface React, estilos e assets do Kodi
backend/    API, tutor, conteúdo pedagógico e SQLite
shared/     Catálogo público de atividades e recompensas
scripts/    Inicialização e diagnósticos da integração
docs/       Guias do projeto e capturas de tela
```

O desenvolvimento recebeu apoio do OpenAI Codex. As referências visuais consultadas e seus limites de uso estão registradas na documentação de design.

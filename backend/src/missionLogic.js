const normalize = text => text.normalize('NFD').replace(/\p{M}/gu, '').toLocaleLowerCase('pt-BR').replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
const confirmations = new Set(['sim', 'nao', 'ok', 'ta', 'aham', 'uhum', 'legal', 'nao sei', 'nao entendi']);

// A IA interpreta a ideia; o servidor veta confirmações e repetições óbvias.
export function guardDiscovery(prompt, feedback, history, hadIdea) {
  const text = normalize(prompt);
  const repetition = history.some(message => message.role === 'user' && normalize(message.text) === text);
  const emptyDetail = confirmations.has(text) || repetition;
  if (!feedback.emTema) return { ...feedback, assunto: false, detalhe: false };
  if (feedback.detalhe && emptyDetail) return { ...feedback, detalhe: false,
    comentario: repetition ? 'Essa ideia já está aqui! 🐾 O que esse animal gosta de fazer?' : 'Vamos descobrir juntos! 🐾 O que esse animal está fazendo?' };
  return { ...feedback, detalhe: hadIdea && feedback.assunto && feedback.detalhe };
}

export function rememberIdea(ideas, prompt) {
  if (confirmations.has(normalize(prompt)) || ideas.some(text => normalize(text) === normalize(prompt))) return ideas;
  // Preserva o começo da conversa, mesmo após várias contribuições curtas.
  return ideas.length < 3 ? [...ideas, prompt] : [ideas[0], ideas.at(-1), prompt];
}

export function discoveryExcerpt(ideas) {
  return ideas.map(text => {
    const compact = text.replace(/\s+/g, ' ').trim();
    const chars = Array.from(compact);
    return `“${chars.slice(0, 100).join('')}${chars.length > 100 ? '…' : ''}”`;
  }).join(' · ');
}

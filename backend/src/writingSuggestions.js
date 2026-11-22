// Sugestões editoriais não bloqueiam a atividade. Aceita apenas trechos da mensagem atual.
export function writingSuggestions(value, prompt) {
  if (!Array.isArray(value)) return [];
  const used = [];
  return value.flatMap(item => {
    if (!item || ['original', 'sugestao', 'explicacao'].some(key => typeof item[key] !== 'string' || !item[key].trim())) return [];
    const { original, sugestao, explicacao } = item;
    if (original.length > 80 || sugestao.length > 80 || explicacao.length > 180 || original === sugestao) return [];
    const start = prompt.indexOf(original);
    const end = start + original.length;
    // Não adivinha qual ocorrência corrigir nem destaca pedaços de uma palavra.
    if (start < 0 || prompt.indexOf(original, end) !== -1 ||
      /[\p{L}\p{N}]/u.test(prompt[start - 1] || '') || /[\p{L}\p{N}]/u.test(prompt[end] || '') ||
      used.some(([a, b]) => start < b && end > a)) return [];
    used.push([start, end]);
    return [{ original, sugestao, explicacao }];
  }).slice(0, 2);
}

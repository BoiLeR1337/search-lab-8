const form = document.querySelector('#index-demo');

if (form) {
  const documents = [
    { id: 1, text: 'Робот находит ссылки и обходит страницы' },
    { id: 2, text: 'Индекс хранит термины и ссылки' },
    { id: 3, text: 'Ранжирование оценивает страницы и ссылки' },
  ];
  const tokenize = text => text.toLocaleLowerCase('ru').match(/[\p{L}\p{N}]+/gu) ?? [];
  const postings = new Map();

  for (const { id, text } of documents) {
    for (const term of new Set(tokenize(text))) {
      if (!postings.has(term)) postings.set(term, new Set());
      postings.get(term).add(id);
    }
  }

  const output = document.querySelector('#index-results');

  form.addEventListener('submit', event => {
    event.preventDefault();
    const data = new FormData(form);
    const terms = [...new Set(tokenize(data.get('terms')))];
    output.replaceChildren();

    const summary = document.createElement('p');
    output.append(summary);
    if (!terms.length) {
      summary.textContent = 'Введите хотя бы одно слово.';
      return;
    }

    const lists = terms.map(term => postings.get(term) ?? new Set());
    const matches = documents.filter(({ id }) =>
      data.get('mode') === 'and'
        ? lists.every(list => list.has(id))
        : lists.some(list => list.has(id))
    );
    summary.textContent = `Найдено документов — ${matches.length}.`;
    if (matches.length) {
      const results = document.createElement('ul');
      for (const { id, text } of matches) {
        const item = document.createElement('li');
        item.textContent = `D${id}. ${text}`;
        results.append(item);
      }
      output.append(results);
    }
  });
  form.requestSubmit();
}

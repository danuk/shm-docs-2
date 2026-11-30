const results = document.getElementById("search-results");
const status = results.querySelector("[role=status]");
const list = results.querySelector("ol");
const input = document.getElementById("site-search");
const query = new URLSearchParams(location.search).get("q")?.trim() || "";
input.value = query;

const normalize = value => value.normalize("NFKC").toLocaleLowerCase("ru").replace(/ё/g, "е");

function normalizedText(value, segmenter) {
  const starts = [];
  const ends = [];
  for (const { segment, index } of segmenter.segment(value)) {
    for (let i = 0; i < normalize(segment).length; i++) {
      starts.push(index);
      ends.push(index + segment.length);
    }
  }
  return { text: normalize(value), starts, ends };
}

function highlight(element, value, terms, segmenter) {
  const normalized = normalizedText(value, segmenter);
  const ranges = [];
  let position = 0;
  while (position < normalized.text.length) {
    let match = null;
    for (const term of terms) {
      const start = normalized.text.indexOf(term, position);
      if (start !== -1 && (!match || start < match.start || (start === match.start && term.length > match.length))) {
        match = { start, length: term.length };
      }
    }
    if (!match) break;
    const start = normalized.starts[match.start];
    const end = normalized.ends[match.start + match.length - 1];
    const previous = ranges[ranges.length - 1];
    if (previous && start <= previous.end) previous.end = Math.max(previous.end, end);
    else ranges.push({ start, end });
    position = match.start + match.length;
  }
  let offset = 0;
  for (const { start, end } of ranges) {
    element.append(document.createTextNode(value.slice(offset, start)));
    const mark = document.createElement("mark");
    mark.textContent = value.slice(start, end);
    element.append(mark);
    offset = end;
  }
  element.append(document.createTextNode(value.slice(offset)));
}

if (query) {
  status.textContent = "Ищем…";
  fetch(results.dataset.index, { cache: "no-cache" })
    .then(response => {
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      return response.json();
    })
    .then(pages => {
      if (!Array.isArray(pages)) throw new Error("Неверный формат поискового индекса");
      const terms = normalize(query).split(/\s+/).filter(Boolean);
      const highlightTerms = terms.length > 1 ? [terms.join(" "), ...terms] : terms;
      const segmenter = new Intl.Segmenter("ru", { granularity: "grapheme" });
      const matches = pages.filter(page =>
        page.url.startsWith(results.dataset.version) &&
        terms.every(term => normalize(`${page.title} ${page.text} ${page.diagrams || ""}`).includes(term))
      );
      matches.sort((a, b) => {
        const score = page => terms.filter(term => normalize(page.title).includes(term)).length;
        return score(b) - score(a) || a.title.localeCompare(b.title, "ru");
      });
      status.textContent = matches.length
        ? `Найдено страниц: ${matches.length}${matches.length > 50 ? ". Показаны первые 50." : "."}`
        : "Ничего не найдено. Попробуйте изменить запрос.";
      matches.slice(0, 50).forEach(page => {
        const item = document.createElement("li");
        const heading = document.createElement("h2");
        const link = document.createElement("a");
        link.href = page.url;
        highlight(link, page.title, highlightTerms, segmenter);
        heading.append(link);
        const snippet = document.createElement("p");
        const text = page.text.replace(/\s+/g, " ").trim();
        const normalized = normalizedText(text, segmenter);
        const match = normalized.text.indexOf(terms[0]);
        const index = match === -1 ? -1 : normalized.starts[match];
        const start = Math.max(0, index - 80);
        const excerpt = `${start ? "…" : ""}${text.slice(start, start + 220)}${start + 220 < text.length ? "…" : ""}`;
        highlight(snippet, excerpt, highlightTerms, segmenter);
        item.append(heading, snippet);
        list.append(item);
      });
    })
    .catch(error => {
      status.textContent = `Не удалось выполнить поиск: ${error.message}. Обновите страницу и попробуйте снова.`;
    });
}

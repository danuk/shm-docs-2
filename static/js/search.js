const results = document.getElementById("search-results");
const status = results.querySelector("[role=status]");
const list = results.querySelector("ol");
const input = document.getElementById("site-search");
const query = new URLSearchParams(location.search).get("q")?.trim() || "";
input.value = query;

const normalize = value => value.normalize("NFKC").toLocaleLowerCase("ru").replace(/ё/g, "е");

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
        link.textContent = page.title;
        heading.append(link);
        const snippet = document.createElement("p");
        const text = page.text.replace(/\s+/g, " ").trim();
        const index = normalize(text).indexOf(terms[0]);
        const start = Math.max(0, index - 80);
        snippet.textContent = `${start ? "…" : ""}${text.slice(start, start + 220)}${start + 220 < text.length ? "…" : ""}`;
        item.append(heading, snippet);
        list.append(item);
      });
    })
    .catch(error => {
      status.textContent = `Не удалось выполнить поиск: ${error.message}. Обновите страницу и попробуйте снова.`;
    });
}

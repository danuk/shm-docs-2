const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const vm = require("node:vm");

function element(tag) {
  return {
    tag,
    children: [],
    append(...children) { this.children.push(...children); },
    get textContent() { return this.value ?? this.children.map(child => child.textContent).join(""); },
    set textContent(value) { this.value = value; this.children = []; },
  };
}

async function search(query, pages) {
  const script = fs.readFileSync(path.join(__dirname, "../static/js/search.js"), "utf8");
  const status = {};
  const items = [];
  const results = {
    dataset: { index: "/index.json", version: "/versions/3.8/" },
    querySelector: selector => selector === "[role=status]" ? status : { append: item => items.push(item) },
  };
  const input = {};
  const document = {
    getElementById: id => id === "search-results" ? results : input,
    createElement: element,
    createTextNode: text => ({ textContent: text }),
  };
  const fetch = async () => ({ ok: true, json: async () => pages });
  vm.runInNewContext(script, { document, fetch, location: { search: `?q=${encodeURIComponent(query)}` }, URLSearchParams });
  await new Promise(resolve => setImmediate(resolve));
  return { status, items };
}

test("finds diagram text without showing diagram source in the snippet", async () => {
  const { status, items } = await search("diagram-only", [{
    title: "Архитектура",
    url: "/versions/3.8/architecture/",
    text: "Описание архитектуры и систем.",
    diagrams: 'flowchart TD node["Diagram-only text"]',
  }]);

  assert.equal(status.textContent, "Найдено страниц: 1.");
  assert.equal(items[0].children[1].textContent, "Описание архитектуры и систем.");
  assert.equal(items[0].children[1].children.some(child => child.tag === "mark"), false);
});

test("highlights normalized phrases and individual terms safely", async () => {
  const { items } = await search("елка test", [{
    title: "Ёлка TEST",
    url: "/versions/3.8/example/",
    text: 'Ёлка test и TEST рядом с <img src=x> и елка.',
  }]);
  const link = items[0].children[0].children[0];
  const snippet = items[0].children[1];
  assert.deepEqual(link.children.filter(child => child.tag === "mark").map(child => child.textContent), ["Ёлка TEST"]);
  assert.deepEqual(snippet.children.filter(child => child.tag === "mark").map(child => child.textContent), ["Ёлка test", "TEST", "елка"]);
  assert.equal(snippet.textContent, 'Ёлка test и TEST рядом с <img src=x> и елка.');
  assert.equal(snippet.children.some(child => child.tag === "img"), false);
});

test("highlights NFKC matches at the correct position in a long snippet", async () => {
  const { items } = await search("ffi test", [{
    title: "Пример",
    url: "/versions/3.8/example/",
    text: `${"начало ".repeat(50)}ﬃ test далее`,
  }]);
  const snippet = items[0].children[1];
  assert.deepEqual(snippet.children.filter(child => child.tag === "mark").map(child => child.textContent), ["ﬃ test"]);
  assert.ok(snippet.textContent.startsWith("…"));
});

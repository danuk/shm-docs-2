const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const vm = require("node:vm");

test("finds diagram text without showing diagram source in the snippet", async () => {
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
    createElement: () => ({ children: [], append(...children) { this.children.push(...children); } }),
  };
  const pages = [{
    title: "Архитектура",
    url: "/versions/3.8/architecture/",
    text: "Описание архитектуры и систем.",
    diagrams: 'flowchart TD node["Diagram-only text"]',
  }];
  const fetch = async () => ({ ok: true, json: async () => pages });
  vm.runInNewContext(script, { document, fetch, location: { search: "?q=diagram-only" }, URLSearchParams });
  await new Promise(resolve => setImmediate(resolve));

  assert.equal(status.textContent, "Найдено страниц: 1.");
  assert.equal(items[0].children[1].textContent, "Описание архитектуры и систем.");
});

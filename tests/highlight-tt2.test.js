const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const vm = require("node:vm");

function node(text = "") {
  return {
    children: [],
    className: "",
    get textContent() { return this.children.length ? this.children.map(child => child.textContent).join("") : text; },
    set textContent(value) { text = value; this.children = []; },
    append(child) { this.children.push(child); },
    replaceChildren(fragment) { this.children = fragment.children; },
  };
}

const document = {
  createDocumentFragment: () => node(),
  createTextNode: text => node(text),
  createElement: () => node(),
  querySelectorAll: () => [],
};
const script = fs.readFileSync(path.join(__dirname, "../static/js/highlight-tt2.js"), "utf8");
const context = { document };
vm.runInNewContext(script, context);

function highlight(source) {
  const code = node(source);
  context.highlightTt2(code);
  assert.equal(code.textContent, source);
  return code.children.filter(child => child.className).map(child => [child.className, child.textContent]);
}

test("highlights both template delimiters, strings and comments without changing text", () => {
  const tokens = highlight("Текст <b>{{ IF user.name == 'a\\'b' }}{{# Проверка }}<% CASE '/start' %>");
  assert.ok(tokens.some(([type, value]) => type === "tt2-keyword" && value === "IF"));
  assert.ok(tokens.some(([type, value]) => type === "tt2-string" && value === "'a\\'b'"));
  assert.ok(tokens.some(([type, value]) => type === "tt2-comment" && value === "# Проверка "));
  assert.ok(tokens.some(([type, value]) => type === "tt2-delimiter" && value === "<%"));
  assert.ok(tokens.some(([type, value]) => type === "tt2-keyword" && value === "CASE"));
  assert.ok(tokens.some(([type, value]) => type === "tt2-delimiter" && value === "%>"));
});

test("preserves closing delimiters inside strings and incomplete expressions", () => {
  const tokens = highlight("{{ text = 'literal }} inside' }} <% text = '%>' %> {{ incomplete");
  assert.ok(tokens.some(([type, value]) => type === "tt2-string" && value === "'literal }} inside'"));
  assert.ok(tokens.some(([type, value]) => type === "tt2-string" && value === "'%>'"));
  assert.equal(tokens.filter(([type]) => type === "tt2-delimiter").length, 4);
});

test("highlights standard TT2 tags and multiline block comments", () => {
  const tokens = highlight("[%# комментарий\nIF 'unclosed %][% PLUGIN foo %]");
  assert.ok(tokens.some(([type, value]) => type === "tt2-comment" && value === "# комментарий\nIF 'unclosed "));
  assert.ok(tokens.some(([type, value]) => type === "tt2-keyword" && value === "PLUGIN"));
  assert.equal(tokens.filter(([type]) => type === "tt2-delimiter").length, 4);
});

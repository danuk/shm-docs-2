const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const vm = require("node:vm");

const script = fs.readFileSync(path.join(__dirname, "../static/js/versions.js"), "utf8");

function switchVersion(url, destination) {
  const options = ["3.8", "3.9"].map(version => ({
    dataset: { root: `/subdir/versions/${version}/`, version },
    selected: false,
  }));
  let handler;
  const select = {
    options,
    disabled: true,
    dataset: { currentRoot: "/subdir/versions/current/", currentVersion: "3.9" },
    get selectedOptions() { return options.filter(option => option.selected); },
    addEventListener(event, callback) {
      assert.equal(event, "change");
      handler = callback;
    },
  };
  const location = new URL(url);
  let navigated;
  const window = {
    location: {
      origin: location.origin,
      pathname: location.pathname,
      search: location.search,
      hash: location.hash,
      assign: value => { navigated = value; },
    },
  };
  vm.runInNewContext(script, { document: { getElementById: () => select }, window, URL });
  assert.equal(select.disabled, false);
  const selected = select.selectedOptions[0]?.dataset.version;
  options.forEach(option => { option.selected = option.dataset.version === destination; });
  handler();
  return { selected, navigated };
}

test("switches from current while preserving path, query and anchor", () => {
  const result = switchVersion("https://docs.example.com/subdir/versions/current/modules/service/?q=a%20b#tab-%D1%88", "3.8");
  assert.equal(result.selected, "3.9");
  assert.equal(result.navigated, "https://docs.example.com/subdir/versions/3.8/modules/service/?q=a%20b#tab-%D1%88");
});

test("keeps a missing page path when switching back from a 404", () => {
  const result = switchVersion("https://docs.example.com/subdir/versions/3.9/only-39/?q=1#detail", "3.8");
  assert.equal(result.selected, "3.9");
  assert.equal(result.navigated, "https://docs.example.com/subdir/versions/3.8/only-39/?q=1#detail");
});

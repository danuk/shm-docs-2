const assert = require("node:assert/strict");
const { execFileSync } = require("node:child_process");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const test = require("node:test");

test("current redirects to the latest version with matching pages", () => {
  const destination = fs.mkdtempSync(path.join(os.tmpdir(), "shm-docs-versions-"));
  try {
    execFileSync("hugo", [
      "--source", path.join(__dirname, ".."),
      "--destination", destination,
      "--baseURL", "https://docs.example.com/subdir/",
      "--environment", "production",
      "--quiet",
    ]);

    const pages = JSON.parse(fs.readFileSync(path.join(destination, "index.json"), "utf8"));
    const robots = fs.readFileSync(path.join(destination, "robots.txt"), "utf8");
    const sitemap = fs.readFileSync(path.join(destination, "sitemap.xml"), "utf8");
    assert.match(robots, /Sitemap: https:\/\/docs\.example\.com\/subdir\/sitemap\.xml/);
    assert.match(sitemap, /<loc>https:\/\/docs\.example\.com\/subdir\/versions\/3\.8\/<\/loc>/);
    assert.doesNotMatch(sitemap, /<loc>https:\/\/docs\.example\.com\/subdir\/<\/loc>|\/versions\/current\/|\/search\/<\/loc>/);
    const documentation = fs.readFileSync(path.join(destination, "versions/3.8/index.html"), "utf8");
    assert.equal((documentation.match(/metrika\/tag\.js\?id=114863706/g) || []).length, 1);
    assert.match(documentation, /ym\(114863706, 'init', \{ssr:true, webvisor:true/);
    assert.match(documentation, /https:\/\/mc\.yandex\.ru\/watch\/114863706/);
    const home = fs.readFileSync(path.join(destination, "index.html"), "utf8");
    const currentHome = fs.readFileSync(path.join(destination, "versions/current/index.html"), "utf8");
    for (const page of [home, currentHome]) {
      assert.equal((page.match(/metrika\/tag\.js\?id=114863706/g) || []).length, 1);
      assert.match(page, /ym\(114863706, 'init'/);
      assert.match(page, /https:\/\/mc\.yandex\.ru\/watch\/114863706/);
      const redirect = page.match(/<script>(window\.location\.replace\([^<]+)<\/script>/);
      assert.ok(redirect);
      let redirectedURL;
      const window = {
        location: {
          search: "?_ym_debug=1&test=value",
          hash: "#installation",
          replace(url) { redirectedURL = url; },
        },
      };
      require("node:vm").runInNewContext(redirect[1], { window });
      assert.ok(redirectedURL.endsWith("?_ym_debug=1&test=value#installation"));
    }
    function snapshot(version) {
      const prefix = `/subdir/versions/${version}/`;
      return pages
        .filter(page => page.url.startsWith(prefix))
        .map(page => ({ ...page, url: page.url.slice(prefix.length) }))
        .sort((a, b) => a.url.localeCompare(b.url));
    }

    const versions = fs.readdirSync(path.join(destination, "versions"), { withFileTypes: true })
      .filter(entry => entry.isDirectory() && /^\d+(?:\.\d+)+$/.test(entry.name))
      .map(entry => entry.name);
    versions.sort((left, right) => {
      const a = left.split(".").map(BigInt);
      const b = right.split(".").map(BigInt);
      for (let i = 0; i < Math.max(a.length, b.length); i++) {
        if ((a[i] ?? 0n) !== (b[i] ?? 0n)) return (a[i] ?? 0n) > (b[i] ?? 0n) ? 1 : -1;
      }
      return 0;
    });
    const latestVersion = versions.at(-1);
    assert.ok(latestVersion);
    const latest = snapshot(latestVersion);
    assert.ok(latest.length);
    for (const item of latest) {
      const redirect = fs.readFileSync(path.join(destination, "versions/current", item.url, "index.html"), "utf8");
      assert.ok(redirect.includes(`/subdir/versions/${latestVersion}/${item.url}`), item.url);
      assert.match(redirect, /window\.location\.search \+ window\.location\.hash/);
    }

    for (const version of versions) {
      if (!fs.existsSync(path.join(destination, "versions", version, "search/index.html"))) continue;
      const page = fs.readFileSync(path.join(destination, "versions", version, "search/index.html"), "utf8");
      const escapedVersion = version.replaceAll(".", "\\.");
      assert.match(page, new RegExp(`data-version="/subdir/versions/${escapedVersion}/"`));
      assert.match(page, new RegExp(`<option value="/subdir/versions/${escapedVersion}/search/"[^>]* selected>${escapedVersion}</option>`));
      for (const option of versions) {
        assert.ok(page.includes(`value="/subdir/versions/${option}/search/"`));
      }
      assert.doesNotMatch(page, /<option value="\/subdir\/versions\/current\//);
    }
  } finally {
    fs.rmSync(destination, { recursive: true, force: true });
  }
});

test("3.9 inherits missing pages and uses its own files when present", () => {
  const temporary = fs.mkdtempSync(path.join(os.tmpdir(), "shm-docs-inheritance-"));
  const project = path.join(__dirname, "..");
  const source = path.join(temporary, "site");
  try {
    fs.mkdirSync(source);
    for (const name of ["hugo.toml", "content", "layouts", "static", "themes"]) {
      fs.cpSync(path.join(project, name), path.join(source, name), {
        recursive: true,
        filter: file => file !== path.join(project, "content/versions/3.9"),
      });
    }
    fs.appendFileSync(path.join(source, "hugo.toml"), '\n[[module.mounts]]\nsource = "content/versions/3.8"\ntarget = "content/versions/3.9"\n');

    const override = path.join(source, "content/versions/3.9/api/config/_index.md");
    fs.mkdirSync(path.dirname(override), { recursive: true });
    fs.writeFileSync(override, "---\ntitle: Конфигурация\n---\n\nversion-specific-change\n");
    const newPage = path.join(source, "content/versions/3.9/only-39.md");
    fs.writeFileSync(newPage, "---\ntitle: Только в 3.9\n---\n");
    fs.appendFileSync(path.join(source, "content/versions/3.8/modules/service.md"), [
      "\ninherited-base-change `a < b && x > y`",
      "```mermaid\nflowchart TD\n  example1[\"diagram-only-one\"]\n```",
      "text-between-diagrams",
      "```mermaid\nflowchart TD\n  example2[\"diagram-only-two\"]\n```",
      "text-after-diagrams\n",
    ].join("\n\n"));
    const config = path.join(temporary, "params.toml");
    fs.writeFileSync(config, '[params]\ngithub_repo = "https://example.com/docs"\n');
    const destination = path.join(temporary, "public");
    execFileSync("hugo", [
      "--source", source,
      "--config", `${path.join(source, "hugo.toml")},${config}`,
      "--destination", destination,
      "--environment", "production",
      "--quiet",
    ]);

    function page(version, relative) {
      return fs.readFileSync(path.join(destination, "versions", version, relative, "index.html"), "utf8");
    }
    const changed = page("3.9", "api/config");
    const inherited = page("3.9", "modules/service");
    const base = page("3.9", "modules/base");
    for (const module of ["base", "misc", "report", "s3", "sql-data", "task", "transport-http", "transport-mail"]) {
      const content = page("3.9", `modules/${module}`);
      assert.doesNotMatch(content, /data-tab-title="API"/, module);
      assert.match(content, /data-tab-title="Шаблоны"/, module);
    }
    assert.match(inherited, /data-tab-title="API"/);
    assert.match(inherited, /<a class="section-link" href="\/versions\/3\.9\/modules\/"><span class="sidebar-icon" aria-hidden="true">[^<]+<\/span><span>Модули<\/span><\/a>/);
    assert.match(inherited, /<a class="nested"[^>]+href="\/versions\/3\.9\/install\/docker\/"[^>]*>Docker<\/a>/);
    assert.match(inherited, /<a class="nested"[^>]+href="\/versions\/3\.9\/setup\/templates\/"[^>]*><span class="nested-icon" aria-hidden="true">[^<]+<\/span>Шаблоны<\/a>/);
    assert.match(inherited, /<a class="nested"[^>]+href="\/versions\/3\.9\/api\/templates\/"[^>]*>Шаблоны<\/a>/);
    assert.match(inherited, /href="\.\.\/base\/#tab-%D1%88%D0%B0%D0%B1%D0%BB%D0%BE%D0%BD%D1%8B">общие методы<\/a>/);
    assert.match(base, /id="выбор-записей"/);
    assert.match(base, /id="изменение-данных"/);
    assert.match(base, /href="\.\.\/\.\.\/setup\/templates\/filter\/"/);
    assert.match(page("3.9", "common-methods"), /url=https:\/\/docs\.myshm\.ru\/versions\/3\.9\/modules\/base\//);
    assert.match(page("3.8", "common-methods"), /url=https:\/\/docs\.myshm\.ru\/versions\/3\.8\/modules\/base\//);
    assert.match(page("current", "common-methods"), /window\.location\.replace\("\/versions\/3\.9\/modules\/base\/"/);
    assert.match(changed, /version-specific-change/);
    assert.doesNotMatch(page("3.8", "api/config"), /version-specific-change/);
    assert.match(inherited, /inherited-base-change/);
    assert.match(changed, /content\/versions\/3\.9\/api\/config\/_index\.md/);
    assert.match(inherited, /content\/versions\/3\.8\/modules\/service\.md/);
    assert.match(inherited, /<option value="\/versions\/3\.9\/modules\/service\/"[^>]* selected>3\.9<\/option>/);
    assert.match(page("3.9", "search"), /data-version="\/versions\/3\.9\/"/);
    assert.match(page("3.9", "only-39"), /<option value="\/versions\/3\.8\/only-39\/"/);
    assert.equal(fs.existsSync(path.join(destination, "versions/3.8/only-39/index.html")), false);
    assert.match(page("current", "only-39"), /window\.location\.replace\("\/versions\/3\.9\/only-39\/"/);

    const index = JSON.parse(fs.readFileSync(path.join(destination, "index.json"), "utf8"));
    assert.ok(index.some(item => item.url === "/versions/3.9/api/config/" && item.text.includes("version-specific-change")));
    const indexedService = index.find(item => item.url === "/versions/3.9/modules/service/");
    assert.ok(indexedService.text.includes("inherited-base-change"));
    assert.ok(indexedService.text.includes("a < b && x > y"));
    assert.ok(indexedService.text.includes("text-between-diagrams"));
    assert.ok(indexedService.text.includes("text-after-diagrams"));
    assert.doesNotMatch(indexedService.text, /diagram-only-|flowchart TD|Для отображения схемы включите JavaScript/);
    assert.match(indexedService.diagrams, /diagram-only-one/);
    assert.match(indexedService.diagrams, /diagram-only-two/);
    const architecture = index.find(item => item.url === "/versions/3.9/architecture/");
    assert.ok(architecture.text.includes("Административный и клиентский интерфейсы"));
    assert.doesNotMatch(architecture.text, /flowchart TD|&#34;|--&gt;/);

    for (const version of ["3.9.99", "3.10"]) {
      const directory = path.join(source, "content/versions", version);
      fs.mkdirSync(directory);
      fs.writeFileSync(path.join(directory, "new.md"), `---\ntitle: New in ${version}\n---\n`);
      for (const base of ["3.9", "3.8"]) {
        fs.appendFileSync(path.join(source, "hugo.toml"), `\n[[module.mounts]]\nsource = "content/versions/${base}"\ntarget = "content/versions/${version}"\n`);
      }
    }
    const newerDestination = path.join(temporary, "newer-public");
    execFileSync("hugo", [
      "--source", source,
      "--config", `${path.join(source, "hugo.toml")},${config}`,
      "--destination", newerDestination,
      "--environment", "production",
      "--quiet",
    ]);
    const newRedirect = path.join(newerDestination, "versions/current/new/index.html");
    assert.ok(fs.existsSync(newRedirect), fs.readFileSync(path.join(newerDestination, "versions/current/index.html"), "utf8"));
    const current = fs.readFileSync(newRedirect, "utf8");
    assert.match(current, /window\.location\.replace\("\/versions\/3\.10\/new\/"/);
    const newest = fs.readFileSync(path.join(newerDestination, "versions/3.10/new/index.html"), "utf8");
    assert.match(newest, /data-current-version="3\.10"/);
  } finally {
    fs.rmSync(temporary, { recursive: true, force: true });
  }
});

const versionSelect = document.getElementById("version-select");

if (versionSelect) {
  const options = Array.from(versionSelect.options);
  const pathname = window.location.pathname;
  const matches = root => pathname.startsWith(root) || pathname === root.slice(0, -1);
  const currentRoot = versionSelect.dataset.currentRoot;
  let sourceRoot = "";

  if (matches(currentRoot)) {
    sourceRoot = currentRoot;
    const current = options.find(option => option.dataset.version === versionSelect.dataset.currentVersion);
    if (current) current.selected = true;
  } else {
    const current = options.find(option => matches(option.dataset.root));
    if (current) {
      sourceRoot = current.dataset.root;
      current.selected = true;
    }
  }

  const suffix = sourceRoot && pathname.startsWith(sourceRoot) ? pathname.slice(sourceRoot.length) : "";
  versionSelect.disabled = false;
  versionSelect.addEventListener("change", () => {
    const destination = new URL(versionSelect.selectedOptions[0].dataset.root + suffix, window.location.origin);
    destination.search = window.location.search;
    destination.hash = window.location.hash;
    window.location.assign(destination.href);
  });
}

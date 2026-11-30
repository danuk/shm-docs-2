document.querySelectorAll(".tabs").forEach((group, groupIndex) => {
  const panels = Array.from(group.querySelectorAll(":scope > .tab-panel"));
  if (!panels.length) return;
  const tabs = document.createElement("div");
  tabs.setAttribute("role", "tablist");
  tabs.setAttribute("aria-label", "Интерфейс модуля");
  const buttons = panels.map((panel, index) => {
    const button = document.createElement("button");
    const id = `tabs-${groupIndex}-${index}`;
    panel.id = `${id}-panel`;
    panel.setAttribute("role", "tabpanel");
    panel.setAttribute("aria-labelledby", id);
    button.id = id;
    button.type = "button";
    button.setAttribute("role", "tab");
    button.setAttribute("aria-controls", panel.id);
    button.textContent = panel.dataset.tabTitle;
    tabs.append(button);
    return button;
  });
  function select(index, focus = false) {
    panels.forEach((panel, i) => {
      panel.hidden = i !== index;
      buttons[i].setAttribute("aria-selected", String(i === index));
      buttons[i].tabIndex = i === index ? 0 : -1;
    });
    if (focus) buttons[index].focus();
  }
  buttons.forEach((button, index) => {
    button.addEventListener("click", () => select(index));
    button.addEventListener("keydown", event => {
      let next;
      if (event.key === "ArrowRight") next = (index + 1) % buttons.length;
      if (event.key === "ArrowLeft") next = (index + buttons.length - 1) % buttons.length;
      if (event.key === "Home") next = 0;
      if (event.key === "End") next = buttons.length - 1;
      if (next !== undefined) {
        event.preventDefault();
        select(next, true);
      }
    });
  });
  group.prepend(tabs);

  function selectTarget() {
    if (!window.location.hash) return false;
    let id;
    try {
      id = decodeURIComponent(window.location.hash.slice(1));
    } catch (error) {
      if (!(error instanceof URIError)) throw error;
      console.warn("Некорректный якорь в адресе страницы", error);
      return false;
    }
    const target = document.getElementById(id);
    const index = panels.findIndex(panel => panel.contains(target));
    if (index !== -1) {
      select(index);
      target.scrollIntoView();
      return true;
    }
    return false;
  }
  if (!selectTarget()) select(0);
  window.addEventListener("hashchange", selectTarget);
  document.addEventListener("click", event => {
    const link = event.target.closest(".page-toc a");
    const normalize = hash => hash.replace(/%[0-9a-f]{2}/gi, hex => hex.toUpperCase());
    if (link && normalize(link.hash) === normalize(window.location.hash)) selectTarget();
  });
});

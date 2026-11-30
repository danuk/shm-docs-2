document.querySelectorAll("main pre > code").forEach(code => {
  const pre = code.parentElement;
  const wrapper = document.createElement("div");
  wrapper.className = "code-copy";
  pre.before(wrapper);
  wrapper.append(pre);

  const button = document.createElement("button");
  button.type = "button";
  button.className = "code-copy-button";
  button.textContent = "Копировать";
  button.setAttribute("aria-label", "Копировать код");
  wrapper.append(button);

  const status = document.createElement("span");
  status.className = "sr-only";
  status.setAttribute("role", "status");
  wrapper.append(status);

  let reset;
  button.addEventListener("click", async () => {
    clearTimeout(reset);
    try {
      if (!navigator.clipboard || !window.isSecureContext) {
        throw new Error("Буфер обмена недоступен. Выделите и скопируйте код вручную.");
      }
      await navigator.clipboard.writeText(code.textContent);
      button.textContent = "Скопировано";
      status.textContent = "Код скопирован";
    } catch (error) {
      button.textContent = "Не удалось";
      status.textContent = error.message || "Не удалось скопировать код. Выделите его вручную.";
      button.title = status.textContent;
    }
    reset = setTimeout(() => {
      button.textContent = "Копировать";
      button.removeAttribute("title");
      status.textContent = "";
    }, 3000);
  });
});

if (typeof mermaid === "undefined") {
  document.querySelectorAll(".mermaid").forEach(diagram => {
    const message = document.createElement("p");
    message.textContent = "Не удалось загрузить Mermaid. Ниже показан текст схемы.";
    diagram.before(message);
  });
} else {
  mermaid.initialize({
    startOnLoad: true,
    securityLevel: "strict",
    flowchart: { useMaxWidth: false, htmlLabels: false }
  });
}

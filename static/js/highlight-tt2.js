const tt2Keywords = new Set([
  "AND", "BLOCK", "BREAK", "CALL", "CASE", "CATCH", "CLEAR", "DEBUG",
  "DEFAULT", "DIV", "ELSE", "ELSIF", "END", "FILTER", "FINAL", "FOR",
  "FOREACH", "GET", "IF", "IN", "INCLUDE", "INSERT", "LAST", "MACRO",
  "META", "MOD", "NEXT", "NOT", "OR", "PERL", "PLUGIN", "PROCESS",
  "RAWPERL", "RETURN", "SET", "STEP", "STOP", "SWITCH", "TAGS", "THROW",
  "TO", "TRY", "UNLESS", "USE", "WHILE", "WRAPPER",
]);

function highlightTt2(code) {
  const source = code.textContent;
  const fragment = document.createDocumentFragment();
  const tokens = /'(?:\\[\s\S]|[^'\\])*'|"(?:\\[\s\S]|[^"\\])*"|#[^\r\n]*|\b\d+(?:\.\d+)?\b|[A-Za-z_][A-Za-z0-9_]*|[=+\-*\/<>!|]+/g;

  function append(text, type) {
    if (!text) return;
    if (!type) {
      fragment.append(document.createTextNode(text));
      return;
    }
    const span = document.createElement("span");
    span.className = `tt2-${type}`;
    span.textContent = text;
    fragment.append(span);
  }

  function expression(text) {
    let position = 0;
    for (const match of text.matchAll(tokens)) {
      append(text.slice(position, match.index));
      const token = match[0];
      let type;
      if (token[0] === "'" || token[0] === '"') type = "string";
      else if (token[0] === "#") type = "comment";
      else if (/^\d/.test(token)) type = "number";
      else if (tt2Keywords.has(token.toUpperCase())) type = "keyword";
      else if (/^[A-Z][A-Z0-9_]*$/.test(token)) type = "constant";
      else if (/^[A-Za-z_]/.test(token) && /^\s*\(/.test(text.slice(match.index + token.length))) type = "function";
      else if (/^[=+\-*\/<>!|]/.test(token)) type = "operator";
      append(token, type);
      position = match.index + token.length;
    }
    append(text.slice(position));
  }

  let position = 0;
  while (position < source.length) {
    const curly = source.indexOf("{{", position);
    const angle = source.indexOf("<%", position);
    const square = source.indexOf("[%", position);
    const starts = [curly, angle, square].filter(index => index >= 0);
    if (!starts.length) break;
    const start = Math.min(...starts);
    const open = source.slice(start, start + 2);
    const close = open === "{{" ? "}}" : open === "<%" ? "%>" : "%]";
    let end = start + 2;
    let quote = "";
    let comment = false;
    const blockComment = /^-?#/.test(source.slice(end));
    for (; end < source.length; end++) {
      const char = source[end];
      if (blockComment) {
        if (source.startsWith(close, end)) break;
      } else if (comment) {
        if (char === "\n") comment = false;
        else if (source.startsWith(close, end)) break;
      } else if (quote) {
        if (char === "\\") end++;
        else if (char === quote) quote = "";
      } else if (char === "'" || char === '"') {
        quote = char;
      } else if (char === "#") {
        comment = true;
      } else if (source.startsWith(close, end)) {
        break;
      }
    }
    if (end >= source.length) break;
    append(source.slice(position, start));
    append(open, "delimiter");
    if (blockComment) append(source.slice(start + 2, end), "comment");
    else expression(source.slice(start + 2, end));
    append(close, "delimiter");
    position = end + 2;
  }
  append(source.slice(position));
  code.replaceChildren(fragment);
}

document.querySelectorAll("main pre > code.language-tt2").forEach(highlightTt2);

function resolveCharCode(i, e = false) {
  if (i.type === "keypress") {
    let r = Math.trunc(i.charCode || i.which || 0);
    if (r > 0) return r;
  }
  let t = isAltGraphActive(i);
  if (i.metaKey || (i.ctrlKey && !t) || (i.altKey && !t && !e)) return 0;
  switch (i.key) {
    case "Backspace":
      return 8;
    case "Tab":
      return 9;
    case "Enter":
      return 13;
    default:
      break;
  }
  return i.key.length === 1 ? i.key.charCodeAt(0) : 0;
}
__name(resolveCharCode, "resolveCharCode");

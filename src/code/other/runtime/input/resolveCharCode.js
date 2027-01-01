function resolveCharCode(keyEvent, isMac = false) {
  if (keyEvent.type === "keypress") {
    let charCode = Math.trunc(keyEvent.charCode || keyEvent.which || 0);
    if (charCode > 0) return charCode;
  }
  let altGraphActive = isAltGraphActive(keyEvent);
  if (keyEvent.metaKey || (keyEvent.ctrlKey && !altGraphActive) || (keyEvent.altKey && !altGraphActive && !isMac))
    return 0;
  switch (keyEvent.key) {
    case "Backspace":
      return 8;
    case "Tab":
      return 9;
    case "Enter":
      return 13;
    default:
      break;
  }
  return keyEvent.key?.length === 1 ? keyEvent.key.charCodeAt(0) : 0;
}
__name(resolveCharCode, "resolveCharCode");

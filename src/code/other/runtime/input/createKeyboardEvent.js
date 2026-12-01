function createKeyboardEvent(i, e, t = false) {
  return new FlashKeyboardEvent(
    i,
    true,
    true,
    resolveCharCode(e, t),
    resolveKeyCode(e),
    resolveKeyLocation(e),
    e.ctrlKey,
    e.altKey,
    e.shiftKey,
    t && e.metaKey,
    t ? e.metaKey : e.ctrlKey && !e.altKey && !isAltGraphActive(e),
  );
}
__name(createKeyboardEvent, "createKeyboardEvent");

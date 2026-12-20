function createKeyboardEvent(type, event, isMac = false) {
  return new FlashKeyboardEvent(
    type,
    true,
    true,
    resolveCharCode(event, isMac),
    resolveKeyCode(event),
    resolveKeyLocation(event),
    event.ctrlKey,
    event.altKey,
    event.shiftKey,
    isMac && event.metaKey,
    isMac ? event.metaKey : event.ctrlKey && !event.altKey && !isAltGraphActive(event),
  );
}
__name(createKeyboardEvent, "createKeyboardEvent");

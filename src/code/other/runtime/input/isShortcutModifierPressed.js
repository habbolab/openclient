function isShortcutModifierPressed(
  event,
  isMac = typeof navigator < "u" && /Mac|iPhone|iPad/u.test(navigator.platform),
) {
  return !!(event.ctrlKey || (isMac && event.metaKey));
}
__name(isShortcutModifierPressed, "isShortcutModifierPressed");

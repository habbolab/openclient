function isShortcutModifierPressed(i, e = typeof navigator < "u" && /Mac|iPhone|iPad/u.test(navigator.platform)) {
  return !!(i.ctrlKey || (e && i.metaKey));
}
__name(isShortcutModifierPressed, "isShortcutModifierPressed");

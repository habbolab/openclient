function isMacControlClick(i, e = typeof navigator < "u" && /^Mac/u.test(navigator.platform)) {
  return e && i?.button === 0 && i.ctrlKey === true;
}
__name(isMacControlClick, "isMacControlClick");

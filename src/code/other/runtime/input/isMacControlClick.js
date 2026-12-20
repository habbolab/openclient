function isMacControlClick(event, isMac = typeof navigator < "u" && /^Mac/u.test(navigator.platform)) {
  return isMac && event?.button === 0 && event.ctrlKey === true;
}
__name(isMacControlClick, "isMacControlClick");

function getLocalStorage() {
  try {
    return typeof localStorage > "u" ? null : localStorage;
  } catch {
    return null;
  }
}
__name(getLocalStorage, "getLocalStorage");

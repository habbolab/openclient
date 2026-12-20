var StateCodeTable = class {
  static {
    __name(this, "StateCodeTable");
  }
  static fillTables(codesByName, namesByCode = null) {
    if (
      (codesByName.set("default", WindowState.WINDOW_STATE_DEFAULT),
      codesByName.set("active", WindowState.WINDOW_STATE_ACTIVE),
      codesByName.set("focused", WindowState.WINDOW_STATE_FOCUSED),
      codesByName.set("hovering", WindowState.WINDOW_STATE_HOVERING),
      codesByName.set("selected", WindowState.WINDOW_STATE_SELECTED),
      codesByName.set("pressed", WindowState.WINDOW_STATE_PRESSED),
      codesByName.set("disabled", WindowState.WINDOW_STATE_DISABLED),
      codesByName.set("locked", WindowState.WINDOW_STATE_LOCKED),
      !!namesByCode)
    )
      for (let [name, code] of codesByName.entries()) namesByCode.set(code, name);
  }
};

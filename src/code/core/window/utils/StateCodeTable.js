var StateCodeTable = class {
  static {
    __name(this, "StateCodeTable");
  }
  static fillTables(e, t = null) {
    if (
      (e.set("default", WindowState.WINDOW_STATE_DEFAULT),
      e.set("active", WindowState.WINDOW_STATE_ACTIVE),
      e.set("focused", WindowState.WINDOW_STATE_FOCUSED),
      e.set("hovering", WindowState.WINDOW_STATE_HOVERING),
      e.set("selected", WindowState.WINDOW_STATE_SELECTED),
      e.set("pressed", WindowState.WINDOW_STATE_PRESSED),
      e.set("disabled", WindowState.WINDOW_STATE_DISABLED),
      e.set("locked", WindowState.WINDOW_STATE_LOCKED),
      !!t)
    )
      for (let [r, a] of e.entries()) t.set(a, r);
  }
};

var SelectableController = class extends InteractiveController {
  static {
    __name(this, "SelectableController");
  }
  get selector() {
    if (this._parent != null) {
      let e = this._parent;
      for (; e != null;) {
        if (isSelectorWindow(e)) return e;
        e = e.parent;
      }
    }
    return null;
  }
  get isSelected() {
    return this.testStateFlag(WindowState.WINDOW_STATE_SELECTED);
  }
  set isSelected(e) {
    this.setStateFlag(WindowState.WINDOW_STATE_SELECTED, e);
  }
  update(windowController, windowEvent) {
    if (
      windowEvent.type === WindowEvent.WINDOW_EVENT_ACTIVATED &&
      !isCheckBoxWindow(this) &&
      this._parent != null &&
      !isSelectorWindow(this._parent)
    ) {
      let r = this._parent.parent;
      for (; r != null;) {
        if (isSelectorWindow(r)) {
          let a = WindowEvent.allocate(WindowEvent.WINDOW_EVENT_CHILD_ACTIVATED, this, null);
          r.update(this, a);
          a.recycle();
          break;
        }
        r = r.parent;
      }
    }
    return super.update(windowController, windowEvent);
  }
  select() {
    if (this.getStateFlag(WindowState.WINDOW_STATE_SELECTED)) return true;
    let e = WindowEvent.allocate(WindowEvent.WINDOW_EVENT_SELECT, this, null, true);
    this.update(this, e);
    return e.isDefaultPrevented()
      ? (e.recycle(), false)
      : (e.recycle(),
        this.setStateFlag(WindowState.WINDOW_STATE_SELECTED, true),
        (e = WindowEvent.allocate(WindowEvent.WINDOW_EVENT_SELECTED, this, null)),
        this.update(this, e),
        e.recycle(),
        this.activate(),
        true);
  }
  unselect() {
    if (!this.getStateFlag(WindowState.WINDOW_STATE_SELECTED)) return true;
    let e = WindowEvent.allocate(WindowEvent.WINDOW_EVENT_UNSELECT, this, null, true);
    this.update(this, e);
    return e.isDefaultPrevented()
      ? (e.recycle(), false)
      : (e.recycle(),
        this.setStateFlag(WindowState.WINDOW_STATE_SELECTED, false),
        (e = WindowEvent.allocate(WindowEvent.WINDOW_EVENT_UNSELECTED, this, null)),
        this.update(this, e),
        e.recycle(),
        true);
  }
};

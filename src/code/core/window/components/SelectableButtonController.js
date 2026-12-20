var SelectableButtonController = class extends ButtonController {
  static {
    __name(this, "SelectableButtonController");
  }
  get _selectableSelf() {
    return this;
  }
  get selector() {
    let e = this.parent;
    for (; e != null;) {
      if (isSelectorWindowForSelectableButton(e)) return e;
      e = e.parent;
    }
    return null;
  }
  get isSelected() {
    return this._selectableSelf.testStateFlag(WindowState.WINDOW_STATE_SELECTED);
  }
  set isSelected(e) {
    this._selectableSelf.setStateFlag(WindowState.WINDOW_STATE_SELECTED, e);
  }
  update(windowController, windowEvent) {
    if (
      windowEvent.type === WindowEvent.WINDOW_EVENT_ACTIVATED &&
      this.parent != null &&
      !isSelectorWindowForSelectableButton(this.parent)
    ) {
      let r = this.parent.parent;
      let a = this;
      for (; r != null;) {
        if (isSelectorWindowForSelectableButton(r)) {
          let s = WindowEvent.allocate(WindowEvent.WINDOW_EVENT_CHILD_ACTIVATED, a, null);
          r.update(this, s);
          s.recycle();
          break;
        }
        r = r.parent;
      }
    }
    return super.update(windowController, windowEvent);
  }
  select() {
    if (this._selectableSelf.getStateFlag(WindowState.WINDOW_STATE_SELECTED)) return true;
    let e = this;
    let t = WindowEvent.allocate(WindowEvent.WINDOW_EVENT_SELECT, e, null, true);
    this.update(this, t);
    return t.isDefaultPrevented()
      ? (t.recycle(), false)
      : (t.recycle(),
        this._selectableSelf.setStateFlag(WindowState.WINDOW_STATE_SELECTED, true),
        (t = WindowEvent.allocate(WindowEvent.WINDOW_EVENT_SELECTED, e, null)),
        this.update(this, t),
        t.recycle(),
        true);
  }
  unselect() {
    if (!this._selectableSelf.getStateFlag(WindowState.WINDOW_STATE_SELECTED)) return true;
    let e = this;
    let t = WindowEvent.allocate(WindowEvent.WINDOW_EVENT_UNSELECT, e, null, true);
    this.update(this, t);
    return t.isDefaultPrevented()
      ? (t.recycle(), false)
      : (t.recycle(),
        this._selectableSelf.setStateFlag(WindowState.WINDOW_STATE_SELECTED, false),
        (t = WindowEvent.allocate(WindowEvent.WINDOW_EVENT_UNSELECTED, e, null)),
        this.update(this, t),
        t.recycle(),
        true);
  }
};

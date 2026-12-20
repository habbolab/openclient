var SelectableController = class extends InteractiveController {
  static {
    __name(this, "SelectableController");
  }
  get selector() {
    if (this._parent != null) {
      let ancestor = this._parent;
      for (; ancestor != null;) {
        if (isSelectorWindow(ancestor)) return ancestor;
        ancestor = ancestor.parent;
      }
    }
    return null;
  }
  get isSelected() {
    return this.testStateFlag(WindowState.WINDOW_STATE_SELECTED);
  }
  set isSelected(isSelected) {
    this.setStateFlag(WindowState.WINDOW_STATE_SELECTED, isSelected);
  }
  update(windowController, windowEvent) {
    if (
      windowEvent.type === WindowEvent.WINDOW_EVENT_ACTIVATED &&
      !isCheckBoxWindow(this) &&
      this._parent != null &&
      !isSelectorWindow(this._parent)
    ) {
      let ancestor = this._parent.parent;
      for (; ancestor != null;) {
        if (isSelectorWindow(ancestor)) {
          let activatedEvent = WindowEvent.allocate(WindowEvent.WINDOW_EVENT_CHILD_ACTIVATED, this, null);
          ancestor.update(this, activatedEvent);
          activatedEvent.recycle();
          break;
        }
        ancestor = ancestor.parent;
      }
    }
    return super.update(windowController, windowEvent);
  }
  select() {
    if (this.getStateFlag(WindowState.WINDOW_STATE_SELECTED)) return true;
    let windowEvent = WindowEvent.allocate(WindowEvent.WINDOW_EVENT_SELECT, this, null, true);
    this.update(this, windowEvent);
    return windowEvent.isDefaultPrevented()
      ? (windowEvent.recycle(), false)
      : (windowEvent.recycle(),
        this.setStateFlag(WindowState.WINDOW_STATE_SELECTED, true),
        (windowEvent = WindowEvent.allocate(WindowEvent.WINDOW_EVENT_SELECTED, this, null)),
        this.update(this, windowEvent),
        windowEvent.recycle(),
        this.activate(),
        true);
  }
  unselect() {
    if (!this.getStateFlag(WindowState.WINDOW_STATE_SELECTED)) return true;
    let windowEvent = WindowEvent.allocate(WindowEvent.WINDOW_EVENT_UNSELECT, this, null, true);
    this.update(this, windowEvent);
    return windowEvent.isDefaultPrevented()
      ? (windowEvent.recycle(), false)
      : (windowEvent.recycle(),
        this.setStateFlag(WindowState.WINDOW_STATE_SELECTED, false),
        (windowEvent = WindowEvent.allocate(WindowEvent.WINDOW_EVENT_UNSELECTED, this, null)),
        this.update(this, windowEvent),
        windowEvent.recycle(),
        true);
  }
};

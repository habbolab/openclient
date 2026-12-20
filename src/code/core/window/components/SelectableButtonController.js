var SelectableButtonController = class extends ButtonController {
  static {
    __name(this, "SelectableButtonController");
  }
  get _selectableSelf() {
    return this;
  }
  get selector() {
    let ancestor = this.parent;
    for (; ancestor != null;) {
      if (isSelectorWindowForSelectableButton(ancestor)) return ancestor;
      ancestor = ancestor.parent;
    }
    return null;
  }
  get isSelected() {
    return this._selectableSelf.testStateFlag(WindowState.WINDOW_STATE_SELECTED);
  }
  set isSelected(isSelected) {
    this._selectableSelf.setStateFlag(WindowState.WINDOW_STATE_SELECTED, isSelected);
  }
  update(windowController, windowEvent) {
    if (
      windowEvent.type === WindowEvent.WINDOW_EVENT_ACTIVATED &&
      this.parent != null &&
      !isSelectorWindowForSelectableButton(this.parent)
    ) {
      let ancestor = this.parent.parent;
      let selectable = this;
      for (; ancestor != null;) {
        if (isSelectorWindowForSelectableButton(ancestor)) {
          let activatedEvent = WindowEvent.allocate(WindowEvent.WINDOW_EVENT_CHILD_ACTIVATED, selectable, null);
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
    if (this._selectableSelf.getStateFlag(WindowState.WINDOW_STATE_SELECTED)) return true;
    let selectable = this;
    let windowEvent = WindowEvent.allocate(WindowEvent.WINDOW_EVENT_SELECT, selectable, null, true);
    this.update(this, windowEvent);
    return windowEvent.isDefaultPrevented()
      ? (windowEvent.recycle(), false)
      : (windowEvent.recycle(),
        this._selectableSelf.setStateFlag(WindowState.WINDOW_STATE_SELECTED, true),
        (windowEvent = WindowEvent.allocate(WindowEvent.WINDOW_EVENT_SELECTED, selectable, null)),
        this.update(this, windowEvent),
        windowEvent.recycle(),
        true);
  }
  unselect() {
    if (!this._selectableSelf.getStateFlag(WindowState.WINDOW_STATE_SELECTED)) return true;
    let selectable = this;
    let windowEvent = WindowEvent.allocate(WindowEvent.WINDOW_EVENT_UNSELECT, selectable, null, true);
    this.update(this, windowEvent);
    return windowEvent.isDefaultPrevented()
      ? (windowEvent.recycle(), false)
      : (windowEvent.recycle(),
        this._selectableSelf.setStateFlag(WindowState.WINDOW_STATE_SELECTED, false),
        (windowEvent = WindowEvent.allocate(WindowEvent.WINDOW_EVENT_UNSELECTED, selectable, null)),
        this.update(this, windowEvent),
        windowEvent.recycle(),
        true);
  }
};

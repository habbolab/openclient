var SelectorController = class extends InteractiveController {
  static {
    __name(this, "SelectorController");
  }
  _selected = null;
  _bringSelectedToFront = true;
  get iterator() {
    return new SelectorIterator(this);
  }
  update(windowController, windowEvent) {
    if (windowEvent.type === WindowEvent.WINDOW_EVENT_CHILD_ACTIVATED && isSelectableWindow(windowController)) {
      this.setSelected(windowController);
    }
    return super.update(windowController, windowEvent);
  }
  get numSelectables() {
    return this.numChildren;
  }
  getSelected() {
    return this._selected;
  }
  setSelected(selected) {
    if (selected !== null && selected !== this._selected) {
      if (this._selected !== null && !this._selected.unselect()) return;
      let previousSelected = this._selected;
      this._selected = selected;
      if (this._selected.select()) {
        let childIndex = this.getChildIndex(selected);
        if (childIndex > -1 && this._bringSelectedToFront && childIndex !== this.numChildren - 1) {
          this.setChildIndex(selected, this.numChildren - 1);
        }
      } else {
        this._selected = previousSelected;
        if (this._selected !== null) {
          this._selected.select();
        }
      }
    }
  }
  addSelectable(selectableWindow) {
    return this.addChild(selectableWindow);
  }
  addSelectableAt(selectableWindow, index) {
    return this.addChildAt(selectableWindow, index);
  }
  getSelectableAt(index) {
    return this.getChildAt(index);
  }
  getSelectableByID(id) {
    return this.getChildByID(id);
  }
  getSelectableByTag(tag) {
    return this.getChildByTag(tag);
  }
  getSelectableByName(name) {
    return this.getChildByName(name);
  }
  getSelectableIndex(selectableWindow) {
    return this.getChildIndex(selectableWindow);
  }
  removeSelectable(selectableWindow) {
    let childIndex = this.getChildIndex(selectableWindow);
    return childIndex > -1
      ? (selectableWindow === this._selected &&
          (this.numSelectables > 1
            ? this.setSelected(this.getSelectableAt(childIndex === 0 ? 1 : 0))
            : (this._selected = null)),
        this.removeChild(selectableWindow))
      : null;
  }
};

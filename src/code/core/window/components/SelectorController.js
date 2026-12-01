var SelectorController = class extends InteractiveController {
  static {
    __name(this, "SelectorController");
  }
  _selected = null;
  _bringSelectedToFront = true;
  get iterator() {
    return new SelectorIterator(this);
  }
  update(e, t) {
    if (t.type === WindowEvent.WINDOW_EVENT_CHILD_ACTIVATED && isSelectableWindow(e)) {
      this.setSelected(e);
    }
    return super.update(e, t);
  }
  get numSelectables() {
    return this.numChildren;
  }
  getSelected() {
    return this._selected;
  }
  setSelected(e) {
    if (e !== null && e !== this._selected) {
      if (this._selected !== null && !this._selected.unselect()) return;
      let t = this._selected;
      this._selected = e;
      if (this._selected.select()) {
        let r = this.getChildIndex(e);
        if (r > -1 && this._bringSelectedToFront && r !== this.numChildren - 1) {
          this.setChildIndex(e, this.numChildren - 1);
        }
      } else {
        this._selected = t;
        if (this._selected !== null) {
          this._selected.select();
        }
      }
    }
  }
  addSelectable(e) {
    return this.addChild(e);
  }
  addSelectableAt(e, t) {
    return this.addChildAt(e, t);
  }
  getSelectableAt(e) {
    return this.getChildAt(e);
  }
  getSelectableByID(e) {
    return this.getChildByID(e);
  }
  getSelectableByTag(e) {
    return this.getChildByTag(e);
  }
  getSelectableByName(e) {
    return this.getChildByName(e);
  }
  getSelectableIndex(e) {
    return this.getChildIndex(e);
  }
  removeSelectable(e) {
    let t = this.getChildIndex(e);
    return t > -1
      ? (e === this._selected &&
          (this.numSelectables > 1 ? this.setSelected(this.getSelectableAt(t === 0 ? 1 : 0)) : (this._selected = null)),
        this.removeChild(e))
      : null;
  }
};

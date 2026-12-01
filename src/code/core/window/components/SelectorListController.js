var SelectorListController = class extends SelectorController {
  static {
    __name(this, "SelectorListController");
  }
  _spacing = 0;
  _updatingSelectableRegion = false;
  _vertical = false;
  get spacing() {
    return this._spacing;
  }
  set spacing(e) {
    this._spacing = e;
    this.updateSelectableRegion();
  }
  constructWindow(e, t, r, a, s, o, d, c = null, f = null, l = null, b = 0, _ = "") {
    super.constructWindow(e, t, r, a, s, o, d, c, f, l, b, _);
    this._bringSelectedToFront = false;
  }
  update(e, t) {
    switch (t.type) {
      case WindowEvent.WINDOW_EVENT_CHILD_ADDED:
      case WindowEvent.WINDOW_EVENT_CHILD_RESIZED:
      case WindowEvent.WINDOW_EVENT_CHILD_RELOCATED:
      case WindowEvent.WINDOW_EVENT_CHILD_REMOVED:
        this.updateSelectableRegion();
        break;
    }
    return super.update(e, t);
  }
  updateSelectableRegion() {
    if (this._updatingSelectableRegion) return;
    this._updatingSelectableRegion = true;
    let e = this.numSelectables;
    let t = 0;
    for (let r = 0; r < e; r++) {
      let a = this.getSelectableAt(r);
      if (a !== null) {
        if (this._vertical) {
          a.y = t;
          t += a.height + this._spacing;
        } else {
          a.x = t;
          t += a.width + this._spacing;
        }
      }
    }
    this._updatingSelectableRegion = false;
  }
  get properties() {
    let e = super.properties;
    e.push(this.createProperty(PropertyKeys.ITEM_SPACING, this._spacing));
    e.push(this.createProperty(PropertyKeys.VERTICAL, this._vertical));
    return e;
  }
  set properties(e) {
    for (let t of e)
      switch (t.key) {
        case PropertyKeys.ITEM_SPACING:
          if (t.value !== this._spacing) {
            this.spacing = t.value;
          }
          break;
        case PropertyKeys.VERTICAL:
          if (t.value !== this._vertical) {
            this.vertical = t.value;
          }
          break;
      }
    super.properties = e;
  }
  get vertical() {
    return this._vertical;
  }
  set vertical(e) {
    this._vertical = e;
    this.updateSelectableRegion();
  }
};

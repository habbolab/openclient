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
  set spacing(spacing) {
    this._spacing = spacing;
    this.updateSelectableRegion();
  }
  constructWindow(e, t, r, a, s, o, d, c = null, f = null, l = null, b = 0, _ = "") {
    super.constructWindow(e, t, r, a, s, o, d, c, f, l, b, _);
    this._bringSelectedToFront = false;
  }
  update(windowController, windowEvent) {
    switch (windowEvent.type) {
      case WindowEvent.WINDOW_EVENT_CHILD_ADDED:
      case WindowEvent.WINDOW_EVENT_CHILD_RESIZED:
      case WindowEvent.WINDOW_EVENT_CHILD_RELOCATED:
      case WindowEvent.WINDOW_EVENT_CHILD_REMOVED:
        this.updateSelectableRegion();
        break;
    }
    return super.update(windowController, windowEvent);
  }
  updateSelectableRegion() {
    if (this._updatingSelectableRegion) return;
    this._updatingSelectableRegion = true;
    let numSelectables = this.numSelectables;
    let t = 0;
    for (let i = 0; i < numSelectables; i++) {
      let a = this.getSelectableAt(i);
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
    let properties = super.properties;
    properties.push(this.createProperty(PropertyKeys.ITEM_SPACING, this._spacing));
    properties.push(this.createProperty(PropertyKeys.VERTICAL, this._vertical));
    return properties;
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
  set vertical(vertical) {
    this._vertical = vertical;
    this.updateSelectableRegion();
  }
};

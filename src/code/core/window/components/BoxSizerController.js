var BoxSizerController = class extends ContainerController {
  static {
    __name(this, "BoxSizerController");
  }
  _spacing = 5;
  _paddingHorizontal = 8;
  _paddingVertical = 8;
  _vertical = false;
  _autoRearrange = true;
  update(windowController, windowEvent) {
    switch (windowEvent.type) {
      case WindowEvent.WINDOW_EVENT_CHILD_RELOCATED:
      case WindowEvent.WINDOW_EVENT_CHILD_REMOVED:
      case WindowEvent.WINDOW_EVENT_CHILD_ADDED:
      case WindowEvent.WINDOW_EVENT_CHILD_RESIZED:
      case WindowEvent.WINDOW_EVENT_RESIZED:
      case WindowEvent.WINDOW_EVENT_CHILD_VISIBILITY:
        this.arrangeChildren();
        break;
    }
    return super.update(windowController, windowEvent);
  }
  arrangeChildren() {
    if (!this._autoRearrange) return;
    let e = null;
    let t = this.calculateSpaceForRelatives();
    let relativeValuesSum = this.getRelativeValuesSum();
    if (this._vertical)
      for (let a of this._children ?? []) {
        if (!a.visible) continue;
        a.y = e === null ? this._paddingVertical : e.y + e.height + this._spacing;
        a.x = this._paddingHorizontal;
        let relativeValue = this.getRelativeValue(a);
        if (relativeValue > 0 && relativeValuesSum > 0) {
          a.height = (t * relativeValue) / relativeValuesSum;
        }
        e = a;
      }
    else
      for (let a of this._children ?? []) {
        if (!a.visible) continue;
        a.x = e === null ? this._paddingHorizontal : e.x + e.width + this._spacing;
        a.y = this._paddingVertical;
        let relativeValue = this.getRelativeValue(a);
        if (relativeValue > 0 && relativeValuesSum > 0) {
          a.width = (t * relativeValue) / relativeValuesSum;
        }
        e = a;
      }
  }
  getRelativeValue(windowModel) {
    let t = 0;
    for (let i = 0; i < windowModel.tags.length; i += 1) {
      let a = String(windowModel.tags[i]);
      if (a.indexOf("relative") !== -1) {
        t = Number(a.slice(a.indexOf("(") + 1, a.indexOf(")")));
        if (t < 0 || Number.isNaN(t)) {
          t = 0;
        }
        windowModel.tags.splice(i, 1, `relative(${t})`);
      }
    }
    return t;
  }
  getRelativeValuesSum() {
    let e = 0;
    for (let t of this._children ?? [])
      if (t.visible) {
        e += this.getRelativeValue(t);
      }
    return e;
  }
  calculateSpaceForRelatives() {
    let e = this._vertical ? this.height - this._paddingVertical * 2 : this.width - this._paddingHorizontal * 2;
    for (let t of this._children ?? [])
      if (t.visible) {
        if (this.getRelativeValue(t) === 0) {
          e -= this._vertical ? t.height + this._spacing : t.width + this._spacing;
        } else {
          e -= this._spacing;
        }
      }
    return e + this._spacing;
  }
  get properties() {
    let properties = super.properties;
    properties.push(this.createProperty(PropertyKeys.ITEM_SPACING, this._spacing));
    properties.push(this.createProperty(PropertyKeys.VERTICAL, this._vertical));
    properties.push(this.createProperty(PropertyKeys.PADDING_HORIZONTAL, this._paddingHorizontal));
    properties.push(this.createProperty(PropertyKeys.PADDING_VERTICAL, this._paddingVertical));
    return properties;
  }
  set properties(e) {
    for (let t of e)
      switch (t.key) {
        case PropertyKeys.ITEM_SPACING:
          this._spacing = t.value;
          break;
        case PropertyKeys.PADDING_HORIZONTAL:
          this._paddingHorizontal = t.value;
          break;
        case PropertyKeys.PADDING_VERTICAL:
          this._paddingVertical = t.value;
          break;
        case PropertyKeys.VERTICAL:
          this._vertical = t.value;
          break;
      }
    super.properties = e;
    this.arrangeChildren();
  }
  setHorizontalPadding(paddingHorizontal) {
    this._paddingHorizontal = paddingHorizontal;
    this.arrangeChildren();
  }
  setVerticalPadding(paddingVertical) {
    this._paddingVertical = paddingVertical;
    this.arrangeChildren();
  }
  setSpacing(spacing) {
    this._spacing = spacing;
    this.arrangeChildren();
  }
  setVertical(vertical) {
    this._vertical = vertical;
    this.arrangeChildren();
  }
  setAutoRearrange(autoRearrange) {
    this._autoRearrange = autoRearrange;
    if (autoRearrange) {
      this.arrangeChildren();
    }
  }
  getAutoRearrange() {
    return this._autoRearrange;
  }
};

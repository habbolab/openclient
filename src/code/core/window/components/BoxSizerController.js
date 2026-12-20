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
    let previous = null;
    let spaceForRelatives = this.calculateSpaceForRelatives();
    let relativeValuesSum = this.getRelativeValuesSum();
    if (this._vertical)
      for (let child of this._children ?? []) {
        if (!child.visible) continue;
        child.y = previous === null ? this._paddingVertical : previous.y + previous.height + this._spacing;
        child.x = this._paddingHorizontal;
        let relativeValue = this.getRelativeValue(child);
        if (relativeValue > 0 && relativeValuesSum > 0) {
          child.height = (spaceForRelatives * relativeValue) / relativeValuesSum;
        }
        previous = child;
      }
    else
      for (let child of this._children ?? []) {
        if (!child.visible) continue;
        child.x = previous === null ? this._paddingHorizontal : previous.x + previous.width + this._spacing;
        child.y = this._paddingVertical;
        let relativeValue = this.getRelativeValue(child);
        if (relativeValue > 0 && relativeValuesSum > 0) {
          child.width = (spaceForRelatives * relativeValue) / relativeValuesSum;
        }
        previous = child;
      }
  }
  getRelativeValue(windowModel) {
    let relativeValue = 0;
    for (let i = 0; i < windowModel.tags.length; i += 1) {
      let tag = String(windowModel.tags[i]);
      if (tag.indexOf("relative") !== -1) {
        relativeValue = Number(tag.slice(tag.indexOf("(") + 1, tag.indexOf(")")));
        if (relativeValue < 0 || Number.isNaN(relativeValue)) {
          relativeValue = 0;
        }
        windowModel.tags.splice(i, 1, `relative(${relativeValue})`);
      }
    }
    return relativeValue;
  }
  getRelativeValuesSum() {
    let sum = 0;
    for (let child of this._children ?? [])
      if (child.visible) {
        sum += this.getRelativeValue(child);
      }
    return sum;
  }
  calculateSpaceForRelatives() {
    let space = this._vertical ? this.height - this._paddingVertical * 2 : this.width - this._paddingHorizontal * 2;
    for (let child of this._children ?? [])
      if (child.visible) {
        if (this.getRelativeValue(child) === 0) {
          space -= this._vertical ? child.height + this._spacing : child.width + this._spacing;
        } else {
          space -= this._spacing;
        }
      }
    return space + this._spacing;
  }
  get properties() {
    let properties = super.properties;
    properties.push(this.createProperty(PropertyKeys.ITEM_SPACING, this._spacing));
    properties.push(this.createProperty(PropertyKeys.VERTICAL, this._vertical));
    properties.push(this.createProperty(PropertyKeys.PADDING_HORIZONTAL, this._paddingHorizontal));
    properties.push(this.createProperty(PropertyKeys.PADDING_VERTICAL, this._paddingVertical));
    return properties;
  }
  set properties(properties) {
    for (let property of properties)
      switch (property.key) {
        case PropertyKeys.ITEM_SPACING:
          this._spacing = property.value;
          break;
        case PropertyKeys.PADDING_HORIZONTAL:
          this._paddingHorizontal = property.value;
          break;
        case PropertyKeys.PADDING_VERTICAL:
          this._paddingVertical = property.value;
          break;
        case PropertyKeys.VERTICAL:
          this._vertical = property.value;
          break;
      }
    super.properties = properties;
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

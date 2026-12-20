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
  constructWindow(
    name,
    type,
    style,
    param,
    context,
    rectangle,
    parent,
    procedure = null,
    properties = null,
    tags = null,
    id = 0,
    dynamicStyle = "",
  ) {
    super.constructWindow(
      name,
      type,
      style,
      param,
      context,
      rectangle,
      parent,
      procedure,
      properties,
      tags,
      id,
      dynamicStyle,
    );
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
    let offset = 0;
    for (let i = 0; i < numSelectables; i++) {
      let selectable = this.getSelectableAt(i);
      if (selectable !== null) {
        if (this._vertical) {
          selectable.y = offset;
          offset += selectable.height + this._spacing;
        } else {
          selectable.x = offset;
          offset += selectable.width + this._spacing;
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
  set properties(properties) {
    for (let property of properties)
      switch (property.key) {
        case PropertyKeys.ITEM_SPACING:
          if (property.value !== this._spacing) {
            this.spacing = property.value;
          }
          break;
        case PropertyKeys.VERTICAL:
          if (property.value !== this._vertical) {
            this.vertical = property.value;
          }
          break;
      }
    super.properties = properties;
  }
  get vertical() {
    return this._vertical;
  }
  set vertical(vertical) {
    this._vertical = vertical;
    this.updateSelectableRegion();
  }
};

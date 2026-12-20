var SimpleListViewPreset = class extends WiredUIPreset {
  static {
    __name(this, "SimpleListViewPreset");
  }
  _container;
  _elements;
  _vertical = false;
  _center = false;
  _allChildrenStaticWidth = false;
  _staticWidth = -1;
  constructor(userDefinedRoomEvents, presetManager, wiredStyle) {
    super(userDefinedRoomEvents, presetManager, wiredStyle);
  }
  setupPreset(vertical, elements, center) {
    this._container = vertical
      ? this._presetManager.createLayout("vertical_list_view")
      : this._presetManager.createLayout("horizontal_list_view");
    this._vertical = vertical;
    this._center = center;
    this._container.spacing = vertical
      ? this._presetWiredStyle.genericHorizontalSpacing
      : this._presetWiredStyle.genericVerticalSpacing;
    this._elements = [];
    for (let a of elements) {
      this._elements.push(a);
      this._container.addListItem(a.window);
      a.invisibilityListener = this;
    }
    if (!vertical) {
      this._allChildrenStaticWidth = true;
      this._staticWidth = 0;
      for (let a of this._elements) {
        if (!a.hasStaticWidth()) {
          this._allChildrenStaticWidth = false;
          break;
        }
        this._staticWidth += a.staticWidth;
      }
      if (this._allChildrenStaticWidth && this._elements.length > 1) {
        this._staticWidth += this._container.spacing * (this._elements.length - 1);
      }
      if (this._allChildrenStaticWidth) {
        this._container.width = this._staticWidth;
      }
    }
  }
  onInvisibilityChanged(wiredUIPreset, t) {
    this._container.arrangeListItems();
    this.resize();
  }
  get window() {
    return this._container;
  }
  set spacing(spacing) {
    this._container.spacing = spacing;
  }
  get spacing() {
    return this._container.spacing;
  }
  set minHeight(minHeight) {
    this._container.limits.minHeight = minHeight;
  }
  resizeToWidth(width) {
    super.resizeToWidth(width);
    let visibleCount = 0;
    for (let f of this._elements)
      if (f.visible) {
        visibleCount += 1;
      }
    if (this._vertical) {
      this._container.width = width;
      for (let f of this._elements) f.resizeToWidth(width);
      if (this._center) throw new Error("Centering vertical lists not implemented yet");
      return;
    }
    let totalWidth = this._allChildrenStaticWidth ? this._staticWidth : width;
    let remainingWidth = totalWidth - (visibleCount - 1) * this._container.spacing;
    let flexibleCount = 0;
    for (let f of this._elements)
      if (f.visible) {
        if (f.hasStaticWidth()) {
          remainingWidth -= f.staticWidth;
        } else {
          flexibleCount += 1;
        }
      }
    let flexibleWidth = flexibleCount > 0 ? Math.max(0, Math.trunc(remainingWidth / flexibleCount)) : 0;
    let maxHeight = this._container.limits.minHeight;
    let lastFlexibleElement = null;
    for (let f of this._elements)
      if (f.visible) {
        if (f.hasStaticWidth()) {
          f.resizeToWidth(f.staticWidth);
        } else {
          lastFlexibleElement = f;
          f.resizeToWidth(flexibleWidth);
          remainingWidth -= flexibleWidth;
        }
        if (f.window.height > maxHeight) {
          maxHeight = f.window.height;
        }
      }
    if (remainingWidth > 0 && lastFlexibleElement != null) {
      lastFlexibleElement.resizeToWidth(flexibleWidth + remainingWidth);
      if (lastFlexibleElement.window.height > maxHeight) {
        maxHeight = lastFlexibleElement.window.height;
      }
    }
    if (this._center) for (let f of this._elements) f.window.y = maxHeight / 2 - f.window.height / 2;
    this._container.width = totalWidth;
    this._container.height = maxHeight;
  }
  set backgroundColor(color) {
    this._container.background = true;
    this._container.color = 4278190080 | color;
  }
  get childPresets() {
    return this._elements.slice();
  }
  hasStaticWidth() {
    return this._allChildrenStaticWidth;
  }
  get staticWidth() {
    return this._allChildrenStaticWidth ? this._staticWidth : -1;
  }
  dispose() {
    if (!this.disposed) {
      super.dispose();
      this._container.dispose();
      this._container = null;
      this._elements = null;
    }
  }
};

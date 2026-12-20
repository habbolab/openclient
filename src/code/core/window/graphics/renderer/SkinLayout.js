var SkinLayout = class extends ChildEntityArray {
  static {
    __name(this, "SkinLayout");
  }
  _name;
  _width;
  _height;
  _blendMode;
  _transparent;
  constructor(name, transparent, blendMode) {
    super();
    this._name = name;
    this._width = 0;
    this._height = 0;
    this._blendMode = blendMode;
    this._transparent = transparent;
  }
  get name() {
    return this._name;
  }
  get width() {
    return this._width;
  }
  get height() {
    return this._height;
  }
  get blendMode() {
    return this._blendMode;
  }
  get transparent() {
    return this._transparent;
  }
  dispose() {
    let numChildren = this.numChildren;
    for (let i = 0; i < numChildren; i++) this.removeChildAt(0)?.dispose();
  }
  calculateActualRect(rect) {
    let region;
    let child;
    let numChildren = this.numChildren;
    rect.x = 4294967295;
    rect.y = 4294967295;
    rect.width = 0;
    rect.height = 0;
    for (let i = 0; i < numChildren; i++) {
      child = this.getChildAt(i);
      region = child?.region ?? null;
      if (region != null) {
        rect.x = Math.min(rect.left, region.left);
        rect.y = Math.min(rect.top, region.top);
        rect.width = Math.max(rect.right, region.right) - rect.x;
        rect.height = Math.max(rect.bottom, region.bottom) - rect.y;
      }
    }
  }
  isFixedWidth() {
    let numChildren = this.numChildren;
    if (numChildren === 0) return false;
    for (let i = 0; i < numChildren; i++)
      if (this.getChildAt(i)?.scaleH !== SkinLayoutEntity.SCALE_TYPE_FIXED) return false;
    return true;
  }
  calculateWidth() {
    let width = 0;
    let numChildren = this.numChildren;
    for (let i = 0; i < numChildren; i++) {
      let region = this.getChildAt(i)?.region ?? null;
      if (region != null && region.right > width) {
        width = region.right;
      }
    }
    return width;
  }
  isFixedHeight() {
    let numChildren = this.numChildren;
    if (numChildren === 0) return false;
    for (let i = 0; i < numChildren; i++)
      if (this.getChildAt(i)?.scaleV !== SkinLayoutEntity.SCALE_TYPE_FIXED) return false;
    return true;
  }
  calculateHeight() {
    let height = 0;
    let numChildren = this.numChildren;
    for (let i = 0; i < numChildren; i++) {
      let region = this.getChildAt(i)?.region ?? null;
      if (region != null && region.bottom > height) {
        height = region.bottom;
      }
    }
    return height;
  }
  getDefaultRegion(name, rect) {
    let childByName = this.getChildByName(name);
    if (childByName == null || childByName.region == null) throw new Error(`Entity not found: ${name}!`);
    rect.x = childByName.region.x;
    rect.y = childByName.region.y;
    rect.width = childByName.region.width;
    rect.height = childByName.region.height;
  }
  addChild(unknownICoreWindowUtils3) {
    let entity = unknownICoreWindowUtils3;
    if (entity.region != null) {
      this._width = entity.region.right > this._width ? entity.region.right : this._width;
      this._height = entity.region.bottom > this._height ? entity.region.bottom : this._height;
    }
    return super.addChild(unknownICoreWindowUtils3);
  }
  addChildAt(unknownICoreWindowUtils3, index) {
    let entity = unknownICoreWindowUtils3;
    if (entity.region != null) {
      this._width = entity.region.right > this._width ? entity.region.right : this._width;
      this._height = entity.region.bottom > this._height ? entity.region.bottom : this._height;
    }
    return super.addChildAt(unknownICoreWindowUtils3, index);
  }
  removeChild(unknownICoreWindowUtils3) {
    let removed = super.removeChild(unknownICoreWindowUtils3);
    this._width = this.calculateWidth();
    this._height = this.calculateHeight();
    return removed;
  }
  removeChildAt(index) {
    let removed = super.removeChildAt(index);
    this._width = this.calculateWidth();
    this._height = this.calculateHeight();
    return removed;
  }
};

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
  calculateActualRect(e) {
    let t;
    let r;
    let numChildren = this.numChildren;
    e.x = 4294967295;
    e.y = 4294967295;
    e.width = 0;
    e.height = 0;
    for (let i = 0; i < numChildren; i++) {
      r = this.getChildAt(i);
      t = r?.region ?? null;
      if (t != null) {
        e.x = Math.min(e.left, t.left);
        e.y = Math.min(e.top, t.top);
        e.width = Math.max(e.right, t.right) - e.x;
        e.height = Math.max(e.bottom, t.bottom) - e.y;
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
    let e = 0;
    let numChildren = this.numChildren;
    for (let i = 0; i < numChildren; i++) {
      let region = this.getChildAt(i)?.region ?? null;
      if (region != null && region.right > e) {
        e = region.right;
      }
    }
    return e;
  }
  isFixedHeight() {
    let numChildren = this.numChildren;
    if (numChildren === 0) return false;
    for (let i = 0; i < numChildren; i++)
      if (this.getChildAt(i)?.scaleV !== SkinLayoutEntity.SCALE_TYPE_FIXED) return false;
    return true;
  }
  calculateHeight() {
    let e = 0;
    let numChildren = this.numChildren;
    for (let i = 0; i < numChildren; i++) {
      let region = this.getChildAt(i)?.region ?? null;
      if (region != null && region.bottom > e) {
        e = region.bottom;
      }
    }
    return e;
  }
  getDefaultRegion(e, t) {
    let childByName = this.getChildByName(e);
    if (childByName == null || childByName.region == null) throw new Error(`Entity not found: ${e}!`);
    t.x = childByName.region.x;
    t.y = childByName.region.y;
    t.width = childByName.region.width;
    t.height = childByName.region.height;
  }
  addChild(unknownICoreWindowUtils3) {
    let t = unknownICoreWindowUtils3;
    if (t.region != null) {
      this._width = t.region.right > this._width ? t.region.right : this._width;
      this._height = t.region.bottom > this._height ? t.region.bottom : this._height;
    }
    return super.addChild(unknownICoreWindowUtils3);
  }
  addChildAt(unknownICoreWindowUtils3, t) {
    let r = unknownICoreWindowUtils3;
    if (r.region != null) {
      this._width = r.region.right > this._width ? r.region.right : this._width;
      this._height = r.region.bottom > this._height ? r.region.bottom : this._height;
    }
    return super.addChildAt(unknownICoreWindowUtils3, t);
  }
  removeChild(unknownICoreWindowUtils3) {
    let t = super.removeChild(unknownICoreWindowUtils3);
    this._width = this.calculateWidth();
    this._height = this.calculateHeight();
    return t;
  }
  removeChildAt(e) {
    let t = super.removeChildAt(e);
    this._width = this.calculateWidth();
    this._height = this.calculateHeight();
    return t;
  }
};

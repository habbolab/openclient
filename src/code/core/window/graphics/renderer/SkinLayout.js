var SkinLayout = class extends ChildEntityArray {
  static {
    __name(this, "SkinLayout");
  }
  _name;
  _width;
  _height;
  _blendMode;
  _transparent;
  constructor(e, t, r) {
    super();
    this._name = e;
    this._width = 0;
    this._height = 0;
    this._blendMode = r;
    this._transparent = t;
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
    let e = this.numChildren;
    for (let t = 0; t < e; t++) this.removeChildAt(0)?.dispose();
  }
  calculateActualRect(e) {
    let t;
    let r;
    let a = this.numChildren;
    e.x = 4294967295;
    e.y = 4294967295;
    e.width = 0;
    e.height = 0;
    for (let s = 0; s < a; s++) {
      r = this.getChildAt(s);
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
    let e = this.numChildren;
    if (e === 0) return false;
    for (let t = 0; t < e; t++) if (this.getChildAt(t)?.scaleH !== SkinLayoutEntity.SCALE_TYPE_FIXED) return false;
    return true;
  }
  calculateWidth() {
    let e = 0;
    let t = this.numChildren;
    for (let r = 0; r < t; r++) {
      let a = this.getChildAt(r)?.region ?? null;
      if (a != null && a.right > e) {
        e = a.right;
      }
    }
    return e;
  }
  isFixedHeight() {
    let e = this.numChildren;
    if (e === 0) return false;
    for (let t = 0; t < e; t++) if (this.getChildAt(t)?.scaleV !== SkinLayoutEntity.SCALE_TYPE_FIXED) return false;
    return true;
  }
  calculateHeight() {
    let e = 0;
    let t = this.numChildren;
    for (let r = 0; r < t; r++) {
      let a = this.getChildAt(r)?.region ?? null;
      if (a != null && a.bottom > e) {
        e = a.bottom;
      }
    }
    return e;
  }
  getDefaultRegion(e, t) {
    let r = this.getChildByName(e);
    if (r == null || r.region == null) throw new Error(`Entity not found: ${e}!`);
    t.x = r.region.x;
    t.y = r.region.y;
    t.width = r.region.width;
    t.height = r.region.height;
  }
  addChild(e) {
    let t = e;
    if (t.region != null) {
      this._width = t.region.right > this._width ? t.region.right : this._width;
      this._height = t.region.bottom > this._height ? t.region.bottom : this._height;
    }
    return super.addChild(e);
  }
  addChildAt(e, t) {
    let r = e;
    if (r.region != null) {
      this._width = r.region.right > this._width ? r.region.right : this._width;
      this._height = r.region.bottom > this._height ? r.region.bottom : this._height;
    }
    return super.addChildAt(e, t);
  }
  removeChild(e) {
    let t = super.removeChild(e);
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

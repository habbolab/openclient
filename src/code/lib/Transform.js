var Transform = class {
  static {
    __name(this, "Transform");
  }
  constructor({ matrix: e, observer: t } = {}) {
    this.dirty = true;
    this._matrix = e ?? new Matrix();
    this.observer = t;
    this.position = new ObservablePoint(this, 0, 0);
    this.scale = new ObservablePoint(this, 1, 1);
    this.pivot = new ObservablePoint(this, 0, 0);
    this.skew = new ObservablePoint(this, 0, 0);
    this._rotation = 0;
    this._cx = 1;
    this._sx = 0;
    this._cy = 0;
    this._sy = 1;
  }
  get matrix() {
    let e = this._matrix;
    if (this.dirty) {
      e.a = this._cx * this.scale.x;
      e.b = this._sx * this.scale.x;
      e.c = this._cy * this.scale.y;
      e.d = this._sy * this.scale.y;
      e.tx = this.position.x - (this.pivot.x * e.a + this.pivot.y * e.c);
      e.ty = this.position.y - (this.pivot.x * e.b + this.pivot.y * e.d);
      this.dirty = false;
    }
    return e;
  }
  _onUpdate(e) {
    this.dirty = true;
    if (e === this.skew) {
      this.updateSkew();
    }
    this.observer?._onUpdate(this);
  }
  updateSkew() {
    this._cx = Math.cos(this._rotation + this.skew.y);
    this._sx = Math.sin(this._rotation + this.skew.y);
    this._cy = -Math.sin(this._rotation - this.skew.x);
    this._sy = Math.cos(this._rotation - this.skew.x);
    this.dirty = true;
  }
  toString() {
    return `[pixi.js/math:Transform position=(${this.position.x}, ${this.position.y}) rotation=${this.rotation} scale=(${this.scale.x}, ${this.scale.y}) skew=(${this.skew.x}, ${this.skew.y}) ]`;
  }
  setFromMatrix(e) {
    e.decompose(this);
    this.dirty = true;
  }
  get rotation() {
    return this._rotation;
  }
  set rotation(e) {
    if (this._rotation !== e) {
      this._rotation = e;
      this._onUpdate(this.skew);
    }
  }
};
initViewContainer();
initExtensions();
initExtensions();
initMatrix();
initPoint();
initCanvasUtils();
initGetGlobalMixin();
initMultiplyHexColors();

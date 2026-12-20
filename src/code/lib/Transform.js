var Transform = class {
  static {
    __name(this, "Transform");
  }
  constructor({ matrix, observer } = {}) {
    this.dirty = true;
    this._matrix = matrix ?? new Matrix();
    this.observer = observer;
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
    let matrix = this._matrix;
    if (this.dirty) {
      matrix.a = this._cx * this.scale.x;
      matrix.b = this._sx * this.scale.x;
      matrix.c = this._cy * this.scale.y;
      matrix.d = this._sy * this.scale.y;
      matrix.tx = this.position.x - (this.pivot.x * matrix.a + this.pivot.y * matrix.c);
      matrix.ty = this.position.y - (this.pivot.x * matrix.b + this.pivot.y * matrix.d);
      this.dirty = false;
    }
    return matrix;
  }
  _onUpdate(point) {
    this.dirty = true;
    if (point === this.skew) {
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
  setFromMatrix(matrix) {
    matrix.decompose(this);
    this.dirty = true;
  }
  get rotation() {
    return this._rotation;
  }
  set rotation(rotation) {
    if (this._rotation !== rotation) {
      this._rotation = rotation;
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

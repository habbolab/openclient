var StackedAdditionsBounds = class {
  static {
    __name(this, "StackedAdditionsBounds");
  }
  minX = 0;
  minY = 0;
  maxX = 0;
  maxY = 0;
  _initialized = false;
  get width() {
    return this.maxX - this.minX;
  }
  get height() {
    return this.maxY - this.minY;
  }
  add(e, t, r, a) {
    e |= 0;
    t |= 0;
    r |= 0;
    a |= 0;
    if (!this._initialized) {
      this.minX = e;
      this.minY = t;
      this.maxX = e + r;
      this.maxY = t + a;
      this._initialized = true;
      return;
    }
    this.minX = Math.min(this.minX, e);
    this.minY = Math.min(this.minY, t);
    this.maxX = Math.max(this.maxX, e + r);
    this.maxY = Math.max(this.maxY, t + a);
  }
};

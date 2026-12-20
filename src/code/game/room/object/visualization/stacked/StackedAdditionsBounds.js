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
  add(minX, minY, r, a) {
    minX |= 0;
    minY |= 0;
    r |= 0;
    a |= 0;
    if (!this._initialized) {
      this.minX = minX;
      this.minY = minY;
      this.maxX = minX + r;
      this.maxY = minY + a;
      this._initialized = true;
      return;
    }
    this.minX = Math.min(this.minX, minX);
    this.minY = Math.min(this.minY, minY);
    this.maxX = Math.max(this.maxX, minX + r);
    this.maxY = Math.max(this.maxY, minY + a);
  }
};

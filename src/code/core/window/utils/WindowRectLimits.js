var WindowRectLimits = class WindowRectLimits {
  static {
    __name(this, "WindowRectLimits");
  }
  _minWidth = Number.MIN_SAFE_INTEGER;
  _maxWidth = Number.MAX_SAFE_INTEGER;
  _minHeight = Number.MIN_SAFE_INTEGER;
  _maxHeight = Number.MAX_SAFE_INTEGER;
  _target;
  constructor(e) {
    this._target = e;
  }
  get minWidth() {
    return this._minWidth;
  }
  set minWidth(e) {
    this._minWidth = e;
    if (this._minWidth > Number.MIN_SAFE_INTEGER && !this._target.disposed && this._target.width < this._minWidth) {
      this._target.width = this._minWidth;
    }
  }
  get maxWidth() {
    return this._maxWidth;
  }
  set maxWidth(e) {
    this._maxWidth = e;
    if (this._maxWidth < Number.MAX_SAFE_INTEGER && !this._target.disposed && this._target.width > this._maxWidth) {
      this._target.width = this._maxWidth;
    }
  }
  get minHeight() {
    return this._minHeight;
  }
  set minHeight(e) {
    this._minHeight = e;
    if (this._minHeight > Number.MIN_SAFE_INTEGER && !this._target.disposed && this._target.height < this._minHeight) {
      this._target.height = this._minHeight;
    }
  }
  get maxHeight() {
    return this._maxHeight;
  }
  set maxHeight(e) {
    this._maxHeight = e;
    if (this._maxHeight < Number.MAX_SAFE_INTEGER && !this._target.disposed && this._target.height > this._maxHeight) {
      this._target.height = this._maxHeight;
    }
  }
  get isEmpty() {
    return (
      this._minWidth === Number.MIN_SAFE_INTEGER &&
      this._maxWidth === Number.MAX_SAFE_INTEGER &&
      this._minHeight === Number.MIN_SAFE_INTEGER &&
      this._maxHeight === Number.MAX_SAFE_INTEGER
    );
  }
  setEmpty() {
    this._minWidth = Number.MIN_SAFE_INTEGER;
    this._maxWidth = Number.MAX_SAFE_INTEGER;
    this._minHeight = Number.MIN_SAFE_INTEGER;
    this._maxHeight = Number.MAX_SAFE_INTEGER;
  }
  limit() {
    if (!this.isEmpty) {
      if (this._target.width < this._minWidth) {
        this._target.width = this._minWidth;
      } else {
        if (this._target.width > this._maxWidth) {
          this._target.width = this._maxWidth;
        }
      }
      if (this._target.height < this._minHeight) {
        this._target.height = this._minHeight;
      } else {
        if (this._target.height > this._maxHeight) {
          this._target.height = this._maxHeight;
        }
      }
    }
  }
  assign(e, t, r, a) {
    this._minWidth = e;
    this._maxWidth = t;
    this._minHeight = r;
    this._maxHeight = a;
    this.limit();
  }
  clone(e) {
    let t = new WindowRectLimits(e);
    t._minWidth = this._minWidth;
    t._maxWidth = this._maxWidth;
    t._minHeight = this._minHeight;
    t._maxHeight = this._maxHeight;
    return t;
  }
};

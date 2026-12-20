var WindowRectLimits = class WindowRectLimits {
  static {
    __name(this, "WindowRectLimits");
  }
  _minWidth = Number.MIN_SAFE_INTEGER;
  _maxWidth = Number.MAX_SAFE_INTEGER;
  _minHeight = Number.MIN_SAFE_INTEGER;
  _maxHeight = Number.MAX_SAFE_INTEGER;
  _target;
  constructor(target) {
    this._target = target;
  }
  get minWidth() {
    return this._minWidth;
  }
  set minWidth(minWidth) {
    this._minWidth = minWidth;
    if (this._minWidth > Number.MIN_SAFE_INTEGER && !this._target.disposed && this._target.width < this._minWidth) {
      this._target.width = this._minWidth;
    }
  }
  get maxWidth() {
    return this._maxWidth;
  }
  set maxWidth(maxWidth) {
    this._maxWidth = maxWidth;
    if (this._maxWidth < Number.MAX_SAFE_INTEGER && !this._target.disposed && this._target.width > this._maxWidth) {
      this._target.width = this._maxWidth;
    }
  }
  get minHeight() {
    return this._minHeight;
  }
  set minHeight(minHeight) {
    this._minHeight = minHeight;
    if (this._minHeight > Number.MIN_SAFE_INTEGER && !this._target.disposed && this._target.height < this._minHeight) {
      this._target.height = this._minHeight;
    }
  }
  get maxHeight() {
    return this._maxHeight;
  }
  set maxHeight(maxHeight) {
    this._maxHeight = maxHeight;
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
  assign(minWidth, maxWidth, minHeight, maxHeight) {
    this._minWidth = minWidth;
    this._maxWidth = maxWidth;
    this._minHeight = minHeight;
    this._maxHeight = maxHeight;
    this.limit();
  }
  clone(windowModel) {
    let windowRectLimits = new WindowRectLimits(windowModel);
    windowRectLimits._minWidth = this._minWidth;
    windowRectLimits._maxWidth = this._maxWidth;
    windowRectLimits._minHeight = this._minHeight;
    windowRectLimits._maxHeight = this._maxHeight;
    return windowRectLimits;
  }
};

var WiredWallItemMoveMessageData = class {
  static {
    __name(this, "WiredWallItemMoveMessageData");
  }
  _itemId;
  _isDirectionRight;
  _oldWallX;
  _oldWallY;
  _oldOffsetX;
  _oldOffsetY;
  _newWallX;
  _newWallY;
  _newOffsetX;
  _newOffsetY;
  _animationTime;
  constructor(e, t, r, a, s, o, d, c, f, l, b) {
    this._itemId = e;
    this._isDirectionRight = t;
    this._oldWallX = r;
    this._oldWallY = a;
    this._oldOffsetX = s;
    this._oldOffsetY = o;
    this._newWallX = d;
    this._newWallY = c;
    this._newOffsetX = f;
    this._newOffsetY = l;
    this._animationTime = b;
  }
  get itemId() {
    return this._itemId;
  }
  get isDirectionRight() {
    return this._isDirectionRight;
  }
  get oldWallX() {
    return this._oldWallX;
  }
  get oldWallY() {
    return this._oldWallY;
  }
  get oldOffsetX() {
    return this._oldOffsetX;
  }
  get oldOffsetY() {
    return this._oldOffsetY;
  }
  get newWallX() {
    return this._newWallX;
  }
  get newWallY() {
    return this._newWallY;
  }
  get newOffsetX() {
    return this._newOffsetX;
  }
  get newOffsetY() {
    return this._newOffsetY;
  }
  get animationTime() {
    return this._animationTime;
  }
};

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
  constructor(
    itemId,
    isDirectionRight,
    oldWallX,
    oldWallY,
    oldOffsetX,
    oldOffsetY,
    newWallX,
    newWallY,
    newOffsetX,
    newOffsetY,
    animationTime,
  ) {
    this._itemId = itemId;
    this._isDirectionRight = isDirectionRight;
    this._oldWallX = oldWallX;
    this._oldWallY = oldWallY;
    this._oldOffsetX = oldOffsetX;
    this._oldOffsetY = oldOffsetY;
    this._newWallX = newWallX;
    this._newWallY = newWallY;
    this._newOffsetX = newOffsetX;
    this._newOffsetY = newOffsetY;
    this._animationTime = animationTime;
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

var AnimationItem = class {
  constructor(startX, startY, itemSpeedX, itemSpeedY, texture) {
    this.texture = texture;
    this._startX = Number.isNaN(startX) ? 0 : startX;
    this._startY = Number.isNaN(startY) ? 0 : startY;
    this._itemSpeedX = Number.isNaN(itemSpeedX) ? 0 : itemSpeedX;
    this._itemSpeedY = Number.isNaN(itemSpeedY) ? 0 : itemSpeedY;
  }
  static {
    __name(this, "AnimationItem");
  }
  _startX;
  _startY;
  _itemSpeedX;
  _itemSpeedY;
  dispose() {}
  getPosition(width, height, maxX, maxY, time) {
    let positionX = this._startX;
    let positionY = this._startY;
    if (maxX > 0) {
      positionX += ((this._itemSpeedX / maxX) * time) / 1e3;
    }
    if (maxY > 0) {
      positionY += ((this._itemSpeedY / maxY) * time) / 1e3;
    }
    return new FlashPoint((positionX % 1) * width, (positionY % 1) * height);
  }
};

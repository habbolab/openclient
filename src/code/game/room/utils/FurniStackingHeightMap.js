var FurniStackingHeightMap = class {
  static {
    __name(this, "FurniStackingHeightMap");
  }
  _heightMap;
  _stackingBlocked;
  _isRoomTile;
  _width = 0;
  _height = 0;
  constructor(width, height) {
    this._width = width;
    this._height = height;
    this._heightMap = new Array(width * height).fill(0);
    this._stackingBlocked = new Array(width * height).fill(false);
    this._isRoomTile = new Array(width * height).fill(false);
  }
  get width() {
    return this._width;
  }
  get height() {
    return this._height;
  }
  dispose() {
    this._heightMap = [];
    this._stackingBlocked = [];
    this._isRoomTile = [];
    this._width = 0;
    this._height = 0;
  }
  validPosition(x, y) {
    return x >= 0 && x < this._width && y >= 0 && y < this._height;
  }
  getTileHeight(x, y) {
    return this.validPosition(x, y) ? this._heightMap[y * this._width + x] : 0;
  }
  setTileHeight(x, y, height) {
    if (this.validPosition(x, y)) {
      this._heightMap[y * this._width + x] = height;
    }
  }
  setStackingBlocked(x, y, blocked) {
    if (this.validPosition(x, y)) {
      this._stackingBlocked[y * this._width + x] = blocked;
    }
  }
  setIsRoomTile(x, y, isRoomTile) {
    if (this.validPosition(x, y)) {
      this._isRoomTile[y * this._width + x] = isRoomTile;
    }
  }
  validateLocation(x, y, width, height, ignoreX, ignoreY, ignoreWidth, ignoreHeight, roomTileOnly, tileHeight = -1) {
    if (!this.validPosition(x, y) || !this.validPosition(x + width - 1, y + height - 1)) return false;
    if (ignoreX < 0 || ignoreX >= this._width) {
      ignoreX = 0;
    }
    if (ignoreY < 0 || ignoreY >= this._height) {
      ignoreY = 0;
    }
    ignoreWidth = Math.min(ignoreWidth, this._width - ignoreX);
    ignoreHeight = Math.min(ignoreHeight, this._height - ignoreY);
    if (tileHeight === -1) {
      tileHeight = this.getTileHeight(x, y);
    }
    for (let i = y; i < y + height; i++)
      for (let j = x; j < x + width; j++)
        if (j < ignoreX || j >= ignoreX + ignoreWidth || i < ignoreY || i >= ignoreY + ignoreHeight) {
          let tileIndex = i * this._width + j;
          if (roomTileOnly) {
            if (!this._isRoomTile[tileIndex]) return false;
          } else if (
            this._stackingBlocked[tileIndex] ||
            !this._isRoomTile[tileIndex] ||
            Math.abs(this._heightMap[tileIndex] - tileHeight) > 0.01
          )
            return false;
        }
    return true;
  }
};

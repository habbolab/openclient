var FloorHeightMapMessageParser = class {
  static {
    __name(this, "FloorHeightMapMessageParser");
  }
  _text = "";
  _heightMap = [];
  _width = 0;
  _height = 0;
  _scale = 0;
  _fixedWallsHeight = -1;
  _areaHideData = null;
  _cameraInitX = 0;
  _cameraInitY = 0;
  _cameraInitZ = 0;
  get width() {
    return this._width;
  }
  get height() {
    return this._height;
  }
  get fixedWallsHeight() {
    return this._fixedWallsHeight;
  }
  get scale() {
    return this._scale;
  }
  get areaHideData() {
    return this._areaHideData;
  }
  get cameraInitX() {
    return this._cameraInitX;
  }
  get cameraInitY() {
    return this._cameraInitY;
  }
  get cameraInitZ() {
    return this._cameraInitZ;
  }
  get text() {
    return this._text;
  }
  getTileHeight(x, y) {
    return x < 0 || x >= this.width || y < 0 || y >= this.height
      ? RoomPlaneParser.TILE_BLOCKED
      : (this._heightMap[y]?.[x] ?? RoomPlaneParser.TILE_BLOCKED);
  }
  flush() {
    this._heightMap = [];
    this._width = 0;
    this._height = 0;
    this._text = "";
    this._fixedWallsHeight = -1;
    this._areaHideData = null;
    return true;
  }
  parse(wrapper) {
    if (!wrapper) return false;
    let isSmallScale = wrapper.readBoolean();
    this._fixedWallsHeight = wrapper.readInteger();
    this._text = wrapper.readString();
    let rows = this._text.split("\r");
    let rowCount = rows.length;
    if (rowCount > 0 && rows[rowCount - 1] === "") {
      rowCount--;
    }
    let maxRowLength = 0;
    for (let i = 0; i < rowCount; i++) maxRowLength = Math.max(maxRowLength, rows[i]?.length ?? 0);
    this._heightMap = [];
    for (let i = 0; i < rowCount; i++) {
      let blockedRow = [];
      for (let j = 0; j < maxRowLength; j++) blockedRow.push(RoomPlaneParser.TILE_BLOCKED);
      this._heightMap.push(blockedRow);
    }
    this._width = maxRowLength;
    this._height = rowCount;
    for (let i = 0; i < rowCount; i++) {
      let rowText = rows[i] ?? "";
      let heightRow = this._heightMap[i];
      if (heightRow)
        for (let j = 0; j < rowText.length; j++) {
          let tileChar = rowText.charAt(j);
          if (tileChar !== "x" && tileChar !== "X") {
            let tileHeight = Number.parseInt(tileChar, 36);
            heightRow[j] = Number.isNaN(tileHeight) ? 0 : tileHeight;
          } else heightRow[j] = RoomPlaneParser.TILE_BLOCKED;
        }
    }
    this._scale = isSmallScale ? 32 : 64;
    this._areaHideData = [];
    let count = wrapper.readInteger();
    for (let i = 0; i < count; i++) this._areaHideData.push(new AreaHideMessageData(wrapper));
    this._cameraInitX = wrapper.readInteger();
    this._cameraInitY = wrapper.readInteger();
    this._cameraInitZ = wrapper.readFloat();
    return true;
  }
};

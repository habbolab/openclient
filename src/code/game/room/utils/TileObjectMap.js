var TileObjectMap = class {
  static {
    __name(this, "TileObjectMap");
  }
  _tileObjectMap;
  _width = 0;
  _height = 0;
  constructor(width, height) {
    this._tileObjectMap = new Array(height);
    for (let i = 0; i < height; i++) this._tileObjectMap[i] = new Array(width).fill(null);
    this._width = width;
    this._height = height;
  }
  clear() {
    for (let row of this._tileObjectMap) for (let i = 0; i < this._width; i++) row[i] = null;
  }
  populate(roomObjects) {
    this.clear();
    for (let roomObject of roomObjects) this.addRoomObject(roomObject);
  }
  dispose() {
    this._tileObjectMap = [];
    this._width = 0;
    this._height = 0;
  }
  getObjectIntTile(x, y) {
    x = Math.trunc(x);
    y = Math.trunc(y);
    return x >= 0 && x < this._width && y >= 0 && y < this._height ? this._tileObjectMap[y][x] : null;
  }
  setObjectInTile(x, y, roomObject) {
    if (roomObject.isInitialized()) {
      x = Math.trunc(x);
      y = Math.trunc(y);
      if (x >= 0 && x < this._width && y >= 0 && y < this._height) {
        this._tileObjectMap[y][x] = roomObject;
      }
    }
  }
  addRoomObject(roomObject) {
    let model = roomObject?.getModel();
    if (roomObject == null || model == null || !roomObject.isInitialized()) return;
    let location = roomObject.getLocation();
    if (location == null) return;
    let direction = roomObject.getDirection();
    if (direction == null) return;
    let tileX = Math.trunc(location.x);
    let tileY = Math.trunc(location.y);
    let { width, height } = getObjectTileSize(model);
    let previousWidth = 0;
    let rotation = ((((direction.x + 45) | 0) % 360) / 90) | 0;
    if (rotation === 1 || rotation === 3) {
      previousWidth = width;
      width = height;
      height = previousWidth;
    }
    for (let i = tileY; i < tileY + height; i++)
      for (let j = tileX; j < tileX + width; j++) {
        let objectIntTile = this.getObjectIntTile(j, i);
        if (
          objectIntTile == null ||
          (objectIntTile !== roomObject && (objectIntTile.getLocation()?.z ?? 0) <= location.z)
        ) {
          this.setObjectInTile(j, i, roomObject);
        }
      }
  }
  toString() {
    let output = "";
    for (let i = 0; i < this._height; i++) {
      for (let j = 0; j < this._width; j++) {
        let objectInTile = this._tileObjectMap[i][j];
        output += `${objectInTile != null ? objectInTile.getId() : "x"}	`;
      }
      output += `
`;
    }
    return output;
  }
};

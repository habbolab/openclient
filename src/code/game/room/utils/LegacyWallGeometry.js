var LegacyWallGeometry = class LegacyWallGeometry {
  static {
    __name(this, "LegacyWallGeometry");
  }
  static DIRECTION_LEFT = "l";
  static DIRECTION_RIGHT = "r";
  _previewerDisposed = false;
  _scale = 64;
  _heightMap = [];
  _width = 0;
  _height = 0;
  _floorHeight = 0;
  get disposed() {
    return this._previewerDisposed;
  }
  get scale() {
    return this._scale;
  }
  set scale(scale) {
    this._scale = scale;
  }
  dispose() {
    this.reset();
    this._previewerDisposed = true;
  }
  initialize(width, height, floorHeight) {
    if (width <= this._width && height <= this._height) {
      this._width = width;
      this._height = height;
      this._floorHeight = floorHeight;
      return;
    }
    this.reset();
    for (let i = 0; i < height; i++) {
      let row = [];
      for (let j = 0; j < width; j++) row.push(0);
      this._heightMap.push(row);
    }
    this._width = width;
    this._height = height;
    this._floorHeight = floorHeight;
  }
  reset() {
    this._heightMap = [];
  }
  setTileHeight(x, y, height) {
    if (x < 0 || x >= this._width || y < 0 || y >= this._height) return false;
    let row = this._heightMap[y];
    return row != null ? ((row[x] = height), true) : false;
  }
  getTileHeight(x, y) {
    if (x < 0 || x >= this._width || y < 0 || y >= this._height) return 0;
    let row = this._heightMap[y];
    return row != null ? row[x] : 0;
  }
  getLocation(tileX, tileY, localX, localY, direction) {
    let locationX = Number(tileX);
    let locationY = Number(tileY);
    let locationZ = this.getTileHeight(tileX, tileY);
    if (direction === LegacyWallGeometry.DIRECTION_RIGHT) {
      locationX += localX / (this._scale / 2) - 0.5;
      locationY += 0.5;
      locationZ -= (localY - localX / 2) / (this._scale / 2);
    } else {
      locationY += (this._scale / 2 - localX) / (this._scale / 2) - 0.5;
      locationX += 0.5;
      locationZ -= (localY - (this._scale / 2 - localX) / 2) / (this._scale / 2);
    }
    return new Vector3d(locationX, locationY, locationZ);
  }
  getLocationOldFormat(wallY, wallZ, direction) {
    let column = 0;
    let row = Math.ceil(wallY);
    let rowFraction = row - wallY;
    let wallDistance = 0;
    let tileX = 0;
    let tileY = 0;
    let localX = 0;
    let localY = 0;
    for (column = 0; column < this._width; column++) {
      if (row >= 0 && row < this._height) {
        if (this.getTileHeight(column, row) <= this._floorHeight) {
          tileX = column - 1;
          tileY = row;
          wallDistance = column;
          direction = LegacyWallGeometry.DIRECTION_LEFT;
          break;
        }
        if (this.getTileHeight(column, row + 1) <= this._floorHeight) {
          tileX = column;
          tileY = row;
          wallDistance = tileY - wallY;
          direction = LegacyWallGeometry.DIRECTION_RIGHT;
          break;
        }
      }
      row++;
    }
    localX = (this.scale / 2) * rowFraction;
    let localYOffset = (-wallDistance * this.scale) / 2;
    localYOffset += (((-wallZ * 18) / 32) * this.scale) / 2;
    localY = (this.getTileHeight(tileX, tileY) * this.scale) / 2 + localYOffset;
    if (direction === LegacyWallGeometry.DIRECTION_RIGHT) {
      localY += (rowFraction * this.scale) / 4;
    } else {
      localY += ((1 - rowFraction) * this.scale) / 4;
    }
    return this.getLocation(tileX, tileY, localX, localY, direction);
  }
  getOldLocation(vector3d, direction) {
    if (vector3d == null) return null;
    let tileX = 0;
    let tileY = 0;
    let localX = 0;
    let localY = 0;
    let directionCode = "";
    let tileHeight = 0;
    if (direction === 90) {
      tileX = Math.floor(vector3d.x - 0.5);
      tileY = Math.floor(vector3d.y + 0.5);
      tileHeight = this.getTileHeight(tileX, tileY);
      localX = this._scale / 2 - (vector3d.y - tileY + 0.5) * (this._scale / 2);
      localY = (tileHeight - vector3d.z) * (this._scale / 2) + (this._scale / 2 - localX) / 2;
      directionCode = LegacyWallGeometry.DIRECTION_LEFT;
    } else if (direction === 180) {
      tileX = Math.floor(vector3d.x + 0.5);
      tileY = Math.floor(vector3d.y - 0.5);
      tileHeight = this.getTileHeight(tileX, tileY);
      localX = (vector3d.x + 0.5 - tileX) * (this._scale / 2);
      localY = (tileHeight - vector3d.z) * (this._scale / 2) + localX / 2;
      directionCode = LegacyWallGeometry.DIRECTION_RIGHT;
    } else return null;
    return [tileX, tileY, localX, localY, directionCode];
  }
  getOldLocationString(vector3d, direction) {
    let oldLocation = this.getOldLocation(vector3d, direction);
    if (oldLocation == null) return null;
    let [tileX, tileY, localX, localY, directionCode] = oldLocation;
    return `:w=${Math.trunc(tileX)},${Math.trunc(tileY)} l=${Math.trunc(localX)},${Math.trunc(localY)} ${directionCode}`;
  }
  getDirection(directionCode) {
    return directionCode === LegacyWallGeometry.DIRECTION_RIGHT ? 180 : 90;
  }
  getFloorAltitude(tileX, tileY) {
    let baseHeight = Math.trunc(this.getTileHeight(tileX, tileY));
    let nextHeight = baseHeight + 1;
    return (
      baseHeight +
      (Math.trunc(this.getTileHeight(tileX - 1, tileY - 1)) === nextHeight ||
      Math.trunc(this.getTileHeight(tileX, tileY - 1)) === nextHeight ||
      Math.trunc(this.getTileHeight(tileX + 1, tileY - 1)) === nextHeight ||
      Math.trunc(this.getTileHeight(tileX - 1, tileY)) === nextHeight ||
      Math.trunc(this.getTileHeight(tileX + 1, tileY)) === nextHeight ||
      Math.trunc(this.getTileHeight(tileX - 1, tileY + 1)) === nextHeight ||
      Math.trunc(this.getTileHeight(tileX, tileY + 1)) === nextHeight ||
      Math.trunc(this.getTileHeight(tileX + 1, tileY + 1)) === nextHeight
        ? 0.5
        : 0)
    );
  }
  isRoomTile(tileX, tileY) {
    return (
      tileX >= 0 &&
      tileX < this._width &&
      tileY >= 0 &&
      tileY < this._height &&
      (this._heightMap[tileY]?.[tileX] ?? -1) >= 0
    );
  }
};

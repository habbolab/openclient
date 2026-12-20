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
    for (let e of this._tileObjectMap) for (let i = 0; i < this._width; i++) e[i] = null;
  }
  populate(e) {
    this.clear();
    for (let t of e) this.addRoomObject(t);
  }
  dispose() {
    this._tileObjectMap = [];
    this._width = 0;
    this._height = 0;
  }
  getObjectIntTile(e, t) {
    e = Math.trunc(e);
    t = Math.trunc(t);
    return e >= 0 && e < this._width && t >= 0 && t < this._height ? this._tileObjectMap[t][e] : null;
  }
  setObjectInTile(e, t, roomObject) {
    if (roomObject.isInitialized()) {
      e = Math.trunc(e);
      t = Math.trunc(t);
      if (e >= 0 && e < this._width && t >= 0 && t < this._height) {
        this._tileObjectMap[t][e] = roomObject;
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
    let s = Math.trunc(location.x);
    let o = Math.trunc(location.y);
    let { width: d, height: c } = getObjectTileSize(model);
    let f = 0;
    let l = ((((direction.x + 45) | 0) % 360) / 90) | 0;
    if (l === 1 || l === 3) {
      f = d;
      d = c;
      c = f;
    }
    for (let i = o; i < o + c; i++)
      for (let j = s; j < s + d; j++) {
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
    let e = "";
    for (let i = 0; i < this._height; i++) {
      for (let j = 0; j < this._width; j++) {
        let a = this._tileObjectMap[i][j];
        e += `${a != null ? a.getId() : "x"}	`;
      }
      e += `
`;
    }
    return e;
  }
};

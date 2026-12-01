var TileObjectMap = class {
  static {
    __name(this, "TileObjectMap");
  }
  _tileObjectMap;
  _width = 0;
  _height = 0;
  constructor(e, t) {
    this._tileObjectMap = new Array(t);
    for (let r = 0; r < t; r++) this._tileObjectMap[r] = new Array(e).fill(null);
    this._width = e;
    this._height = t;
  }
  clear() {
    for (let e of this._tileObjectMap) for (let t = 0; t < this._width; t++) e[t] = null;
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
  setObjectInTile(e, t, r) {
    if (r.isInitialized()) {
      e = Math.trunc(e);
      t = Math.trunc(t);
      if (e >= 0 && e < this._width && t >= 0 && t < this._height) {
        this._tileObjectMap[t][e] = r;
      }
    }
  }
  addRoomObject(e) {
    let t = e?.getModel();
    if (e == null || t == null || !e.isInitialized()) return;
    let r = e.getLocation();
    if (r == null) return;
    let a = e.getDirection();
    if (a == null) return;
    let s = Math.trunc(r.x);
    let o = Math.trunc(r.y);
    let { width: d, height: c } = getObjectTileSize(t);
    let f = 0;
    let l = ((((a.x + 45) | 0) % 360) / 90) | 0;
    if (l === 1 || l === 3) {
      f = d;
      d = c;
      c = f;
    }
    for (let b = o; b < o + c; b++)
      for (let _ = s; _ < s + d; _++) {
        let u = this.getObjectIntTile(_, b);
        if (u == null || (u !== e && (u.getLocation()?.z ?? 0) <= r.z)) {
          this.setObjectInTile(_, b, e);
        }
      }
  }
  toString() {
    let e = "";
    for (let t = 0; t < this._height; t++) {
      for (let r = 0; r < this._width; r++) {
        let a = this._tileObjectMap[t][r];
        e += `${a != null ? a.getId() : "x"}	`;
      }
      e += `
`;
    }
    return e;
  }
};

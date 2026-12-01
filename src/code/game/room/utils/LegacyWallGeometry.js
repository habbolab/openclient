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
  set scale(e) {
    this._scale = e;
  }
  dispose() {
    this.reset();
    this._previewerDisposed = true;
  }
  initialize(e, t, r) {
    if (e <= this._width && t <= this._height) {
      this._width = e;
      this._height = t;
      this._floorHeight = r;
      return;
    }
    this.reset();
    for (let a = 0; a < t; a++) {
      let s = [];
      for (let o = 0; o < e; o++) s.push(0);
      this._heightMap.push(s);
    }
    this._width = e;
    this._height = t;
    this._floorHeight = r;
  }
  reset() {
    this._heightMap = [];
  }
  setTileHeight(e, t, r) {
    if (e < 0 || e >= this._width || t < 0 || t >= this._height) return false;
    let a = this._heightMap[t];
    return a != null ? ((a[e] = r), true) : false;
  }
  getTileHeight(e, t) {
    if (e < 0 || e >= this._width || t < 0 || t >= this._height) return 0;
    let r = this._heightMap[t];
    return r != null ? r[e] : 0;
  }
  getLocation(e, t, r, a, s) {
    let o = Number(e);
    let d = Number(t);
    let c = this.getTileHeight(e, t);
    if (s === LegacyWallGeometry.DIRECTION_RIGHT) {
      o += r / (this._scale / 2) - 0.5;
      d += 0.5;
      c -= (a - r / 2) / (this._scale / 2);
    } else {
      d += (this._scale / 2 - r) / (this._scale / 2) - 0.5;
      o += 0.5;
      c -= (a - (this._scale / 2 - r) / 2) / (this._scale / 2);
    }
    return new Vector3d(o, d, c);
  }
  getLocationOldFormat(e, t, r) {
    let a = 0;
    let s = Math.ceil(e);
    let o = s - e;
    let d = 0;
    let c = 0;
    let f = 0;
    let l = 0;
    let b = 0;
    for (a = 0; a < this._width; a++) {
      if (s >= 0 && s < this._height) {
        if (this.getTileHeight(a, s) <= this._floorHeight) {
          c = a - 1;
          f = s;
          d = a;
          r = LegacyWallGeometry.DIRECTION_LEFT;
          break;
        }
        if (this.getTileHeight(a, s + 1) <= this._floorHeight) {
          c = a;
          f = s;
          d = f - e;
          r = LegacyWallGeometry.DIRECTION_RIGHT;
          break;
        }
      }
      s++;
    }
    l = (this.scale / 2) * o;
    let _ = (-d * this.scale) / 2;
    _ += (((-t * 18) / 32) * this.scale) / 2;
    b = (this.getTileHeight(c, f) * this.scale) / 2 + _;
    if (r === LegacyWallGeometry.DIRECTION_RIGHT) {
      b += (o * this.scale) / 4;
    } else {
      b += ((1 - o) * this.scale) / 4;
    }
    return this.getLocation(c, f, l, b, r);
  }
  getOldLocation(e, t) {
    if (e == null) return null;
    let r = 0;
    let a = 0;
    let s = 0;
    let o = 0;
    let d = "";
    let c = 0;
    if (t === 90) {
      r = Math.floor(e.x - 0.5);
      a = Math.floor(e.y + 0.5);
      c = this.getTileHeight(r, a);
      s = this._scale / 2 - (e.y - a + 0.5) * (this._scale / 2);
      o = (c - e.z) * (this._scale / 2) + (this._scale / 2 - s) / 2;
      d = LegacyWallGeometry.DIRECTION_LEFT;
    } else if (t === 180) {
      r = Math.floor(e.x + 0.5);
      a = Math.floor(e.y - 0.5);
      c = this.getTileHeight(r, a);
      s = (e.x + 0.5 - r) * (this._scale / 2);
      o = (c - e.z) * (this._scale / 2) + s / 2;
      d = LegacyWallGeometry.DIRECTION_RIGHT;
    } else return null;
    return [r, a, s, o, d];
  }
  getOldLocationString(e, t) {
    let r = this.getOldLocation(e, t);
    if (r == null) return null;
    let [a, s, o, d, c] = r;
    return `:w=${Math.trunc(a)},${Math.trunc(s)} l=${Math.trunc(o)},${Math.trunc(d)} ${c}`;
  }
  getDirection(e) {
    return e === LegacyWallGeometry.DIRECTION_RIGHT ? 180 : 90;
  }
  getFloorAltitude(e, t) {
    let r = Math.trunc(this.getTileHeight(e, t));
    let a = r + 1;
    return (
      r +
      (Math.trunc(this.getTileHeight(e - 1, t - 1)) === a ||
      Math.trunc(this.getTileHeight(e, t - 1)) === a ||
      Math.trunc(this.getTileHeight(e + 1, t - 1)) === a ||
      Math.trunc(this.getTileHeight(e - 1, t)) === a ||
      Math.trunc(this.getTileHeight(e + 1, t)) === a ||
      Math.trunc(this.getTileHeight(e - 1, t + 1)) === a ||
      Math.trunc(this.getTileHeight(e, t + 1)) === a ||
      Math.trunc(this.getTileHeight(e + 1, t + 1)) === a
        ? 0.5
        : 0)
    );
  }
  isRoomTile(e, t) {
    return e >= 0 && e < this._width && t >= 0 && t < this._height && (this._heightMap[t]?.[e] ?? -1) >= 0;
  }
};

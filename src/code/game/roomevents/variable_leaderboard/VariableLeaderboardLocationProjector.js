var VariableLeaderboardLocationProjector = class {
  static {
    __name(this, "VariableLeaderboardLocationProjector");
  }
  static BASE_GEOMETRY_SCALE = 64;
  static MIN_OFFSET_X = -32;
  static MAX_OFFSET_X = 32;
  static X_AXIS = new Vector3d(1, 0, 0);
  static Y_AXIS = new Vector3d(0, 1, 0);
  static project(e, t, r, a, s, o = -1) {
    if (e == null || r == null || e.getRoomCanvasGeometry(t, o) == null) return null;
    let d = this.projectTileCenter(e, t, r.tileX, r.tileY, a, s, o);
    if (d == null) return null;
    let c = this.getScale(e, t, o);
    d.x += r.offsetX * c;
    d.y -= r.altitude * c;
    return d;
  }
  static getWindowPosition(e, t, r) {
    return e == null ? null : new FlashPoint(e.x - t / 2, e.y - r);
  }
  static getScreenAnchor(e, t, r) {
    return e == null ? null : new FlashPoint(e.x + t / 2, e.y + r);
  }
  static unproject(e, t, r, a, s, o = -1) {
    if (e == null || r == null) return null;
    let d = e.getRoomCanvasGeometry(t, o);
    if (d == null) return null;
    let c = this.getScale(e, t, o);
    if (c === 0) return null;
    let f = e.getRoomCanvasScale(t, o);
    let l = e.getRoomCanvasScreenOffset(t, o);
    if (f === 0 || l == null) return null;
    let b = new FlashPoint((r.x - l.x) / f - a / 2, (r.y - l.y) / f - s / 2);
    let _ = d.getPlanePosition(b, new Vector3d(0, 0, 0), this.X_AXIS, this.Y_AXIS);
    if (_ == null) return null;
    let u = Math.floor(_.x) | 0;
    let p = Math.floor(_.y) | 0;
    let m = this.projectTileCenter(e, t, u, p, a, s, o);
    if (m == null) return null;
    let v = (r.x - m.x) / c;
    let w = Math.round(v) | 0;
    if (w < this.MIN_OFFSET_X || w > this.MAX_OFFSET_X) {
      let C = this.projectTileCenter(e, t, u + 1, p, a, s, o);
      let E = this.projectTileCenter(e, t, u, p + 1, a, s, o);
      if (C == null || E == null) return null;
      let R = (C.x - m.x) / c;
      let k = (E.x - m.x) / c;
      let S = Math.abs(R) >= Math.abs(k);
      let G = S ? R : k;
      if (G === 0) return null;
      let z = Math.round(v / G) | 0;
      if (z === 0) {
        z = v * G > 0 ? 1 : -1;
      }
      if (S) {
        u = (u + z) | 0;
      } else {
        p = (p + z) | 0;
      }
      m = this.projectTileCenter(e, t, u, p, a, s, o);
      if (m == null) return null;
      w = Math.round((r.x - m.x) / c) | 0;
    }
    let I = Math.round((m.y - r.y) / c) | 0;
    return new VariableLeaderboardLocationData(u, p, w, I);
  }
  static projectTileCenter(e, t, r, a, s, o, d) {
    let c = e.getRoomCanvasGeometry(t, d);
    let f = e.getRoomCanvasScreenOffset(t, d);
    if (c == null || f == null) return null;
    let l = c.getScreenPoint(new Vector3d((r | 0) + 0.5, (a | 0) + 0.5, 0));
    if (l == null) return null;
    let b = e.getRoomCanvasScale(t, d);
    l.x = (l.x + s / 2) * b + f.x;
    l.y = (l.y + o / 2) * b + f.y;
    return l;
  }
  static getScale(e, t, r = -1) {
    return (e.getRoomCanvasGeometry(t, r).scale / this.BASE_GEOMETRY_SCALE) * Math.abs(e.getRoomCanvasScale(t, r));
  }
};

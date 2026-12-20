var VariableLeaderboardLocationProjector = class {
  static {
    __name(this, "VariableLeaderboardLocationProjector");
  }
  static BASE_GEOMETRY_SCALE = 64;
  static MIN_OFFSET_X = -32;
  static MAX_OFFSET_X = 32;
  static X_AXIS = new Vector3d(1, 0, 0);
  static Y_AXIS = new Vector3d(0, 1, 0);
  static project(roomEngine, t, variableLeaderboardLocationData, a, s, o = -1) {
    if (roomEngine == null || variableLeaderboardLocationData == null || roomEngine.getRoomCanvasGeometry(t, o) == null)
      return null;
    let d = this.projectTileCenter(
      roomEngine,
      t,
      variableLeaderboardLocationData.tileX,
      variableLeaderboardLocationData.tileY,
      a,
      s,
      o,
    );
    if (d == null) return null;
    let scale = this.getScale(roomEngine, t, o);
    d.x += variableLeaderboardLocationData.offsetX * scale;
    d.y -= variableLeaderboardLocationData.altitude * scale;
    return d;
  }
  static getWindowPosition(e, t, r) {
    return e == null ? null : new FlashPoint(e.x - t / 2, e.y - r);
  }
  static getScreenAnchor(e, t, r) {
    return e == null ? null : new FlashPoint(e.x + t / 2, e.y + r);
  }
  static unproject(roomEngine, t, r, a, s, o = -1) {
    if (roomEngine == null || r == null) return null;
    let roomCanvasGeometry = roomEngine.getRoomCanvasGeometry(t, o);
    if (roomCanvasGeometry == null) return null;
    let scale = this.getScale(roomEngine, t, o);
    if (scale === 0) return null;
    let roomCanvasScale = roomEngine.getRoomCanvasScale(t, o);
    let roomCanvasScreenOffset = roomEngine.getRoomCanvasScreenOffset(t, o);
    if (roomCanvasScale === 0 || roomCanvasScreenOffset == null) return null;
    let flashPoint = new FlashPoint(
      (r.x - roomCanvasScreenOffset.x) / roomCanvasScale - a / 2,
      (r.y - roomCanvasScreenOffset.y) / roomCanvasScale - s / 2,
    );
    let planePosition = roomCanvasGeometry.getPlanePosition(
      flashPoint,
      new Vector3d(0, 0, 0),
      this.X_AXIS,
      this.Y_AXIS,
    );
    if (planePosition == null) return null;
    let u = Math.floor(planePosition.x) | 0;
    let p = Math.floor(planePosition.y) | 0;
    let m = this.projectTileCenter(roomEngine, t, u, p, a, s, o);
    if (m == null) return null;
    let v = (r.x - m.x) / scale;
    let w = Math.round(v) | 0;
    if (w < this.MIN_OFFSET_X || w > this.MAX_OFFSET_X) {
      let C = this.projectTileCenter(roomEngine, t, u + 1, p, a, s, o);
      let W = this.projectTileCenter(roomEngine, t, u, p + 1, a, s, o);
      if (C == null || W == null) return null;
      let T = (C.x - m.x) / scale;
      let k = (W.x - m.x) / scale;
      let S = Math.abs(T) >= Math.abs(k);
      let V = S ? T : k;
      if (V === 0) return null;
      let z = Math.round(v / V) | 0;
      if (z === 0) {
        z = v * V > 0 ? 1 : -1;
      }
      if (S) {
        u = (u + z) | 0;
      } else {
        p = (p + z) | 0;
      }
      m = this.projectTileCenter(roomEngine, t, u, p, a, s, o);
      if (m == null) return null;
      w = Math.round((r.x - m.x) / scale) | 0;
    }
    let I = Math.round((m.y - r.y) / scale) | 0;
    return new VariableLeaderboardLocationData(u, p, w, I);
  }
  static projectTileCenter(roomEngine, t, r, a, s, o, d) {
    let roomCanvasGeometry = roomEngine.getRoomCanvasGeometry(t, d);
    let roomCanvasScreenOffset = roomEngine.getRoomCanvasScreenOffset(t, d);
    if (roomCanvasGeometry == null || roomCanvasScreenOffset == null) return null;
    let screenPoint = roomCanvasGeometry.getScreenPoint(new Vector3d((r | 0) + 0.5, (a | 0) + 0.5, 0));
    if (screenPoint == null) return null;
    let roomCanvasScale = roomEngine.getRoomCanvasScale(t, d);
    screenPoint.x = (screenPoint.x + s / 2) * roomCanvasScale + roomCanvasScreenOffset.x;
    screenPoint.y = (screenPoint.y + o / 2) * roomCanvasScale + roomCanvasScreenOffset.y;
    return screenPoint;
  }
  static getScale(roomEngine, t, r = -1) {
    return (
      (roomEngine.getRoomCanvasGeometry(t, r).scale / this.BASE_GEOMETRY_SCALE) *
      Math.abs(roomEngine.getRoomCanvasScale(t, r))
    );
  }
};

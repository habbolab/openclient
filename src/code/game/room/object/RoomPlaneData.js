var RoomPlaneData = class RoomPlaneData {
  static {
    __name(this, "RoomPlaneData");
  }
  static PLANE_UNDEFINED = 0;
  static PLANE_FLOOR = 1;
  static PLANE_WALL = 2;
  static PLANE_LANDSCAPE = 3;
  static PLANE_BILLBOARD = 4;
  _type = RoomPlaneData.PLANE_UNDEFINED;
  _loc;
  _leftSide;
  _rightSide;
  _normal = null;
  _normalDirection = null;
  _secondaryNormals = [];
  _masks = [];
  constructor(type, t, r, a, s = null) {
    this._loc = new Vector3d();
    this._loc.assign(t);
    this._leftSide = new Vector3d();
    this._leftSide.assign(r);
    this._rightSide = new Vector3d();
    this._rightSide.assign(a);
    this._type = type;
    if (r != null && a != null) {
      let o = Vector3d.crossProduct(r, a);
      if (o != null) {
        this._normal = o;
        let d = 0;
        let c = 0;
        let f = 0;
        if (o.x !== 0 || o.y !== 0) {
          d = 360 + (Math.atan2(o.y, o.x) / Math.PI) * 180;
          if (d >= 360) {
            d -= 360;
          }
          let l = Math.sqrt(o.x * o.x + o.y * o.y);
          c = 360 + (Math.atan2(o.z, l) / Math.PI) * 180;
          if (c >= 360) {
            c -= 360;
          }
        } else c = o.z < 0 ? 90 : 270;
        this._normalDirection = new Vector3d(d, c, f);
      }
    }
    if (s != null && s.length > 0) {
      for (let o of s)
        if (o != null && o.length > 0) {
          let vector3d = new Vector3d();
          vector3d.assign(o);
          vector3d.mul(1 / vector3d.length);
          this._secondaryNormals.push(vector3d);
        }
    }
  }
  get type() {
    return this._type;
  }
  get loc() {
    return this._loc;
  }
  get leftSide() {
    return this._leftSide;
  }
  get rightSide() {
    return this._rightSide;
  }
  get normal() {
    return this._normal;
  }
  get normalDirection() {
    return this._normalDirection;
  }
  get secondaryNormalCount() {
    return this._secondaryNormals.length;
  }
  get maskCount() {
    return this._masks.length;
  }
  getSecondaryNormal(e) {
    if (e < 0 || e >= this.secondaryNormalCount) return null;
    let vector3d = new Vector3d();
    vector3d.assign(this._secondaryNormals[e] ?? null);
    return vector3d;
  }
  addMask(e, t, r, a) {
    this._masks.push(new RoomPlaneMaskData(e, t, r, a));
  }
  getMaskLeftSideLoc(e) {
    return this.getMask(e)?.leftSideLoc ?? -1;
  }
  getMaskRightSideLoc(e) {
    return this.getMask(e)?.rightSideLoc ?? -1;
  }
  getMaskLeftSideLength(e) {
    return this.getMask(e)?.leftSideLength ?? -1;
  }
  getMaskRightSideLength(e) {
    return this.getMask(e)?.rightSideLength ?? -1;
  }
  getMask(e) {
    return e < 0 || e >= this.maskCount ? null : (this._masks[e] ?? null);
  }
};

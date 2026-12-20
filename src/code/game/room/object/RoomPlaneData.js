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
  constructor(type, loc, leftSide, rightSide, secondaryNormals = null) {
    this._loc = new Vector3d();
    this._loc.assign(loc);
    this._leftSide = new Vector3d();
    this._leftSide.assign(leftSide);
    this._rightSide = new Vector3d();
    this._rightSide.assign(rightSide);
    this._type = type;
    if (leftSide != null && rightSide != null) {
      let normal = Vector3d.crossProduct(leftSide, rightSide);
      if (normal != null) {
        this._normal = normal;
        let directionX = 0;
        let directionY = 0;
        let directionZ = 0;
        if (normal.x !== 0 || normal.y !== 0) {
          directionX = 360 + (Math.atan2(normal.y, normal.x) / Math.PI) * 180;
          if (directionX >= 360) {
            directionX -= 360;
          }
          let horizontalLength = Math.sqrt(normal.x * normal.x + normal.y * normal.y);
          directionY = 360 + (Math.atan2(normal.z, horizontalLength) / Math.PI) * 180;
          if (directionY >= 360) {
            directionY -= 360;
          }
        } else directionY = normal.z < 0 ? 90 : 270;
        this._normalDirection = new Vector3d(directionX, directionY, directionZ);
      }
    }
    if (secondaryNormals != null && secondaryNormals.length > 0) {
      for (let secondaryNormal of secondaryNormals)
        if (secondaryNormal != null && secondaryNormal.length > 0) {
          let vector3d = new Vector3d();
          vector3d.assign(secondaryNormal);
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
  getSecondaryNormal(index) {
    if (index < 0 || index >= this.secondaryNormalCount) return null;
    let vector3d = new Vector3d();
    vector3d.assign(this._secondaryNormals[index] ?? null);
    return vector3d;
  }
  addMask(leftSideLoc, rightSideLoc, leftSideLength, rightSideLength) {
    this._masks.push(new RoomPlaneMaskData(leftSideLoc, rightSideLoc, leftSideLength, rightSideLength));
  }
  getMaskLeftSideLoc(index) {
    return this.getMask(index)?.leftSideLoc ?? -1;
  }
  getMaskRightSideLoc(index) {
    return this.getMask(index)?.rightSideLoc ?? -1;
  }
  getMaskLeftSideLength(index) {
    return this.getMask(index)?.leftSideLength ?? -1;
  }
  getMaskRightSideLength(index) {
    return this.getMask(index)?.rightSideLength ?? -1;
  }
  getMask(index) {
    return index < 0 || index >= this.maskCount ? null : (this._masks[index] ?? null);
  }
};

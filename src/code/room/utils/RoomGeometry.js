var RoomGeometry = class RoomGeometry {
  static {
    __name(this, "RoomGeometry");
  }
  static SCALE_ZOOMED_IN = 64;
  static SCALE_ZOOMED_OUT = 32;
  _updateId = 0;
  _x;
  _y;
  _z;
  _directionAxis;
  _location;
  _direction;
  _depth;
  _scale = 1;
  _x_scale = 1;
  _y_scale = 1;
  _z_scale = 1;
  _x_scale_internal = 1;
  _y_scale_internal = 1;
  _z_scale_internal = 1;
  _loc = null;
  _dir = null;
  _clipNear = -500;
  _clipFar = 500;
  _displacements = null;
  constructor(scale, direction, location, depth = null) {
    this.scale = scale;
    this._x = new Vector3d();
    this._y = new Vector3d();
    this._z = new Vector3d();
    this._directionAxis = new Vector3d();
    this._location = new Vector3d();
    this._direction = new Vector3d();
    this._depth = new Vector3d();
    this._x_scale_internal = 1;
    this._y_scale_internal = 1;
    this.x_scale = 1;
    this.y_scale = 1;
    this._z_scale_internal = Math.sqrt(1 / 2) / Math.sqrt(3 / 4);
    this.z_scale = 1;
    this.location = new Vector3d(location.x, location.y, location.z);
    this.direction = new Vector3d(direction.x, direction.y, direction.z);
    if (depth != null) {
      this.setDepthVector(depth);
    } else {
      this.setDepthVector(direction);
    }
    this._displacements = new HabboMap({ dynamicProperties: false });
  }
  get updateId() {
    return this._updateId;
  }
  get scale() {
    return this._scale / Math.sqrt(0.5);
  }
  set scale(scale) {
    if (scale <= 1) {
      scale = 1;
    }
    scale *= Math.sqrt(0.5);
    if (scale !== this._scale) {
      this._scale = scale;
      this._updateId++;
    }
  }
  get directionAxis() {
    return this._directionAxis;
  }
  get location() {
    this._location.assign(this._loc);
    this._location.x *= this._x_scale;
    this._location.y *= this._y_scale;
    this._location.z *= this._z_scale;
    return this._location;
  }
  set location(vector3d) {
    if (vector3d == null) return;
    if (this._loc == null) {
      this._loc = new Vector3d();
    }
    let previousX = this._loc.x;
    let previousY = this._loc.y;
    let previousZ = this._loc.z;
    this._loc.assign(vector3d);
    this._loc.x /= this._x_scale;
    this._loc.y /= this._y_scale;
    this._loc.z /= this._z_scale;
    if (this._loc.x !== previousX || this._loc.y !== previousY || this._loc.z !== previousZ) {
      this._updateId++;
    }
  }
  get direction() {
    return this._direction;
  }
  set direction(vector3d) {
    if (vector3d == null) return;
    if (this._dir == null) {
      this._dir = new Vector3d();
    }
    let previousX = this._dir.x;
    let previousY = this._dir.y;
    let previousZ = this._dir.z;
    this._dir.assign(vector3d);
    this._direction.assign(vector3d);
    if (this._dir.x !== previousX || this._dir.y !== previousY || this._dir.z !== previousZ) {
      this._updateId++;
    }
    let vector3d2 = new Vector3d(0, 1, 0);
    let vector3d3 = new Vector3d(0, 0, 1);
    let xAxis = new Vector3d(1, 0, 0);
    let rotationX = (vector3d.x / 180) * Math.PI;
    let rotationY = (vector3d.y / 180) * Math.PI;
    let rotationZ = (vector3d.z / 180) * Math.PI;
    let cosX = Math.cos(rotationX);
    let sinX = Math.sin(rotationX);
    let tiltedX = Vector3d.sum(Vector3d.product(vector3d2, cosX), Vector3d.product(xAxis, -sinX));
    let baseZ = new Vector3d(vector3d3.x, vector3d3.y, vector3d3.z);
    let tiltedY = Vector3d.sum(Vector3d.product(vector3d2, sinX), Vector3d.product(xAxis, cosX));
    let cosY = Math.cos(rotationY);
    let sinY = Math.sin(rotationY);
    let rolledX = new Vector3d(tiltedX.x, tiltedX.y, tiltedX.z);
    let rolledY = Vector3d.sum(Vector3d.product(baseZ, cosY), Vector3d.product(tiltedY, sinY));
    let rolledZ = Vector3d.sum(Vector3d.product(baseZ, -sinY), Vector3d.product(tiltedY, cosY));
    if (rotationZ !== 0) {
      let cosZ = Math.cos(rotationZ);
      let sinZ = Math.sin(rotationZ);
      let finalX = Vector3d.sum(Vector3d.product(rolledX, cosZ), Vector3d.product(rolledY, sinZ));
      let finalY = Vector3d.sum(Vector3d.product(rolledX, -sinZ), Vector3d.product(rolledY, cosZ));
      let vector3d = new Vector3d(rolledZ.x, rolledZ.y, rolledZ.z);
      this._x.assign(finalX);
      this._y.assign(finalY);
      this._z.assign(vector3d);
      this._directionAxis.assign(this._z);
    } else {
      this._x.assign(rolledX);
      this._y.assign(rolledY);
      this._z.assign(rolledZ);
      this._directionAxis.assign(this._z);
    }
  }
  set x_scale(value) {
    if (this._x_scale !== value * this._x_scale_internal) {
      this._x_scale = value * this._x_scale_internal;
      this._updateId++;
    }
  }
  set y_scale(value) {
    if (this._y_scale !== value * this._y_scale_internal) {
      this._y_scale = value * this._y_scale_internal;
      this._updateId++;
    }
  }
  set z_scale(value) {
    if (this._z_scale !== value * this._z_scale_internal) {
      this._z_scale = value * this._z_scale_internal;
      this._updateId++;
    }
  }
  dispose() {
    this._x = null;
    this._y = null;
    this._z = null;
    this._loc = null;
    this._dir = null;
    this._directionAxis = null;
    this._location = null;
    if (this._displacements != null) {
      this._displacements.dispose();
      this._displacements = null;
    }
  }
  setDisplacement(location, displacement) {
    if (location == null || displacement == null || this._displacements == null) return;
    let key = `${Math.trunc(Math.round(location.x))}_${Math.trunc(Math.round(location.y))}_${Math.trunc(Math.round(location.z))}`;
    this._displacements.remove(key);
    let vector3d = new Vector3d();
    vector3d.assign(displacement);
    this._displacements.add(key, vector3d);
    this._updateId++;
  }
  getDisplacenent(vector3d) {
    if (this._displacements != null && this._displacements.length > 0) {
      let key = `${Math.trunc(Math.round(vector3d.x))}_${Math.trunc(Math.round(vector3d.y))}_${Math.trunc(Math.round(vector3d.z))}`;
      return this._displacements.getValue(key) ?? null;
    }
    return null;
  }
  setDepthVector(vector3d) {
    let vector3d2 = new Vector3d(0, 1, 0);
    let vector3d3 = new Vector3d(0, 0, 1);
    let xAxis = new Vector3d(1, 0, 0);
    let rotationX = (vector3d.x / 180) * Math.PI;
    let rotationY = (vector3d.y / 180) * Math.PI;
    let rotationZ = (vector3d.z / 180) * Math.PI;
    let cosX = Math.cos(rotationX);
    let sinX = Math.sin(rotationX);
    let tiltedX = Vector3d.sum(Vector3d.product(vector3d2, cosX), Vector3d.product(xAxis, -sinX));
    let baseZ = new Vector3d(vector3d3.x, vector3d3.y, vector3d3.z);
    let tiltedY = Vector3d.sum(Vector3d.product(vector3d2, sinX), Vector3d.product(xAxis, cosX));
    let cosY = Math.cos(rotationY);
    let sinY = Math.sin(rotationY);
    let rolledX = new Vector3d(tiltedX.x, tiltedX.y, tiltedX.z);
    let rolledY = Vector3d.sum(Vector3d.product(baseZ, cosY), Vector3d.product(tiltedY, sinY));
    let rolledZ = Vector3d.sum(Vector3d.product(baseZ, -sinY), Vector3d.product(tiltedY, cosY));
    if (rotationZ !== 0) {
      let cosZ = Math.cos(rotationZ);
      let sinZ = Math.sin(rotationZ);
      let finalX = Vector3d.sum(Vector3d.product(rolledX, cosZ), Vector3d.product(rolledY, sinZ));
      let finalY = Vector3d.sum(Vector3d.product(rolledX, -sinZ), Vector3d.product(rolledY, cosZ));
      let vector3d = new Vector3d(rolledZ.x, rolledZ.y, rolledZ.z);
      this._depth.assign(vector3d);
    } else this._depth.assign(rolledZ);
    this._updateId++;
  }
  adjustLocation(vector3d, offset) {
    if (vector3d == null || this._z == null) return;
    let offsetVector = Vector3d.product(this._z, -offset);
    let vector3d2 = new Vector3d(vector3d.x + offsetVector.x, vector3d.y + offsetVector.y, vector3d.z + offsetVector.z);
    this.location = vector3d2;
  }
  getCoordinatePosition(vector3d) {
    if (vector3d == null) return null;
    let projectionX = Vector3d.scalarProjection(vector3d, this._x);
    let projectionY = Vector3d.scalarProjection(vector3d, this._y);
    let projectionZ = Vector3d.scalarProjection(vector3d, this._z);
    return new Vector3d(projectionX, projectionY, projectionZ);
  }
  getScreenPosition(vector3d) {
    let position = Vector3d.dif(vector3d, this._loc);
    position.x *= this._x_scale;
    position.y *= this._y_scale;
    position.z *= this._z_scale;
    let depth = Vector3d.scalarProjection(position, this._depth);
    if (depth < this._clipNear || depth > this._clipFar) return null;
    let screenX = Vector3d.scalarProjection(position, this._x);
    let screenY = -Vector3d.scalarProjection(position, this._y);
    screenX *= this._scale;
    screenY *= this._scale;
    let displacenent = this.getDisplacenent(vector3d);
    if (displacenent != null) {
      position = Vector3d.dif(vector3d, this._loc);
      position.add(displacenent);
      position.x *= this._x_scale;
      position.y *= this._y_scale;
      position.z *= this._z_scale;
      depth = Vector3d.scalarProjection(position, this._depth);
    }
    position.x = screenX;
    position.y = screenY;
    position.z = depth;
    return position;
  }
  getScreenPoint(vector3d) {
    let screenPosition = this.getScreenPosition(vector3d);
    return screenPosition == null ? null : new FlashPoint(screenPosition.x, screenPosition.y);
  }
  getPlanePosition(screenPoint, location, leftSide, rightSide) {
    let screenX = screenPoint.x / this._scale;
    let screenY = -screenPoint.y / this._scale;
    let offset = Vector3d.product(this._x, screenX);
    offset.add(Vector3d.product(this._y, screenY));
    let vector3d = new Vector3d(this._loc.x * this._x_scale, this._loc.y * this._y_scale, this._loc.z * this._z_scale);
    vector3d.add(offset);
    let zAxis = this._z;
    let vector3d2 = new Vector3d(location.x * this._x_scale, location.y * this._y_scale, location.z * this._z_scale);
    let vector3d3 = new Vector3d(leftSide.x * this._x_scale, leftSide.y * this._y_scale, leftSide.z * this._z_scale);
    let scaledRightSide = new Vector3d(
      rightSide.x * this._x_scale,
      rightSide.y * this._y_scale,
      rightSide.z * this._z_scale,
    );
    let planeNormal = Vector3d.crossProduct(vector3d3, scaledRightSide);
    let intersection = new Vector3d();
    intersection.assign(RoomGeometry.getIntersectionVector(vector3d, zAxis, vector3d2, planeNormal));
    if (intersection != null) {
      intersection.sub(vector3d2);
      let planeX = (Vector3d.scalarProjection(intersection, leftSide) / vector3d3.length) * leftSide.length;
      let planeY = (Vector3d.scalarProjection(intersection, rightSide) / scaledRightSide.length) * rightSide.length;
      return new FlashPoint(planeX, planeY);
    }
    return null;
  }
  static getIntersectionVector(origin, direction, planePoint, planeNormal) {
    let dot = Vector3d.dotProduct(direction, planeNormal);
    if (Math.abs(dot) < 1e-5) return null;
    let difference = Vector3d.dif(origin, planePoint);
    let distance = -Vector3d.dotProduct(planeNormal, difference) / dot;
    return Vector3d.sum(origin, Vector3d.product(direction, distance));
  }
  performZoom() {
    if (this.isZoomedIn()) {
      this.scale = RoomGeometry.SCALE_ZOOMED_OUT;
    } else {
      this.scale = RoomGeometry.SCALE_ZOOMED_IN;
    }
  }
  isZoomedIn() {
    return this.scale === RoomGeometry.SCALE_ZOOMED_IN;
  }
  performZoomOut() {
    this.scale = RoomGeometry.SCALE_ZOOMED_OUT;
  }
  performZoomIn() {
    this.scale = RoomGeometry.SCALE_ZOOMED_IN;
  }
};

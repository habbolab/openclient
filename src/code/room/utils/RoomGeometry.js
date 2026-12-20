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
  constructor(scale, t, r, a = null) {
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
    this.location = new Vector3d(r.x, r.y, r.z);
    this.direction = new Vector3d(t.x, t.y, t.z);
    if (a != null) {
      this.setDepthVector(a);
    } else {
      this.setDepthVector(t);
    }
    this._displacements = new HabboMap();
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
    let t = this._loc.x;
    let r = this._loc.y;
    let a = this._loc.z;
    this._loc.assign(vector3d);
    this._loc.x /= this._x_scale;
    this._loc.y /= this._y_scale;
    this._loc.z /= this._z_scale;
    if (this._loc.x !== t || this._loc.y !== r || this._loc.z !== a) {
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
    let t = this._dir.x;
    let r = this._dir.y;
    let a = this._dir.z;
    this._dir.assign(vector3d);
    this._direction.assign(vector3d);
    if (this._dir.x !== t || this._dir.y !== r || this._dir.z !== a) {
      this._updateId++;
    }
    let vector3d2 = new Vector3d(0, 1, 0);
    let vector3d3 = new Vector3d(0, 0, 1);
    let d = new Vector3d(1, 0, 0);
    let c = (vector3d.x / 180) * Math.PI;
    let f = (vector3d.y / 180) * Math.PI;
    let l = (vector3d.z / 180) * Math.PI;
    let b = Math.cos(c);
    let _ = Math.sin(c);
    let u = Vector3d.sum(Vector3d.product(vector3d2, b), Vector3d.product(d, -_));
    let p = new Vector3d(vector3d3.x, vector3d3.y, vector3d3.z);
    let m = Vector3d.sum(Vector3d.product(vector3d2, _), Vector3d.product(d, b));
    let v = Math.cos(f);
    let w = Math.sin(f);
    let I = new Vector3d(u.x, u.y, u.z);
    let C = Vector3d.sum(Vector3d.product(p, v), Vector3d.product(m, w));
    let W = Vector3d.sum(Vector3d.product(p, -w), Vector3d.product(m, v));
    if (l !== 0) {
      let T = Math.cos(l);
      let k = Math.sin(l);
      let S = Vector3d.sum(Vector3d.product(I, T), Vector3d.product(C, k));
      let V = Vector3d.sum(Vector3d.product(I, -k), Vector3d.product(C, T));
      let vector3d = new Vector3d(W.x, W.y, W.z);
      this._x.assign(S);
      this._y.assign(V);
      this._z.assign(vector3d);
      this._directionAxis.assign(this._z);
    } else {
      this._x.assign(I);
      this._y.assign(C);
      this._z.assign(W);
      this._directionAxis.assign(this._z);
    }
  }
  set x_scale(e) {
    if (this._x_scale !== e * this._x_scale_internal) {
      this._x_scale = e * this._x_scale_internal;
      this._updateId++;
    }
  }
  set y_scale(e) {
    if (this._y_scale !== e * this._y_scale_internal) {
      this._y_scale = e * this._y_scale_internal;
      this._updateId++;
    }
  }
  set z_scale(e) {
    if (this._z_scale !== e * this._z_scale_internal) {
      this._z_scale = e * this._z_scale_internal;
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
  setDisplacement(e, t) {
    if (e == null || t == null || this._displacements == null) return;
    let r = `${Math.trunc(Math.round(e.x))}_${Math.trunc(Math.round(e.y))}_${Math.trunc(Math.round(e.z))}`;
    this._displacements.remove(r);
    let vector3d = new Vector3d();
    vector3d.assign(t);
    this._displacements.add(r, vector3d);
    this._updateId++;
  }
  getDisplacenent(vector3d) {
    if (this._displacements != null && this._displacements.length > 0) {
      let t = `${Math.trunc(Math.round(vector3d.x))}_${Math.trunc(Math.round(vector3d.y))}_${Math.trunc(Math.round(vector3d.z))}`;
      return this._displacements.getValue(t) ?? null;
    }
    return null;
  }
  setDepthVector(vector3d) {
    let vector3d2 = new Vector3d(0, 1, 0);
    let vector3d3 = new Vector3d(0, 0, 1);
    let a = new Vector3d(1, 0, 0);
    let s = (vector3d.x / 180) * Math.PI;
    let o = (vector3d.y / 180) * Math.PI;
    let d = (vector3d.z / 180) * Math.PI;
    let c = Math.cos(s);
    let f = Math.sin(s);
    let l = Vector3d.sum(Vector3d.product(vector3d2, c), Vector3d.product(a, -f));
    let b = new Vector3d(vector3d3.x, vector3d3.y, vector3d3.z);
    let _ = Vector3d.sum(Vector3d.product(vector3d2, f), Vector3d.product(a, c));
    let u = Math.cos(o);
    let p = Math.sin(o);
    let m = new Vector3d(l.x, l.y, l.z);
    let v = Vector3d.sum(Vector3d.product(b, u), Vector3d.product(_, p));
    let w = Vector3d.sum(Vector3d.product(b, -p), Vector3d.product(_, u));
    if (d !== 0) {
      let I = Math.cos(d);
      let C = Math.sin(d);
      let W = Vector3d.sum(Vector3d.product(m, I), Vector3d.product(v, C));
      let T = Vector3d.sum(Vector3d.product(m, -C), Vector3d.product(v, I));
      let vector3d = new Vector3d(w.x, w.y, w.z);
      this._depth.assign(vector3d);
    } else this._depth.assign(w);
    this._updateId++;
  }
  adjustLocation(vector3d, t) {
    if (vector3d == null || this._z == null) return;
    let r = Vector3d.product(this._z, -t);
    let vector3d2 = new Vector3d(vector3d.x + r.x, vector3d.y + r.y, vector3d.z + r.z);
    this.location = vector3d2;
  }
  getCoordinatePosition(vector3d) {
    if (vector3d == null) return null;
    let t = Vector3d.scalarProjection(vector3d, this._x);
    let r = Vector3d.scalarProjection(vector3d, this._y);
    let a = Vector3d.scalarProjection(vector3d, this._z);
    return new Vector3d(t, r, a);
  }
  getScreenPosition(vector3d) {
    let t = Vector3d.dif(vector3d, this._loc);
    t.x *= this._x_scale;
    t.y *= this._y_scale;
    t.z *= this._z_scale;
    let r = Vector3d.scalarProjection(t, this._depth);
    if (r < this._clipNear || r > this._clipFar) return null;
    let a = Vector3d.scalarProjection(t, this._x);
    let s = -Vector3d.scalarProjection(t, this._y);
    a *= this._scale;
    s *= this._scale;
    let displacenent = this.getDisplacenent(vector3d);
    if (displacenent != null) {
      t = Vector3d.dif(vector3d, this._loc);
      t.add(displacenent);
      t.x *= this._x_scale;
      t.y *= this._y_scale;
      t.z *= this._z_scale;
      r = Vector3d.scalarProjection(t, this._depth);
    }
    t.x = a;
    t.y = s;
    t.z = r;
    return t;
  }
  getScreenPoint(vector3d) {
    let screenPosition = this.getScreenPosition(vector3d);
    return screenPosition == null ? null : new FlashPoint(screenPosition.x, screenPosition.y);
  }
  getPlanePosition(e, t, r, a) {
    let s = e.x / this._scale;
    let o = -e.y / this._scale;
    let d = Vector3d.product(this._x, s);
    d.add(Vector3d.product(this._y, o));
    let vector3d = new Vector3d(this._loc.x * this._x_scale, this._loc.y * this._y_scale, this._loc.z * this._z_scale);
    vector3d.add(d);
    let f = this._z;
    let vector3d2 = new Vector3d(t.x * this._x_scale, t.y * this._y_scale, t.z * this._z_scale);
    let vector3d3 = new Vector3d(r.x * this._x_scale, r.y * this._y_scale, r.z * this._z_scale);
    let _ = new Vector3d(a.x * this._x_scale, a.y * this._y_scale, a.z * this._z_scale);
    let u = Vector3d.crossProduct(vector3d3, _);
    let p = new Vector3d();
    p.assign(RoomGeometry.getIntersectionVector(vector3d, f, vector3d2, u));
    if (p != null) {
      p.sub(vector3d2);
      let m = (Vector3d.scalarProjection(p, r) / vector3d3.length) * r.length;
      let v = (Vector3d.scalarProjection(p, a) / _.length) * a.length;
      return new FlashPoint(m, v);
    }
    return null;
  }
  static getIntersectionVector(e, t, r, a) {
    let s = Vector3d.dotProduct(t, a);
    if (Math.abs(s) < 1e-5) return null;
    let o = Vector3d.dif(e, r);
    let d = -Vector3d.dotProduct(a, o) / s;
    return Vector3d.sum(e, Vector3d.product(t, d));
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

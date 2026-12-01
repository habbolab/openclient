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
  constructor(e, t, r, a = null) {
    this.scale = e;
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
  set scale(e) {
    if (e <= 1) {
      e = 1;
    }
    e *= Math.sqrt(0.5);
    if (e !== this._scale) {
      this._scale = e;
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
  set location(e) {
    if (e == null) return;
    if (this._loc == null) {
      this._loc = new Vector3d();
    }
    let t = this._loc.x;
    let r = this._loc.y;
    let a = this._loc.z;
    this._loc.assign(e);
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
  set direction(e) {
    if (e == null) return;
    if (this._dir == null) {
      this._dir = new Vector3d();
    }
    let t = this._dir.x;
    let r = this._dir.y;
    let a = this._dir.z;
    this._dir.assign(e);
    this._direction.assign(e);
    if (this._dir.x !== t || this._dir.y !== r || this._dir.z !== a) {
      this._updateId++;
    }
    let s = new Vector3d(0, 1, 0);
    let o = new Vector3d(0, 0, 1);
    let d = new Vector3d(1, 0, 0);
    let c = (e.x / 180) * Math.PI;
    let f = (e.y / 180) * Math.PI;
    let l = (e.z / 180) * Math.PI;
    let b = Math.cos(c);
    let _ = Math.sin(c);
    let u = Vector3d.sum(Vector3d.product(s, b), Vector3d.product(d, -_));
    let p = new Vector3d(o.x, o.y, o.z);
    let m = Vector3d.sum(Vector3d.product(s, _), Vector3d.product(d, b));
    let v = Math.cos(f);
    let w = Math.sin(f);
    let I = new Vector3d(u.x, u.y, u.z);
    let C = Vector3d.sum(Vector3d.product(p, v), Vector3d.product(m, w));
    let E = Vector3d.sum(Vector3d.product(p, -w), Vector3d.product(m, v));
    if (l !== 0) {
      let R = Math.cos(l);
      let k = Math.sin(l);
      let S = Vector3d.sum(Vector3d.product(I, R), Vector3d.product(C, k));
      let G = Vector3d.sum(Vector3d.product(I, -k), Vector3d.product(C, R));
      let z = new Vector3d(E.x, E.y, E.z);
      this._x.assign(S);
      this._y.assign(G);
      this._z.assign(z);
      this._directionAxis.assign(this._z);
    } else {
      this._x.assign(I);
      this._y.assign(C);
      this._z.assign(E);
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
    let a = new Vector3d();
    a.assign(t);
    this._displacements.add(r, a);
    this._updateId++;
  }
  getDisplacenent(e) {
    if (this._displacements != null && this._displacements.length > 0) {
      let t = `${Math.trunc(Math.round(e.x))}_${Math.trunc(Math.round(e.y))}_${Math.trunc(Math.round(e.z))}`;
      return this._displacements.getValue(t) ?? null;
    }
    return null;
  }
  setDepthVector(e) {
    let t = new Vector3d(0, 1, 0);
    let r = new Vector3d(0, 0, 1);
    let a = new Vector3d(1, 0, 0);
    let s = (e.x / 180) * Math.PI;
    let o = (e.y / 180) * Math.PI;
    let d = (e.z / 180) * Math.PI;
    let c = Math.cos(s);
    let f = Math.sin(s);
    let l = Vector3d.sum(Vector3d.product(t, c), Vector3d.product(a, -f));
    let b = new Vector3d(r.x, r.y, r.z);
    let _ = Vector3d.sum(Vector3d.product(t, f), Vector3d.product(a, c));
    let u = Math.cos(o);
    let p = Math.sin(o);
    let m = new Vector3d(l.x, l.y, l.z);
    let v = Vector3d.sum(Vector3d.product(b, u), Vector3d.product(_, p));
    let w = Vector3d.sum(Vector3d.product(b, -p), Vector3d.product(_, u));
    if (d !== 0) {
      let I = Math.cos(d);
      let C = Math.sin(d);
      let E = Vector3d.sum(Vector3d.product(m, I), Vector3d.product(v, C));
      let R = Vector3d.sum(Vector3d.product(m, -C), Vector3d.product(v, I));
      let k = new Vector3d(w.x, w.y, w.z);
      this._depth.assign(k);
    } else this._depth.assign(w);
    this._updateId++;
  }
  adjustLocation(e, t) {
    if (e == null || this._z == null) return;
    let r = Vector3d.product(this._z, -t);
    let a = new Vector3d(e.x + r.x, e.y + r.y, e.z + r.z);
    this.location = a;
  }
  getCoordinatePosition(e) {
    if (e == null) return null;
    let t = Vector3d.scalarProjection(e, this._x);
    let r = Vector3d.scalarProjection(e, this._y);
    let a = Vector3d.scalarProjection(e, this._z);
    return new Vector3d(t, r, a);
  }
  getScreenPosition(e) {
    let t = Vector3d.dif(e, this._loc);
    t.x *= this._x_scale;
    t.y *= this._y_scale;
    t.z *= this._z_scale;
    let r = Vector3d.scalarProjection(t, this._depth);
    if (r < this._clipNear || r > this._clipFar) return null;
    let a = Vector3d.scalarProjection(t, this._x);
    let s = -Vector3d.scalarProjection(t, this._y);
    a *= this._scale;
    s *= this._scale;
    let o = this.getDisplacenent(e);
    if (o != null) {
      t = Vector3d.dif(e, this._loc);
      t.add(o);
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
  getScreenPoint(e) {
    let t = this.getScreenPosition(e);
    return t == null ? null : new FlashPoint(t.x, t.y);
  }
  getPlanePosition(e, t, r, a) {
    let s = e.x / this._scale;
    let o = -e.y / this._scale;
    let d = Vector3d.product(this._x, s);
    d.add(Vector3d.product(this._y, o));
    let c = new Vector3d(this._loc.x * this._x_scale, this._loc.y * this._y_scale, this._loc.z * this._z_scale);
    c.add(d);
    let f = this._z;
    let l = new Vector3d(t.x * this._x_scale, t.y * this._y_scale, t.z * this._z_scale);
    let b = new Vector3d(r.x * this._x_scale, r.y * this._y_scale, r.z * this._z_scale);
    let _ = new Vector3d(a.x * this._x_scale, a.y * this._y_scale, a.z * this._z_scale);
    let u = Vector3d.crossProduct(b, _);
    let p = new Vector3d();
    p.assign(RoomGeometry.getIntersectionVector(c, f, l, u));
    if (p != null) {
      p.sub(l);
      let m = (Vector3d.scalarProjection(p, r) / b.length) * r.length;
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

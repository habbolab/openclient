var RotatingRoomSpriteCanvas = class extends RoomSpriteCanvas {
  static {
    __name(this, "RotatingRoomSpriteCanvas");
  }
  _isShaking = false;
  _rotation = 0;
  _rotationOrigin = null;
  _rotationRodLength = 0;
  _originalDirection = null;
  _originalLocation = null;
  _counter = 0;
  constructor(e, t, r, a, s) {
    super(e, t, r, a, s);
  }
  render(e, t = false) {
    this.doMagic();
    super.render(e, t);
  }
  getRoomGeometry() {
    return this.geometry;
  }
  doMagic() {
    let e = this.getRoomGeometry();
    if (this._rotation !== 0) {
      let t = this._originalDirection;
      if (t == null) return;
      e.direction = new Vector3d(t.x + this._rotation, t.y, t.z);
      let r = e.direction;
      e.setDepthVector(new Vector3d(r.x, r.y, 5));
      if (this._rotationOrigin != null) {
        let a = new Vector3d();
        a.assign(this._rotationOrigin);
        a.x += this._rotationRodLength * Math.cos(((r.x + 180) / 180) * Math.PI) * Math.cos((r.y / 180) * Math.PI);
        a.y += this._rotationRodLength * Math.sin(((r.x + 180) / 180) * Math.PI) * Math.cos((r.y / 180) * Math.PI);
        a.z += this._rotationRodLength * Math.sin((r.y / 180) * Math.PI);
        e.location = a;
        this._originalLocation = new Vector3d();
        this._originalLocation.assign(a);
        this._originalDirection = new Vector3d();
        this._originalDirection.assign(e.direction);
      }
    }
    if (RoomShakingEffect.isVisualizationOn() !== this._isShaking) {
      this.changeShaking();
    }
    if (RoomRotatingEffect.isVisualizationOn()) {
      this.changeRotation();
    }
    if (this._isShaking) {
      this._counter++;
      let t = this._originalDirection;
      let r = Vector3d.sum(
        t,
        new Vector3d(
          Math.sin(((this._counter * 5) / 180) * Math.PI) * 2,
          Math.sin((this._counter / 180) * Math.PI) * 5,
          Math.sin(((this._counter * 10) / 180) * Math.PI) * 2,
        ),
      );
      e.direction = r;
    } else {
      this._counter = 0;
      e.direction = this._originalDirection;
    }
  }
  changeShaking() {
    this._isShaking = !this._isShaking;
    if (this._isShaking) {
      let e = this.getRoomGeometry().direction;
      this._originalDirection = new Vector3d(e.x, e.y, e.z);
    }
  }
  changeRotation() {
    if (this._isShaking) return;
    let e = this.getRoomGeometry();
    if (this._rotation === 0) {
      this._originalLocation = new Vector3d();
      this._originalLocation.assign(e.location);
      this._originalDirection = new Vector3d();
      this._originalDirection.assign(e.direction);
      let t = RoomGeometry.getIntersectionVector(
        e.location,
        e.directionAxis,
        new Vector3d(0, 0, 0),
        new Vector3d(0, 0, 1),
      );
      if (t != null) {
        this._rotationOrigin = new Vector3d(t.x, t.y, t.z);
        this._rotationRodLength = Vector3d.dif(t, e.location).length;
        this._rotation = 1;
      }
      return;
    }
    this._rotation = 0;
    e.location = this._originalLocation;
    e.direction = this._originalDirection;
    if (this._originalDirection != null) {
      e.setDepthVector(new Vector3d(this._originalDirection.x, this._originalDirection.y, 5));
    }
  }
};

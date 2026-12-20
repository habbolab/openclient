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
  constructor(container, canvasId, width, height, scale) {
    super(container, canvasId, width, height, scale);
  }
  render(timestamp, forceRender = false) {
    this.doMagic();
    super.render(timestamp, forceRender);
  }
  getRoomGeometry() {
    return this.geometry;
  }
  doMagic() {
    let roomGeometry = this.getRoomGeometry();
    if (this._rotation !== 0) {
      let originalDirection = this._originalDirection;
      if (originalDirection == null) return;
      roomGeometry.direction = new Vector3d(
        originalDirection.x + this._rotation,
        originalDirection.y,
        originalDirection.z,
      );
      let direction = roomGeometry.direction;
      roomGeometry.setDepthVector(new Vector3d(direction.x, direction.y, 5));
      if (this._rotationOrigin != null) {
        let vector3d = new Vector3d();
        vector3d.assign(this._rotationOrigin);
        vector3d.x +=
          this._rotationRodLength *
          Math.cos(((direction.x + 180) / 180) * Math.PI) *
          Math.cos((direction.y / 180) * Math.PI);
        vector3d.y +=
          this._rotationRodLength *
          Math.sin(((direction.x + 180) / 180) * Math.PI) *
          Math.cos((direction.y / 180) * Math.PI);
        vector3d.z += this._rotationRodLength * Math.sin((direction.y / 180) * Math.PI);
        roomGeometry.location = vector3d;
        this._originalLocation = new Vector3d();
        this._originalLocation.assign(vector3d);
        this._originalDirection = new Vector3d();
        this._originalDirection.assign(roomGeometry.direction);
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
      let originalDirection = this._originalDirection;
      let shakeDirection = Vector3d.sum(
        originalDirection,
        new Vector3d(
          Math.sin(((this._counter * 5) / 180) * Math.PI) * 2,
          Math.sin((this._counter / 180) * Math.PI) * 5,
          Math.sin(((this._counter * 10) / 180) * Math.PI) * 2,
        ),
      );
      roomGeometry.direction = shakeDirection;
    } else {
      this._counter = 0;
      roomGeometry.direction = this._originalDirection;
    }
  }
  changeShaking() {
    this._isShaking = !this._isShaking;
    if (this._isShaking) {
      let direction = this.getRoomGeometry().direction;
      this._originalDirection = new Vector3d(direction.x, direction.y, direction.z);
    }
  }
  changeRotation() {
    if (this._isShaking) return;
    let roomGeometry = this.getRoomGeometry();
    if (this._rotation === 0) {
      this._originalLocation = new Vector3d();
      this._originalLocation.assign(roomGeometry.location);
      this._originalDirection = new Vector3d();
      this._originalDirection.assign(roomGeometry.direction);
      let intersectionVector = RoomGeometry.getIntersectionVector(
        roomGeometry.location,
        roomGeometry.directionAxis,
        new Vector3d(0, 0, 0),
        new Vector3d(0, 0, 1),
      );
      if (intersectionVector != null) {
        this._rotationOrigin = new Vector3d(intersectionVector.x, intersectionVector.y, intersectionVector.z);
        this._rotationRodLength = Vector3d.dif(intersectionVector, roomGeometry.location).length;
        this._rotation = 1;
      }
      return;
    }
    this._rotation = 0;
    roomGeometry.location = this._originalLocation;
    roomGeometry.direction = this._originalDirection;
    if (this._originalDirection != null) {
      roomGeometry.setDepthVector(new Vector3d(this._originalDirection.x, this._originalDirection.y, 5));
    }
  }
};

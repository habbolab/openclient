var SnowWarGameObject = class {
  static {
    __name(this, "SnowWarGameObject");
  }
  _active = false;
  _gameObjectId = -1;
  _isGhost = false;
  _disposed = false;
  constructor(e, t) {
    this._gameObjectId = t ? -e : e;
    this._isGhost = t;
  }
  dispose() {
    this._disposed = true;
  }
  get disposed() {
    return this._disposed;
  }
  get isActive() {
    return this._active;
  }
  set isActive(e) {
    this._active = e;
  }
  get numberOfVariables() {
    return -1;
  }
  getVariable(e) {
    return -1;
  }
  get gameObjectId() {
    return this._gameObjectId;
  }
  set gameObjectId(e) {
    this._gameObjectId = e;
  }
  subturn(e) {}
  get boundingType() {
    return 0;
  }
  get boundingData() {
    return null;
  }
  get location3D() {
    return null;
  }
  get direction360() {
    return null;
  }
  get isGhost() {
    return this._isGhost;
  }
  get ghostObjectId() {
    return -(this._gameObjectId + 1);
  }
  onRemove() {}
  get collisionHeight() {
    return this.boundingData?.[0] ?? 0;
  }
  testSnowBallCollision(e) {
    return (e.location3D?.z ?? 0) < this.collisionHeight && CollisionDetection.testForObjectToObjectCollision(this, e);
  }
  onSnowBallHit(e, t) {}
};

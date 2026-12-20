var SnowWarGameObject = class {
  static {
    __name(this, "SnowWarGameObject");
  }
  _active = false;
  _gameObjectId = -1;
  _isGhost = false;
  _disposed = false;
  constructor(gameObjectId, isGhost) {
    this._gameObjectId = isGhost ? -gameObjectId : gameObjectId;
    this._isGhost = isGhost;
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
  set isActive(active) {
    this._active = active;
  }
  get numberOfVariables() {
    return -1;
  }
  getVariable(variableIndex) {
    return -1;
  }
  get gameObjectId() {
    return this._gameObjectId;
  }
  set gameObjectId(gameObjectId) {
    this._gameObjectId = gameObjectId;
  }
  subturn(synchronizedGameStage) {}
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
  testSnowBallCollision(snowBallGameObject) {
    return (
      (snowBallGameObject.location3D?.z ?? 0) < this.collisionHeight &&
      CollisionDetection.testForObjectToObjectCollision(this, snowBallGameObject)
    );
  }
  onSnowBallHit(snowWarGameStage, snowBallGameObject) {}
};

var SnowballGivingGameObject = class extends SnowWarGameObject {
  static {
    __name(this, "SnowballGivingGameObject");
  }
  _fuseObjectId;
  _snowballCount;
  _currentTile;
  constructor(gameObjectId, snowballCount, currentTile, fuseObjectId) {
    super(gameObjectId, false);
    this._active = true;
    this._snowballCount = snowballCount;
    this._currentTile = currentTile;
    this._fuseObjectId = fuseObjectId;
  }
  dispose() {
    super.dispose();
    this._currentTile = null;
  }
  get direction360() {
    return null;
  }
  get boundingType() {
    return CollisionDetection.BOUNDING_TYPE_CIRCLE;
  }
  get location3D() {
    return this._currentTile?.location ?? null;
  }
  get fuseObjectId() {
    return this._fuseObjectId;
  }
  get snowballCount() {
    return this._snowballCount;
  }
  subturn(synchronizedGameStage) {}
  pickupSnowballs(requestedCount) {
    if (this._snowballCount < requestedCount) {
      requestedCount = this._snowballCount;
    }
    this._snowballCount -= requestedCount;
    this.onSnowballPickup();
    return requestedCount;
  }
  onSnowBallHit(snowWarGameStage, snowBallGameObject) {}
  onSnowballPickup() {}
};

var SnowballGivingGameObject = class extends SnowWarGameObject {
  static {
    __name(this, "SnowballGivingGameObject");
  }
  _fuseObjectId;
  _snowballCount;
  _currentTile;
  constructor(e, snowballCount, currentTile, fuseObjectId) {
    super(e, false);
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
  pickupSnowballs(e) {
    if (this._snowballCount < e) {
      e = this._snowballCount;
    }
    this._snowballCount -= e;
    this.onSnowballPickup();
    return e;
  }
  onSnowBallHit(snowWarGameStage, snowBallGameObject) {}
  onSnowballPickup() {}
};

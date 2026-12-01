var SnowballGivingGameObject = class extends SnowWarGameObject {
  static {
    __name(this, "SnowballGivingGameObject");
  }
  _fuseObjectId;
  _snowballCount;
  _currentTile;
  constructor(e, t, r, a) {
    super(e, false);
    this._active = true;
    this._snowballCount = t;
    this._currentTile = r;
    this._fuseObjectId = a;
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
  subturn(e) {}
  pickupSnowballs(e) {
    if (this._snowballCount < e) {
      e = this._snowballCount;
    }
    this._snowballCount -= e;
    this.onSnowballPickup();
    return e;
  }
  onSnowBallHit(e, t) {}
  onSnowballPickup() {}
};

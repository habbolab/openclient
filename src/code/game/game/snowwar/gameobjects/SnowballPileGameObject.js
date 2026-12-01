var SnowballPileGameObject = class SnowballPileGameObject extends SnowballGivingGameObject {
  static {
    __name(this, "SnowballPileGameObject");
  }
  static BOUNDING_DATA_PER_SNOWBALL = 100;
  _boundingData;
  _maxSnowballs;
  constructor(e, t) {
    super(
      e.id,
      e.snowballCount,
      t.getTileAt(Tile.convertToTileX(e.locationX3D), Tile.convertToTileY(e.locationY3D)),
      e.fuseObjectId,
    );
    this._maxSnowballs = e.maxSnowballs;
    if (this._snowballCount > 0) {
      t.addGameObjectToTile(this);
    }
    this._boundingData = [this._snowballCount * SnowballPileGameObject.BOUNDING_DATA_PER_SNOWBALL];
  }
  get numberOfVariables() {
    return SnowballPileGameObjectData.NUMBER_OF_VARIABLES;
  }
  getVariable(e) {
    switch (e) {
      case 0:
        return SnowWarGameObjectData.OBJECT_TYPE_SNOWBALL_PILE;
      case 1:
        return this._gameObjectId;
      case 2:
        return this._currentTile.location.x;
      case 3:
        return this._currentTile.location.y;
      case 4:
        return this._maxSnowballs;
      case 5:
        return this._snowballCount;
      case 6:
        return this._fuseObjectId;
      default:
        throw new Error(`No such variable:${String(e)}`);
    }
  }
  get boundingData() {
    return this._boundingData;
  }
  onSnowballPickup() {
    this._boundingData = [this._snowballCount * SnowballPileGameObject.BOUNDING_DATA_PER_SNOWBALL];
    if (this._snowballCount <= 0) {
      this._currentTile?.removeGameObject();
    }
  }
  get maxSnowballs() {
    return this._maxSnowballs;
  }
};

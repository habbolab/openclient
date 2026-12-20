var TreeGameObject = class TreeGameObject extends SnowWarGameObject {
  static {
    __name(this, "TreeGameObject");
  }
  static NO_BOUNDING_DATA = [0];
  static BOUNDING_DATA = [Tile.TILE_WIDTH - SnowBallGameObject.BOUNDING_DATA[0] - 1];
  _fuseObjectId;
  _tile;
  _direction8;
  _direction360;
  _height;
  _maxHits;
  _hits;
  constructor(treeGameObjectData, snowWarGameStage) {
    super(treeGameObjectData.id, false);
    this.isActive = true;
    this._tile = snowWarGameStage.getTileAt(
      Tile.convertToTileX(treeGameObjectData.locationX3D),
      Tile.convertToTileY(treeGameObjectData.locationY3D),
    );
    this._direction8 = Direction8.getDirection8(treeGameObjectData.direction);
    this._direction360 = new Direction360(Direction360.direction8ToDirection360Value(this._direction8));
    this._fuseObjectId = treeGameObjectData.fuseObjectId;
    this._height = treeGameObjectData.height;
    this._hits = treeGameObjectData.hits;
    this._maxHits = treeGameObjectData.maxHits;
    if (this._hits < this._maxHits) {
      snowWarGameStage.addGameObjectToTile(this);
    }
    this._tile.addToHeight(-this._height);
    this._tile.blocked = true;
  }
  get numberOfVariables() {
    return TreeGameObjectData.NUMBER_OF_VARIABLES;
  }
  getVariable(variableIndex) {
    switch (variableIndex) {
      case 0:
        return SnowWarGameObjectData.OBJECT_TYPE_TREE;
      case 1:
        return this.gameObjectId;
      case 2:
        return this._tile.location.x;
      case 3:
        return this._tile.location.y;
      case 4:
        return this._direction8.intValue();
      case 5:
        return this._height;
      case 6:
        return this._fuseObjectId;
      case 7:
        return this._maxHits;
      case 8:
        return this._hits;
      default:
        throw new Error(`No such variable:${String(variableIndex)}`);
    }
  }
  get boundingType() {
    return CollisionDetection.BOUNDING_TYPE_CIRCLE;
  }
  subturn(synchronizedGameStage) {}
  get boundingData() {
    return this._hits < this._maxHits ? TreeGameObject.BOUNDING_DATA : TreeGameObject.NO_BOUNDING_DATA;
  }
  get location3D() {
    return this._tile.location;
  }
  get direction360() {
    return this._direction360;
  }
  onSnowBallHit(snowWarGameStage, snowBallGameObject) {
    if (this._hits < this._maxHits) {
      this._hits++;
    }
    if (this._hits >= this._maxHits) {
      this._tile.removeGameObject();
    }
  }
  get maxHits() {
    return this._maxHits;
  }
  get hits() {
    return this._hits;
  }
  get fuseObjectId() {
    return this._fuseObjectId;
  }
  get collisionHeight() {
    return this._height;
  }
};

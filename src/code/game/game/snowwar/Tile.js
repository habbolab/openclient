var Tile = class Tile extends AbstractAStarNode {
  static {
    __name(this, "Tile");
  }
  static TILE_WIDTH = 3200;
  static TILE_HALFWIDTH = JavaMathUtil.javaDiv(Tile.TILE_WIDTH / 2);
  static TILE_ONEANDHALFWIDTH = Tile.TILE_WIDTH + Tile.TILE_HALFWIDTH;
  static TILE_DIAGONAL_LENGTH = Math.trunc(
    Math.sqrt(Tile.TILE_WIDTH * Tile.TILE_WIDTH + Tile.TILE_WIDTH * Tile.TILE_WIDTH),
  );
  _location;
  _neighbouringTiles = [];
  _gameObject = null;
  _fuseLocation;
  _fuseObjects = [];
  _blocked = false;
  _height = 0;
  constructor(e, t) {
    super();
    this._fuseLocation = [e, t, 0];
    this._location = new Location3D(e * Tile.TILE_WIDTH, t * Tile.TILE_WIDTH, 0);
  }
  dispose() {
    super.dispose();
    this._location?.dispose();
    this._location = null;
    this._neighbouringTiles = [];
    this._gameObject = null;
    this._fuseLocation = [];
    this._fuseObjects = [];
    this._blocked = false;
  }
  get fuseObjects() {
    return this._fuseObjects;
  }
  addFuseObject(fuseObjectData) {
    this.fuseObjects.push(fuseObjectData);
    this.addToHeight(fuseObjectData.height);
  }
  addToHeight(e) {
    this._height += e;
    if (this._height < 0) {
      this._height = 0;
    }
  }
  get fuseLocation() {
    return this._fuseLocation;
  }
  get location() {
    return this._location;
  }
  locationIsInTileRange(location3D) {
    let t = this._location.x - location3D.x;
    if (t < 0) {
      t = -t;
    }
    let r = this._location.y - location3D.y;
    if (r < 0) {
      r = -r;
    }
    return t < Tile.TILE_HALFWIDTH && r < Tile.TILE_HALFWIDTH;
  }
  linkTile(tile, direction8) {
    this.createLinkToTile(tile, direction8);
    tile.createLinkToTile(this, direction8.oppositeDirection());
  }
  createLinkToTile(tile, direction8) {
    this._neighbouringTiles[direction8.intValue()] = tile;
  }
  getTileInDirection(direction8) {
    return this._neighbouringTiles[direction8.intValue()] ?? null;
  }
  canMoveTo(gameObject) {
    let t =
      gameObject != null &&
      this.occupyingHuman != null &&
      gameObject.isGhost &&
      this.occupyingHuman.ghostObjectId === gameObject.gameObjectId;
    let r = false;
    if (this.fuseObjects.length === 1) {
      r = !this.fuseObjects[0].canStandOn;
    } else {
      if (this.fuseObjects.length > 1) {
        r = true;
      }
    }
    return !r && (this._gameObject == null || t) && !this._blocked;
  }
  addGameObject(gameObject) {
    let t = false;
    if (this._gameObject == null) {
      this._gameObject = gameObject;
      t = true;
    }
    return t;
  }
  removeGameObject() {
    let e = null;
    if (this._gameObject != null) {
      e = this._gameObject;
      this._gameObject = null;
    }
    return e;
  }
  get gameObject() {
    return this._gameObject;
  }
  get occupyingHuman() {
    return this._gameObject instanceof HumanGameObject ? this._gameObject : null;
  }
  removeOccupyingHuman() {
    let occupyingHuman = this.occupyingHuman;
    if (occupyingHuman != null) {
      this._gameObject = null;
    }
    return occupyingHuman;
  }
  distanceTo(iaStarNode) {
    let t = iaStarNode;
    return this._location.distanceTo(t.location);
  }
  directionTo(iaStarNode) {
    let t = iaStarNode;
    return this._location.directionTo(t.location);
  }
  getNodeAt(direction8) {
    return this._neighbouringTiles[direction8.intValue()] ?? null;
  }
  directionIsBlocked(direction8, gameObject) {
    return this.canMoveTo(gameObject);
  }
  getPathCost(direction8, gameObject) {
    return direction8.isDiagonal() ? Tile.TILE_WIDTH : Tile.TILE_DIAGONAL_LENGTH;
  }
  get height() {
    return this._height;
  }
  toString() {
    return ` X:${String(this._location?.x)} Y:${String(this._location?.y)} Z:${String(this._location?.z)}`;
  }
  static convertToTileX(e) {
    return JavaMathUtil.javaDiv((e + Tile.TILE_HALFWIDTH) / Tile.TILE_WIDTH);
  }
  static convertToTileY(e) {
    return JavaMathUtil.javaDiv((e + Tile.TILE_HALFWIDTH) / Tile.TILE_WIDTH);
  }
  static convertFromTileX(e) {
    return e * Tile.TILE_WIDTH;
  }
  static convertFromTileY(e) {
    return e * Tile.TILE_WIDTH;
  }
  set blocked(blocked) {
    this._blocked = blocked;
  }
};

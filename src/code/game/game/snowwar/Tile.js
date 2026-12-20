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
  constructor(tileX, tileY) {
    super();
    this._fuseLocation = [tileX, tileY, 0];
    this._location = new Location3D(tileX * Tile.TILE_WIDTH, tileY * Tile.TILE_WIDTH, 0);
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
  addToHeight(heightDelta) {
    this._height += heightDelta;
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
    let deltaX = this._location.x - location3D.x;
    if (deltaX < 0) {
      deltaX = -deltaX;
    }
    let deltaY = this._location.y - location3D.y;
    if (deltaY < 0) {
      deltaY = -deltaY;
    }
    return deltaX < Tile.TILE_HALFWIDTH && deltaY < Tile.TILE_HALFWIDTH;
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
    let isGhostOfOccupant =
      gameObject != null &&
      this.occupyingHuman != null &&
      gameObject.isGhost &&
      this.occupyingHuman.ghostObjectId === gameObject.gameObjectId;
    let blockedByFuseObject = false;
    if (this.fuseObjects.length === 1) {
      blockedByFuseObject = !this.fuseObjects[0].canStandOn;
    } else {
      if (this.fuseObjects.length > 1) {
        blockedByFuseObject = true;
      }
    }
    return !blockedByFuseObject && (this._gameObject == null || isGhostOfOccupant) && !this._blocked;
  }
  addGameObject(gameObject) {
    let added = false;
    if (this._gameObject == null) {
      this._gameObject = gameObject;
      added = true;
    }
    return added;
  }
  removeGameObject() {
    let removedGameObject = null;
    if (this._gameObject != null) {
      removedGameObject = this._gameObject;
      this._gameObject = null;
    }
    return removedGameObject;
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
    let tile = iaStarNode;
    return this._location.distanceTo(tile.location);
  }
  directionTo(iaStarNode) {
    let tile = iaStarNode;
    return this._location.directionTo(tile.location);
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
  static convertToTileX(worldX) {
    return JavaMathUtil.javaDiv((worldX + Tile.TILE_HALFWIDTH) / Tile.TILE_WIDTH);
  }
  static convertToTileY(worldY) {
    return JavaMathUtil.javaDiv((worldY + Tile.TILE_HALFWIDTH) / Tile.TILE_WIDTH);
  }
  static convertFromTileX(tileX) {
    return tileX * Tile.TILE_WIDTH;
  }
  static convertFromTileY(tileY) {
    return tileY * Tile.TILE_WIDTH;
  }
  set blocked(blocked) {
    this._blocked = blocked;
  }
};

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
  addFuseObject(e) {
    this.fuseObjects.push(e);
    this.addToHeight(e.height);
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
  locationIsInTileRange(e) {
    let t = this._location.x - e.x;
    if (t < 0) {
      t = -t;
    }
    let r = this._location.y - e.y;
    if (r < 0) {
      r = -r;
    }
    return t < Tile.TILE_HALFWIDTH && r < Tile.TILE_HALFWIDTH;
  }
  linkTile(e, t) {
    this.createLinkToTile(e, t);
    e.createLinkToTile(this, t.oppositeDirection());
  }
  createLinkToTile(e, t) {
    this._neighbouringTiles[t.intValue()] = e;
  }
  getTileInDirection(e) {
    return this._neighbouringTiles[e.intValue()] ?? null;
  }
  canMoveTo(e) {
    let t =
      e != null && this.occupyingHuman != null && e.isGhost && this.occupyingHuman.ghostObjectId === e.gameObjectId;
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
  addGameObject(e) {
    let t = false;
    if (this._gameObject == null) {
      this._gameObject = e;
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
    let e = this.occupyingHuman;
    if (e != null) {
      this._gameObject = null;
    }
    return e;
  }
  distanceTo(e) {
    let t = e;
    return this._location.distanceTo(t.location);
  }
  directionTo(e) {
    let t = e;
    return this._location.directionTo(t.location);
  }
  getNodeAt(e) {
    return this._neighbouringTiles[e.intValue()] ?? null;
  }
  directionIsBlocked(e, t) {
    return this.canMoveTo(t);
  }
  getPathCost(e, t) {
    return e.isDiagonal() ? Tile.TILE_WIDTH : Tile.TILE_DIAGONAL_LENGTH;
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
  set blocked(e) {
    this._blocked = e;
  }
};

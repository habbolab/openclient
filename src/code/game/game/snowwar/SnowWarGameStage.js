var SnowWarGameStage = class SnowWarGameStage extends SynchronizedGameStage {
  static {
    __name(this, "SnowWarGameStage");
  }
  static SCREEN_CENTER_TILE_X = 25;
  static SCREEN_CENTER_TILE_Y = 25;
  static INFINITE_HEIGHT = 1e5;
  _tiles = [];
  _defeatedBotIds = new Set();
  _snowmanTileBlocked = false;
  blockSnowmanTile(e, t) {
    if (!this._snowmanTileBlocked) {
      e.blocked = true;
      e.addToHeight(-t);
      this._snowmanTileBlocked = true;
    }
  }
  get snowmanObjective() {
    for (let e of this.getGameObjects()) if (e instanceof SnowmanObjectiveGameObject) return e;
    return null;
  }
  onBotDefeated(event) {
    if (!(!event.isActive || !event.isDefeatedBot || this._defeatedBotIds.has(event.gameObjectId))) {
      this._defeatedBotIds.add(event.gameObjectId);
      event.onRemove();
      for (let t of this.getGameObjects())
        if (t instanceof SnowBallGameObject && t.throwingHuman === event) {
          this.putGameObjectOnDeleteList(t);
        }
      this.snowmanObjective?.onBotDefeated();
    }
  }
  removeDefeatedBots() {
    for (let e of this.getGameObjects())
      if (e instanceof HumanGameObject && e.isDefeatedBot) {
        this.putGameObjectOnDeleteList(e);
      }
    this._defeatedBotIds.clear();
  }
  subturn() {
    super.subturn();
    this.snowmanObjective?.resolveOutcome();
  }
  removeAllGameObjects() {
    super.removeAllGameObjects();
    this._defeatedBotIds.clear();
  }
  dispose() {
    super.dispose();
    if (this._tiles.length > 0)
      for (let i = 0; i < this._tiles.length; i++)
        for (let j = 0; j < this._tiles[0].length; j++) this._tiles[i][j]?.dispose();
    this._tiles = [];
    this._defeatedBotIds.clear();
  }
  initialize(synchronizedGameArena, gameLevelData) {
    super.initialize(synchronizedGameArena, gameLevelData);
    if (this._gameObjects != null) {
      this.linkTiles(gameLevelData);
      this.addFuseObjectsAndHeights(gameLevelData.fuseObjects);
    }
  }
  addFuseObjectsAndHeights(e) {
    for (let t of e) {
      let r = this.getTileAt(t.x, t.y);
      if (r != null) {
        r.addFuseObject(t);
        this.checkAndAdjustNeighbouringTiles(t);
      }
    }
  }
  checkAndAdjustNeighbouringTiles(fuseObjectData) {
    let direction = fuseObjectData.direction;
    let r = fuseObjectData.xDimension;
    let a = fuseObjectData.yDimension;
    if (direction === Direction8.E.intValue() || direction === Direction8.W.intValue()) {
      let s = r;
      r = a;
      a = s;
    }
    for (let i = 1; i < r; i++) {
      let o = this.getTileAt(fuseObjectData.x + i, fuseObjectData.y);
      if (o != null) {
        o.addToHeight(fuseObjectData.height);
        if (!fuseObjectData.canStandOn) {
          o.blocked = true;
        }
      }
    }
    for (let i = 1; i < a; i++) {
      let o = this.getTileAt(fuseObjectData.x, fuseObjectData.y + i);
      if (o != null) {
        o.addToHeight(fuseObjectData.height);
        if (!fuseObjectData.canStandOn) {
          o.blocked = true;
        }
      }
    }
  }
  addGameObjectToTile(snowWarGameObject) {
    let location3D = snowWarGameObject.location3D;
    if (location3D == null) return;
    this.getTileAt(Tile.convertToTileX(location3D.x), Tile.convertToTileY(location3D.y))?.addGameObject(
      snowWarGameObject,
    );
  }
  linkTiles(gameLevelData) {
    let t = this.parseHeightMap(gameLevelData.heightMap, gameLevelData.width, gameLevelData.height);
    let height = gameLevelData.height;
    let width = gameLevelData.width;
    this._tiles = [];
    for (let i = 0; i < height; i++) {
      this._tiles[i] = [];
      for (let j = 0; j < width; j++) {
        this._tiles[i][j] = null;
        if (t[i][j] === SnowWarGameStage.INFINITE_HEIGHT) continue;
        let tile = new Tile(j, i);
        this._tiles[i][j] = tile;
        let c = this.getTileAt(j + 1, i - 1);
        if (c != null) {
          tile.linkTile(c, Direction8.NE);
        }
        let f = this.getTileAt(j, i - 1);
        if (f != null) {
          tile.linkTile(f, Direction8.N);
        }
        let l = this.getTileAt(j - 1, i - 1);
        if (l != null) {
          tile.linkTile(l, Direction8.NW);
        }
        let b = this.getTileAt(j - 1, i);
        if (b != null) {
          tile.linkTile(b, Direction8.W);
        }
      }
    }
  }
  getTiles() {
    return this._tiles;
  }
  static calculateDirectionTowardsCenter(tile) {
    return Direction360.direction360ValueToDirection8(
      Direction360.getAngleFromComponents(
        SnowWarGameStage.SCREEN_CENTER_TILE_X - tile.fuseLocation[0],
        SnowWarGameStage.SCREEN_CENTER_TILE_Y - tile.fuseLocation[1],
      ),
    );
  }
  testCollisionWithGround(unknownIHabboGameSnowwarUtils1) {
    if ((unknownIHabboGameSnowwarUtils1.location3D?.z ?? 0) < 1) return true;
    let t = Tile.convertToTileX(unknownIHabboGameSnowwarUtils1.location3D.x);
    let r = Tile.convertToTileY(unknownIHabboGameSnowwarUtils1.location3D.y);
    let a = this.getTileAt(t, r);
    return a != null ? (unknownIHabboGameSnowwarUtils1.location3D?.z ?? 0) < a.height : false;
  }
  positionIsWalkable(e, t) {
    let r = Tile.convertToTileX(e);
    let a = Tile.convertToTileY(t);
    let s = this.getTileAt(r, a);
    return s != null ? s.canMoveTo(null) : false;
  }
  getTileAt(e, t) {
    return this._tiles.length === 0 || e < 0 || t < 0 || t >= this._tiles.length || e >= this._tiles[0].length
      ? null
      : (this._tiles[t][e] ?? null);
  }
  parseHeightMap(e, t, r) {
    let a = 0;
    let s = e.split("\r");
    let o = [];
    for (let i = 0; i < s.length; i++) {
      let c = s[i];
      o[i] = [];
      for (let j = c.length - 1; j >= 0; j--) {
        let l = c.charAt(j);
        let b = Number.parseInt(l, 10);
        if (Number.isNaN(b)) {
          if (l === "x") {
            o[i][j] = SnowWarGameStage.INFINITE_HEIGHT;
          } else {
            o[i][j] = 10 + (l.charCodeAt(0) - 97);
          }
        } else {
          o[i][j] = b;
        }
        if (o[i][j] > a && o[i][j] !== SnowWarGameStage.INFINITE_HEIGHT) {
          a = o[i][j];
        }
      }
    }
    return o;
  }
  resetTiles() {
    if (this._tiles.length > 0)
      for (let i = 0; i < this._tiles.length; i++)
        for (let j = 0; j < this._tiles[0].length; j++) this._tiles[i][j]?.removeGameObject();
  }
};

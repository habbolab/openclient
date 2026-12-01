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
  onBotDefeated(e) {
    if (!(!e.isActive || !e.isDefeatedBot || this._defeatedBotIds.has(e.gameObjectId))) {
      this._defeatedBotIds.add(e.gameObjectId);
      e.onRemove();
      for (let t of this.getGameObjects())
        if (t instanceof SnowBallGameObject && t.throwingHuman === e) {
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
      for (let e = 0; e < this._tiles.length; e++)
        for (let t = 0; t < this._tiles[0].length; t++) this._tiles[e][t]?.dispose();
    this._tiles = [];
    this._defeatedBotIds.clear();
  }
  initialize(e, t) {
    super.initialize(e, t);
    if (this._gameObjects != null) {
      this.linkTiles(t);
      this.addFuseObjectsAndHeights(t.fuseObjects);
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
  checkAndAdjustNeighbouringTiles(e) {
    let t = e.direction;
    let r = e.xDimension;
    let a = e.yDimension;
    if (t === Direction8.E.intValue() || t === Direction8.W.intValue()) {
      let s = r;
      r = a;
      a = s;
    }
    for (let s = 1; s < r; s++) {
      let o = this.getTileAt(e.x + s, e.y);
      if (o != null) {
        o.addToHeight(e.height);
        if (!e.canStandOn) {
          o.blocked = true;
        }
      }
    }
    for (let s = 1; s < a; s++) {
      let o = this.getTileAt(e.x, e.y + s);
      if (o != null) {
        o.addToHeight(e.height);
        if (!e.canStandOn) {
          o.blocked = true;
        }
      }
    }
  }
  addGameObjectToTile(e) {
    let t = e.location3D;
    if (t == null) return;
    this.getTileAt(Tile.convertToTileX(t.x), Tile.convertToTileY(t.y))?.addGameObject(e);
  }
  linkTiles(e) {
    let t = this.parseHeightMap(e.heightMap, e.width, e.height);
    let r = e.height;
    let a = e.width;
    this._tiles = [];
    for (let s = 0; s < r; s++) {
      this._tiles[s] = [];
      for (let o = 0; o < a; o++) {
        this._tiles[s][o] = null;
        if (t[s][o] === SnowWarGameStage.INFINITE_HEIGHT) continue;
        let d = new Tile(o, s);
        this._tiles[s][o] = d;
        let c = this.getTileAt(o + 1, s - 1);
        if (c != null) {
          d.linkTile(c, Direction8.NE);
        }
        let f = this.getTileAt(o, s - 1);
        if (f != null) {
          d.linkTile(f, Direction8.N);
        }
        let l = this.getTileAt(o - 1, s - 1);
        if (l != null) {
          d.linkTile(l, Direction8.NW);
        }
        let b = this.getTileAt(o - 1, s);
        if (b != null) {
          d.linkTile(b, Direction8.W);
        }
      }
    }
  }
  getTiles() {
    return this._tiles;
  }
  static calculateDirectionTowardsCenter(e) {
    return Direction360.direction360ValueToDirection8(
      Direction360.getAngleFromComponents(
        SnowWarGameStage.SCREEN_CENTER_TILE_X - e.fuseLocation[0],
        SnowWarGameStage.SCREEN_CENTER_TILE_Y - e.fuseLocation[1],
      ),
    );
  }
  testCollisionWithGround(e) {
    if ((e.location3D?.z ?? 0) < 1) return true;
    let t = Tile.convertToTileX(e.location3D.x);
    let r = Tile.convertToTileY(e.location3D.y);
    let a = this.getTileAt(t, r);
    return a != null ? (e.location3D?.z ?? 0) < a.height : false;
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
    for (let d = 0; d < s.length; d++) {
      let c = s[d];
      o[d] = [];
      for (let f = c.length - 1; f >= 0; f--) {
        let l = c.charAt(f);
        let b = Number.parseInt(l, 10);
        if (Number.isNaN(b)) {
          if (l === "x") {
            o[d][f] = SnowWarGameStage.INFINITE_HEIGHT;
          } else {
            o[d][f] = 10 + (l.charCodeAt(0) - 97);
          }
        } else {
          o[d][f] = b;
        }
        if (o[d][f] > a && o[d][f] !== SnowWarGameStage.INFINITE_HEIGHT) {
          a = o[d][f];
        }
      }
    }
    return o;
  }
  resetTiles() {
    if (this._tiles.length > 0)
      for (let e = 0; e < this._tiles.length; e++)
        for (let t = 0; t < this._tiles[0].length; t++) this._tiles[e][t]?.removeGameObject();
  }
};

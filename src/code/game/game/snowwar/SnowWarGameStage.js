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
  blockSnowmanTile(tile, heightReduction) {
    if (!this._snowmanTileBlocked) {
      tile.blocked = true;
      tile.addToHeight(-heightReduction);
      this._snowmanTileBlocked = true;
    }
  }
  get snowmanObjective() {
    for (let gameObject of this.getGameObjects())
      if (gameObject instanceof SnowmanObjectiveGameObject) return gameObject;
    return null;
  }
  onBotDefeated(event) {
    if (!(!event.isActive || !event.isDefeatedBot || this._defeatedBotIds.has(event.gameObjectId))) {
      this._defeatedBotIds.add(event.gameObjectId);
      event.onRemove();
      for (let gameObject of this.getGameObjects())
        if (gameObject instanceof SnowBallGameObject && gameObject.throwingHuman === event) {
          this.putGameObjectOnDeleteList(gameObject);
        }
      this.snowmanObjective?.onBotDefeated();
    }
  }
  removeDefeatedBots() {
    for (let gameObject of this.getGameObjects())
      if (gameObject instanceof HumanGameObject && gameObject.isDefeatedBot) {
        this.putGameObjectOnDeleteList(gameObject);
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
  addFuseObjectsAndHeights(fuseObjects) {
    for (let fuseObject of fuseObjects) {
      let tile = this.getTileAt(fuseObject.x, fuseObject.y);
      if (tile != null) {
        tile.addFuseObject(fuseObject);
        this.checkAndAdjustNeighbouringTiles(fuseObject);
      }
    }
  }
  checkAndAdjustNeighbouringTiles(fuseObjectData) {
    let direction = fuseObjectData.direction;
    let xDimension = fuseObjectData.xDimension;
    let yDimension = fuseObjectData.yDimension;
    if (direction === Direction8.E.intValue() || direction === Direction8.W.intValue()) {
      let previousXDimension = xDimension;
      xDimension = yDimension;
      yDimension = previousXDimension;
    }
    for (let i = 1; i < xDimension; i++) {
      let tile = this.getTileAt(fuseObjectData.x + i, fuseObjectData.y);
      if (tile != null) {
        tile.addToHeight(fuseObjectData.height);
        if (!fuseObjectData.canStandOn) {
          tile.blocked = true;
        }
      }
    }
    for (let i = 1; i < yDimension; i++) {
      let tile = this.getTileAt(fuseObjectData.x, fuseObjectData.y + i);
      if (tile != null) {
        tile.addToHeight(fuseObjectData.height);
        if (!fuseObjectData.canStandOn) {
          tile.blocked = true;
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
    let heights = this.parseHeightMap(gameLevelData.heightMap, gameLevelData.width, gameLevelData.height);
    let height = gameLevelData.height;
    let width = gameLevelData.width;
    this._tiles = [];
    for (let i = 0; i < height; i++) {
      this._tiles[i] = [];
      for (let j = 0; j < width; j++) {
        this._tiles[i][j] = null;
        if (heights[i][j] === SnowWarGameStage.INFINITE_HEIGHT) continue;
        let tile = new Tile(j, i);
        this._tiles[i][j] = tile;
        let northEastTile = this.getTileAt(j + 1, i - 1);
        if (northEastTile != null) {
          tile.linkTile(northEastTile, Direction8.NE);
        }
        let northTile = this.getTileAt(j, i - 1);
        if (northTile != null) {
          tile.linkTile(northTile, Direction8.N);
        }
        let northWestTile = this.getTileAt(j - 1, i - 1);
        if (northWestTile != null) {
          tile.linkTile(northWestTile, Direction8.NW);
        }
        let westTile = this.getTileAt(j - 1, i);
        if (westTile != null) {
          tile.linkTile(westTile, Direction8.W);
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
    let tileX = Tile.convertToTileX(unknownIHabboGameSnowwarUtils1.location3D.x);
    let tileY = Tile.convertToTileY(unknownIHabboGameSnowwarUtils1.location3D.y);
    let tile = this.getTileAt(tileX, tileY);
    return tile != null ? (unknownIHabboGameSnowwarUtils1.location3D?.z ?? 0) < tile.height : false;
  }
  positionIsWalkable(x, y) {
    let tileX = Tile.convertToTileX(x);
    let tileY = Tile.convertToTileY(y);
    let tile = this.getTileAt(tileX, tileY);
    return tile != null ? tile.canMoveTo(null) : false;
  }
  getTileAt(x, y) {
    return this._tiles.length === 0 || x < 0 || y < 0 || y >= this._tiles.length || x >= this._tiles[0].length
      ? null
      : (this._tiles[y][x] ?? null);
  }
  parseHeightMap(heightMap, width, height) {
    let maxHeight = 0;
    let rows = heightMap.split("\r");
    let heights = [];
    for (let i = 0; i < rows.length; i++) {
      let row = rows[i];
      heights[i] = [];
      for (let j = row.length - 1; j >= 0; j--) {
        let character = row.charAt(j);
        let digit = Number.parseInt(character, 10);
        if (Number.isNaN(digit)) {
          if (character === "x") {
            heights[i][j] = SnowWarGameStage.INFINITE_HEIGHT;
          } else {
            heights[i][j] = 10 + (character.charCodeAt(0) - 97);
          }
        } else {
          heights[i][j] = digit;
        }
        if (heights[i][j] > maxHeight && heights[i][j] !== SnowWarGameStage.INFINITE_HEIGHT) {
          maxHeight = heights[i][j];
        }
      }
    }
    return heights;
  }
  resetTiles() {
    if (this._tiles.length > 0)
      for (let i = 0; i < this._tiles.length; i++)
        for (let j = 0; j < this._tiles[0].length; j++) this._tiles[i][j]?.removeGameObject();
  }
};

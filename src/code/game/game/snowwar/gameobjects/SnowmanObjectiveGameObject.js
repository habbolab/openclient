var SnowmanObjectiveGameObject = class SnowmanObjectiveGameObject extends SnowWarGameObject {
  static {
    __name(this, "SnowmanObjectiveGameObject");
  }
  static BOUNDING_DATA = [Tile.TILE_WIDTH - SnowBallGameObject.BOUNDING_DATA[0] - 1];
  _location;
  _direction;
  _height;
  _maxHitPoints;
  _hitPoints;
  _currentWave;
  _totalWaves;
  _enemiesRemaining;
  _outcome;
  _tile;
  constructor(snowmanData, snowWarGameStage) {
    super(snowmanData.id, false);
    this._location = new Location3D(snowmanData.snowmanLocationX, snowmanData.snowmanLocationY, 0);
    this._direction = new Direction360(
      Direction360.direction8ToDirection360Value(Direction8.getDirection8(snowmanData.direction) ?? Direction8.SE),
    );
    this._height = snowmanData.collisionHeight;
    this._maxHitPoints = snowmanData.maxHitPoints;
    this._hitPoints = snowmanData.hitPoints;
    this._currentWave = snowmanData.currentWave;
    this._totalWaves = snowmanData.totalWaves;
    this._enemiesRemaining = snowmanData.enemiesRemaining;
    this._outcome = snowmanData.outcome;
    let tile = snowWarGameStage.getTileAt(
      Tile.convertToTileX(snowmanData.snowmanLocationX),
      Tile.convertToTileY(snowmanData.snowmanLocationY),
    );
    if (tile == null || !tile.addGameObject(this))
      throw new Error("Snowman objective must occupy an empty arena tile.");
    this._tile = tile;
    snowWarGameStage.blockSnowmanTile(tile, this._height);
  }
  get numberOfVariables() {
    return SnowmanGameObjectData.NUMBER_OF_VARIABLES;
  }
  getVariable(variableIndex) {
    switch (variableIndex) {
      case 0:
        return SnowWarGameObjectData.OBJECT_TYPE_SNOWMAN_OBJECTIVE;
      case 1:
        return this.gameObjectId;
      case 2:
        return this._location.x;
      case 3:
        return this._location.y;
      case 4:
        return this._direction.direction8Value()?.intValue() ?? 0;
      case 5:
        return this._height;
      case 6:
        return this._maxHitPoints;
      case 7:
        return this._hitPoints;
      case 8:
        return this._currentWave;
      case 9:
        return this._totalWaves;
      case 10:
        return this._enemiesRemaining;
      case 11:
        return this._outcome;
      default:
        throw new Error(`No snowman variable ${String(variableIndex)}`);
    }
  }
  get boundingType() {
    return CollisionDetection.BOUNDING_TYPE_CIRCLE;
  }
  get boundingData() {
    return SnowmanObjectiveGameObject.BOUNDING_DATA;
  }
  get location3D() {
    return this._location;
  }
  get direction360() {
    return this._direction;
  }
  get collisionHeight() {
    return this._height;
  }
  get maxHitPoints() {
    return this._maxHitPoints;
  }
  get hitPoints() {
    return this._hitPoints;
  }
  get currentWave() {
    return this._currentWave;
  }
  get totalWaves() {
    return this._totalWaves;
  }
  get enemiesRemaining() {
    return this._enemiesRemaining;
  }
  get outcome() {
    return this._outcome;
  }
  startWave(currentWave, enemiesRemaining) {
    if (this._outcome === 0 && currentWave === this._currentWave + 1 && this._enemiesRemaining === 0) {
      this._hitPoints = this._maxHitPoints;
      this._currentWave = currentWave;
      this._enemiesRemaining = enemiesRemaining;
    }
  }
  onBotDefeated() {
    if (this._enemiesRemaining > 0) {
      this._enemiesRemaining--;
    }
  }
  resolveOutcome() {
    if (this._outcome === 0) {
      if (this._hitPoints <= 0) {
        this._outcome = 2;
      } else {
        if (this._currentWave === this._totalWaves && this._enemiesRemaining === 0) {
          this._outcome = 1;
        }
      }
    }
  }
  finish(outcome) {
    if (this._outcome === 0) {
      this._outcome = outcome;
    }
  }
  onSnowBallHit(snowWarGameStage, snowBallGameObject) {
    if (
      snowBallGameObject.throwingHuman.isBot &&
      snowBallGameObject.throwingHuman.isActive &&
      !snowBallGameObject.throwingHuman.isDefeatedBot &&
      this._outcome === 0 &&
      this._hitPoints > 0
    ) {
      this._hitPoints--;
    }
  }
  onRemove() {
    if (this._tile.gameObject === this) {
      this._tile.removeGameObject();
    }
  }
  dispose() {
    super.dispose();
    this._location.dispose();
    this._direction.dispose();
  }
};

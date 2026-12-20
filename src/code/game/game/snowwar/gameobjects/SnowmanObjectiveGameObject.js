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
  constructor(e, t) {
    super(e.id, false);
    this._location = new Location3D(e.snowmanLocationX, e.snowmanLocationY, 0);
    this._direction = new Direction360(
      Direction360.direction8ToDirection360Value(Direction8.getDirection8(e.direction) ?? Direction8.SE),
    );
    this._height = e.collisionHeight;
    this._maxHitPoints = e.maxHitPoints;
    this._hitPoints = e.hitPoints;
    this._currentWave = e.currentWave;
    this._totalWaves = e.totalWaves;
    this._enemiesRemaining = e.enemiesRemaining;
    this._outcome = e.outcome;
    let r = t.getTileAt(Tile.convertToTileX(e.snowmanLocationX), Tile.convertToTileY(e.snowmanLocationY));
    if (r == null || !r.addGameObject(this)) throw new Error("Snowman objective must occupy an empty arena tile.");
    this._tile = r;
    t.blockSnowmanTile(r, this._height);
  }
  get numberOfVariables() {
    return SnowmanGameObjectData.NUMBER_OF_VARIABLES;
  }
  getVariable(e) {
    switch (e) {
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
        throw new Error(`No snowman variable ${String(e)}`);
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
  onSnowBallHit(e, t) {
    if (
      t.throwingHuman.isBot &&
      t.throwingHuman.isActive &&
      !t.throwingHuman.isDefeatedBot &&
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

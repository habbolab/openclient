var SnowBallGameObject = class SnowBallGameObject extends SnowWarGameObject {
  static {
    __name(this, "SnowBallGameObject");
  }
  static TRAJECTORY_QUICK_THROW = 0;
  static TRAJECTORY_SHORT_LOB = 1;
  static TRAJECTORY_LONG_LOB = 2;
  static TRAJECTORY_DEFAULT = 3;
  static THROW_VELOCITY = 2e3;
  static INITIAL_HEIGHT = 3e3;
  static LONG_LOB_TIME_FACTOR = 2 / 1.414 / SnowBallGameObject.THROW_VELOCITY;
  static SHORT_LOB_TIME_FACTOR = 2.236 / 2 / SnowBallGameObject.THROW_VELOCITY;
  static QUICK_THROW_MAX_RANGE = 2e4;
  static SHORT_LOB_MAX_RANGE = 6e4;
  static LONG_LOB_MAX_RANGE = 1e5;
  static DEFAULT_THROW_TO_LOB_CUTOFF_RANGE = 42e3;
  static QUICK_THROW_HEIGHT_SCALING_FACTOR = 10;
  static SHORT_LOB_HEIGHT_SCALING_FACTOR = 25;
  static LONG_LOB_HEIGHT_SCALING_FACTOR = 50;
  static BOUNDING_DATA = [400];
  static BOUNDING_TYPE = 3;
  static GRAVITY = 15;
  _location3D = new Location3D(0, 0, 0);
  _movementDirection360 = new Direction360(0);
  _trajectory = 0;
  _planarVelocity = 0;
  _timeToLive = 0;
  _throwingHuman = null;
  _parabolaOffset = 0;
  constructor(e) {
    super(e, false);
  }
  dispose() {
    super.dispose();
    this._location3D.dispose();
    this._movementDirection360.dispose();
    this._trajectory = 0;
    this._planarVelocity = 0;
    this._timeToLive = 0;
    this._throwingHuman = null;
    this._parabolaOffset = 0;
  }
  initializeFromData(snowballGameObjectData, throwingHuman) {
    this._location3D.changeLocation(
      snowballGameObjectData.locationX3D,
      snowballGameObjectData.locationY3D,
      snowballGameObjectData.locationZ3D,
    );
    this._movementDirection360.setIntValue(snowballGameObjectData.movementDirection360);
    this._trajectory = snowballGameObjectData.trajectory;
    this._planarVelocity = snowballGameObjectData.planarVelocity;
    this._timeToLive = snowballGameObjectData.timeToLive;
    this._throwingHuman = throwingHuman;
    this._parabolaOffset = snowballGameObjectData.parabolaOffset;
    this._active = true;
  }
  initialize(e, t, r, trajectory, s, o, throwingHuman) {
    this._active = true;
    this._location3D.changeLocation(e, t, r);
    this._trajectory = trajectory;
    let c = s - e;
    let f = o - t;
    c = JavaMathUtil.javaDiv(c / 200);
    f = JavaMathUtil.javaDiv(f / 200);
    this._movementDirection360.setIntValue(Direction360.getAngleFromComponents(c, f));
    let l = SquareRoot.fast_sqrt(c * c + f * f) * 200;
    this.initializeTrajectory(trajectory, l);
    if (this._trajectory === SnowBallGameObject.TRAJECTORY_QUICK_THROW) {
      this._timeToLive = Math.trunc(SnowBallGameObject.QUICK_THROW_MAX_RANGE / SnowBallGameObject.THROW_VELOCITY);
      this._planarVelocity = SnowBallGameObject.THROW_VELOCITY;
    } else {
      if (this._trajectory === SnowBallGameObject.TRAJECTORY_SHORT_LOB) {
        l = Math.min(l, SnowBallGameObject.SHORT_LOB_MAX_RANGE);
        this._timeToLive = Math.trunc(l * SnowBallGameObject.SHORT_LOB_TIME_FACTOR);
        this._planarVelocity = this._timeToLive === 0 ? 0 : JavaMathUtil.javaDiv(l / this._timeToLive);
      } else {
        if (this._trajectory === SnowBallGameObject.TRAJECTORY_LONG_LOB) {
          l = Math.min(l, SnowBallGameObject.LONG_LOB_MAX_RANGE);
          this._timeToLive = Math.trunc(l * SnowBallGameObject.LONG_LOB_TIME_FACTOR);
          this._planarVelocity = this._timeToLive === 0 ? 0 : JavaMathUtil.javaDiv(l / this._timeToLive);
        }
      }
    }
    this._parabolaOffset = JavaMathUtil.javaDiv(this._timeToLive / 2);
    this._throwingHuman = throwingHuman;
  }
  initializeTrajectory(trajectory, t) {
    if (trajectory === SnowBallGameObject.TRAJECTORY_DEFAULT) {
      if (t <= SnowBallGameObject.DEFAULT_THROW_TO_LOB_CUTOFF_RANGE) {
        this._trajectory = SnowBallGameObject.TRAJECTORY_QUICK_THROW;
      } else {
        if (t <= SnowBallGameObject.SHORT_LOB_MAX_RANGE) {
          this._trajectory = SnowBallGameObject.TRAJECTORY_SHORT_LOB;
        } else {
          this._trajectory = SnowBallGameObject.TRAJECTORY_LONG_LOB;
        }
      }
    } else {
      this._trajectory = trajectory;
    }
  }
  get numberOfVariables() {
    return SnowballGameObjectData.NUMBER_OF_VARIABLES;
  }
  getVariable(e) {
    switch (e) {
      case 0:
        return SnowWarGameObjectData.OBJECT_TYPE_SNOWBALL;
      case 1:
        return this._gameObjectId;
      case 2:
        return this._location3D.x;
      case 3:
        return this._location3D.y;
      case 4:
        return this._location3D.z;
      case 5:
        return this._movementDirection360.intValue();
      case 6:
        return this._trajectory;
      case 7:
        return this._timeToLive;
      case 8:
        return this._throwingHuman == null ? -1 : this._throwingHuman.gameObjectId;
      case 9:
        return this._parabolaOffset;
      case 10:
        return this._planarVelocity;
      default:
        throw new Error(`No such variable:${String(e)}`);
    }
  }
  get direction360() {
    return this._movementDirection360;
  }
  get boundingType() {
    return CollisionDetection.BOUNDING_TYPE_CIRCLE;
  }
  get boundingData() {
    return SnowBallGameObject.BOUNDING_DATA;
  }
  get location3D() {
    return this._location3D;
  }
  subturn(synchronizedGameStage) {
    let t = synchronizedGameStage;
    if (!this._active) return;
    this._timeToLive--;
    if (this._trajectory === SnowBallGameObject.TRAJECTORY_QUICK_THROW) {
      this.updatePosition(SnowBallGameObject.QUICK_THROW_HEIGHT_SCALING_FACTOR, true);
    } else {
      if (this._trajectory === SnowBallGameObject.TRAJECTORY_SHORT_LOB) {
        this.updatePosition(SnowBallGameObject.SHORT_LOB_HEIGHT_SCALING_FACTOR, false);
      } else {
        this.updatePosition(SnowBallGameObject.LONG_LOB_HEIGHT_SCALING_FACTOR, false);
      }
    }
    let r = Tile.convertToTileX(this._location3D.x);
    let a = Tile.convertToTileY(this._location3D.y);
    let s = t.getTileAt(r, a);
    let o = this.testCollisions(t, s);
    if (!o) {
      o = t.testCollisionWithGround(this);
      if (o) {
        SnowWarEngine.playSound(HabboSoundTypesEnum.GAMES_SW_MISS);
      }
    }
    if (o) {
      t.putGameObjectOnDeleteList(this);
    }
  }
  testCollisions(snowWarGameStage, tile) {
    let r = false;
    if (tile != null && ((r = this.testCollision(snowWarGameStage, tile)), !r)) {
      let a = this._movementDirection360.direction8Value() ?? Direction8.SE;
      r = this.testCollision(snowWarGameStage, tile.getTileInDirection(a));
      if (!r) {
        r = this.testCollision(snowWarGameStage, tile.getTileInDirection(a.rotateDirection45Degrees(false)));
        if (!r) {
          r = this.testCollision(snowWarGameStage, tile.getTileInDirection(a.rotateDirection45Degrees(true)));
        }
      }
    }
    if (!r) {
      let a = null;
      for (let s of snowWarGameStage.getGameObjects())
        if (
          s instanceof HumanGameObject &&
          s.isActive &&
          (a == null || s.gameObjectId < a.gameObjectId) &&
          s.testSnowBallCollision(this)
        ) {
          a = s;
        }
      if (a != null) {
        a.onSnowBallHit(snowWarGameStage, this);
        r = true;
      }
    }
    return r;
  }
  testCollision(snowWarGameStage, tile) {
    if (tile != null) {
      let gameObject = tile.gameObject;
      if (gameObject != null && gameObject.testSnowBallCollision(this)) {
        gameObject.onSnowBallHit(snowWarGameStage, this);
        return true;
      }
    }
    return false;
  }
  updatePosition(e, t) {
    let r =
      this._location3D.x +
      JavaMathUtil.javaDiv((this._movementDirection360.getBaseVectorXComponent() * this._planarVelocity) / 255);
    let a =
      this._location3D.y +
      JavaMathUtil.javaDiv((this._movementDirection360.getBaseVectorYComponent() * this._planarVelocity) / 255);
    let s = this._timeToLive - this._parabolaOffset;
    let o = (this._parabolaOffset * this._parabolaOffset - s * s) * e + SnowBallGameObject.INITIAL_HEIGHT;
    if (t) {
      o = Math.min(o, SnowBallGameObject.INITIAL_HEIGHT);
    }
    this._location3D.changeLocation(r, a, o);
  }
  onSnowBallHit(snowWarGameStage, snowBallGameObject) {}
  toString() {
    return ` location=(${String(this._location3D.x)},${String(this._location3D.y)},${String(this._location3D.z)}) dir=${this._movementDirection360.toString()} paraOffs=${String(this._parabolaOffset)} ttl=${String(this._timeToLive)}`;
  }
  get throwingHuman() {
    return this._throwingHuman;
  }
};

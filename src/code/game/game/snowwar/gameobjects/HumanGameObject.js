var HumanGameObject = class HumanGameObject extends SnowWarGameObject {
  constructor(snowWarGameStage, humanGameObjectData, isGhost, gameEngine) {
    super(humanGameObjectData.id, isGhost);
    this._gameEngine = gameEngine;
    this._sex = humanGameObjectData.sex;
    this._isBot = humanGameObjectData.isBot;
    this._name = humanGameObjectData.name;
    this._mission = humanGameObjectData.mission;
    this._figure = humanGameObjectData.figure;
    this._team = humanGameObjectData.team;
    this._userId = humanGameObjectData.userId;
    this._activityState = humanGameObjectData.activityState;
    this._activityTimer = humanGameObjectData.activityTimer;
    this._currentLocation.change2DLocation(humanGameObjectData.currentLocationX, humanGameObjectData.currentLocationY);
    this._bodyDirection = Direction8.getDirection8(humanGameObjectData.bodyDirection) ?? Direction8.SE;
    this._hitPoints = humanGameObjectData.hitPoints;
    this._moveTarget.change2DLocation(humanGameObjectData.moveTargetX, humanGameObjectData.moveTargetY);
    this._snowballCount = humanGameObjectData.snowBallCount;
    this._score = humanGameObjectData.score;
    this._currentTile = snowWarGameStage.getTileAt(humanGameObjectData.currentTileX, humanGameObjectData.currentTileY);
    if (!this.isDefeatedBot) {
      this._currentTile.addGameObject(this);
    }
    let nextTile = snowWarGameStage.getTileAt(humanGameObjectData.nextTileX, humanGameObjectData.nextTileY);
    if (nextTile !== this._currentTile && !this.isDefeatedBot) {
      this._nextTile = nextTile;
      this._nextTile?.addGameObject(this);
      this._currentTile.removeOccupyingHuman();
      this._isMoving = true;
    }
    this._ghostLocations = new HabboMap();
  }
  static {
    __name(this, "HumanGameObject");
  }
  static MOVE_STEP_LENGTH = 534;
  static INITIAL_SNOWBALL_COUNT = 5;
  static MAXIMUM_SNOWBALL_COUNT = 5;
  static INITIAL_HIT_POINTS = 5;
  static SNOWBALL_CREATE_TIME = 20;
  static STUN_TIME = 100;
  static INVINCIBLE_AFTER_STUN_TIME = 60;
  static ACTIVITY_STATE_NORMAL = 0;
  static ACTIVITY_STATE_MAKING_SNOWBALL = 1;
  static ACTIVITY_STATE_STUNNED = 2;
  static ACTIVITY_STATE_INVINCIBLE_AFTER_STUN = 3;
  static SNOWBALL_THROW_INTERVAL = 5;
  static BOUNDING_DATA = [1600];
  static PLAYER_HEIGHT = 5e3;
  static SCORE_ON_KNOCK_DOWN = 5;
  static SCORE_ON_HIT = 1;
  _currentTile;
  _nextTile = null;
  _isMoving = false;
  _currentLocation = new Location3D(0, 0, 0);
  _moveTarget = new Location3D(0, 0, 0);
  _bodyDirection = Direction8.SE;
  _hitPoints;
  _snowballCount;
  _isBot = 0;
  _activityTimer;
  _activityState;
  _score = 0;
  _team;
  _snowballThrowTimer = 0;
  _pickPostureTimer = 0;
  _name;
  _mission;
  _figure;
  _sex;
  _userId;
  _visualizationMode = 0;
  _ghostLocations;
  get visualizationMode() {
    return this._visualizationMode;
  }
  set visualizationMode(visualizationMode) {
    this._visualizationMode = visualizationMode;
  }
  get invincible() {
    return this._activityState === HumanGameObject.ACTIVITY_STATE_INVINCIBLE_AFTER_STUN;
  }
  dispose() {
    super.dispose();
    this._pickPostureTimer = 0;
    this._sex = "";
    this._name = "";
    this._mission = "";
    this._figure = "";
    this._team = 0;
    this._userId = 0;
    this._currentLocation.dispose();
    this._moveTarget.dispose();
    this._currentTile = null;
    this._nextTile = null;
    this._bodyDirection = null;
    this._snowballCount = 0;
    this._score = 0;
    this._isMoving = false;
    this._gameEngine = null;
    this._ghostLocations.dispose();
    this._ghostLocations = null;
  }
  get numberOfVariables() {
    return HumanGameObjectData.NUMBER_OF_VARIABLES;
  }
  getVariable(variableIndex) {
    switch (variableIndex) {
      case 0:
        return SnowWarGameObjectData.OBJECT_TYPE_HUMAN;
      case 1:
        return this._gameObjectId;
      case 2:
        return this._currentLocation.x;
      case 3:
        return this._currentLocation.y;
      case 4:
        return this._currentTile.fuseLocation[0];
      case 5:
        return this._currentTile.fuseLocation[1];
      case 6:
        return this._bodyDirection.intValue();
      case 7:
        return this._hitPoints;
      case 8:
        return this._snowballCount;
      case 9:
        return this._isBot;
      case 10:
        return this._activityTimer;
      case 11:
        return this._activityState;
      case 12:
        return this._nextTile != null ? this._nextTile.fuseLocation[0] : this._currentTile.fuseLocation[0];
      case 13:
        return this._nextTile != null ? this._nextTile.fuseLocation[1] : this._currentTile.fuseLocation[1];
      case 14:
        return this._moveTarget.x;
      case 15:
        return this._moveTarget.y;
      case 16:
        return this._score;
      case 17:
        return this._team;
      case 18:
        return this._userId;
      default:
        throw new Error(`No such variable:${String(variableIndex)}`);
    }
  }
  reinitGhost(humanGameObject) {
    this._pickPostureTimer = 0;
    this._currentLocation.change2DLocation(humanGameObject._currentLocation.x, humanGameObject._currentLocation.y);
    this._currentTile = humanGameObject._currentTile;
    this._bodyDirection = humanGameObject._bodyDirection;
    this._hitPoints = humanGameObject._hitPoints;
    this._snowballCount = humanGameObject._snowballCount;
    this._isBot = humanGameObject._isBot;
    this._activityTimer = humanGameObject._activityTimer;
    this._activityState = humanGameObject._activityState;
    this._nextTile = humanGameObject._nextTile;
    this._moveTarget.change2DLocation(humanGameObject._moveTarget.x, humanGameObject._moveTarget.y);
    this._score = humanGameObject._score;
    this._team = humanGameObject._team;
    this._userId = humanGameObject._userId;
  }
  isInGhostDistance(serverTurn, location3D) {
    let value = this._ghostLocations.getValue(serverTurn) ?? null;
    return value != null ? value.isInDistance(location3D, Tile.TILE_ONEANDHALFWIDTH) : false;
  }
  addGhostLocation(serverTurn) {
    let location3D = new Location3D(0, 0, 0);
    location3D.change2DLocation(this._currentLocation.x, this._currentLocation.y);
    this._ghostLocations.setProperty(serverTurn, location3D);
  }
  removeGhostLocation(serverTurn) {
    this._ghostLocations.remove(serverTurn);
  }
  setBodyDirection(bodyDirection) {
    this._bodyDirection = bodyDirection;
  }
  get boundingType() {
    return CollisionDetection.BOUNDING_TYPE_CIRCLE;
  }
  get boundingData() {
    return HumanGameObject.BOUNDING_DATA;
  }
  get location3D() {
    return this._currentLocation;
  }
  get direction360() {
    return null;
  }
  onRemove() {
    this._pickPostureTimer = 0;
    if (this._currentTile != null && this._currentTile.occupyingHuman === this) {
      this._currentTile.removeOccupyingHuman();
    }
    if (this._nextTile != null && this._nextTile.occupyingHuman === this) {
      this._nextTile.removeOccupyingHuman();
    }
    this._isMoving = false;
  }
  activityTimerTriggered() {
    if (this._activityState === HumanGameObject.ACTIVITY_STATE_STUNNED) {
      if (this.isDefeatedBot) return;
      this._hitPoints = HumanGameObject.INITIAL_HIT_POINTS;
      this._activityState = HumanGameObject.ACTIVITY_STATE_INVINCIBLE_AFTER_STUN;
      this._activityTimer = HumanGameObject.INVINCIBLE_AFTER_STUN_TIME;
      return;
    } else if (this._activityState === HumanGameObject.ACTIVITY_STATE_MAKING_SNOWBALL) {
      this._snowballCount++;
    }
    this._activityState = HumanGameObject.ACTIVITY_STATE_NORMAL;
    this._gameEngine.stopWaitingForSnowball(this.gameObjectId);
  }
  subturn(synchronizedGameStage) {
    if (this._pickPostureTimer > 0) {
      this._pickPostureTimer--;
    }
    if (this._activityTimer > 0) {
      if (this._activityTimer === 1) {
        this.activityTimerTriggered();
      }
      this._activityTimer--;
    }
    if (this._snowballThrowTimer > 0) {
      this._snowballThrowTimer--;
    }
    if (this.canMove() && this._currentTile != null) {
      if (this._nextTile != null) this.moveTowardsNextTile();
      else if (this._currentTile.locationIsInTileRange(this._moveTarget)) this._isMoving = false;
      else {
        let angleFromComponents = Direction360.getAngleFromComponents(
          this._moveTarget.x - this._currentTile.location.x,
          this._moveTarget.y - this._currentTile.location.y,
        );
        let moveDirection = Direction360.direction360ValueToDirection8(angleFromComponents) ?? this._bodyDirection;
        this._nextTile = this._currentTile.getTileInDirection(moveDirection);
        if (this._nextTile == null || !this._nextTile.canMoveTo(this)) {
          if (
            this._nextTile != null &&
            !this._nextTile.canMoveTo(this) &&
            this._moveTarget.equals(this._nextTile.location)
          ) {
            this._nextTile = null;
            this.stopMovement();
            return;
          }
          moveDirection = moveDirection.rotateDirection(-1);
          this._nextTile = this._currentTile.getTileInDirection(moveDirection);
          if (this._nextTile == null || !this._nextTile.canMoveTo(this)) {
            moveDirection = moveDirection.rotateDirection(2);
            this._nextTile = this._currentTile.getTileInDirection(moveDirection);
            if (this._nextTile != null && !this._nextTile.canMoveTo(this)) {
              this._nextTile = null;
            }
          }
        }
        if (this._nextTile != null) {
          if (!this.isGhost) {
            this._currentTile.removeOccupyingHuman();
            this._nextTile.addGameObject(this);
          }
          this.setBodyDirection(moveDirection);
          this.moveTowardsNextTile();
        } else {
          this._isMoving = false;
        }
      }
    } else this._isMoving = false;
  }
  moveTowardsNextTile() {
    this._pickPostureTimer = 0;
    let targetX = this._nextTile.location.x;
    let nextX = this._currentLocation.x;
    let distanceX = nextX - targetX;
    if (distanceX !== 0) {
      if (distanceX < 0) {
        nextX = distanceX > -HumanGameObject.MOVE_STEP_LENGTH ? targetX : nextX + HumanGameObject.MOVE_STEP_LENGTH;
      } else {
        nextX = distanceX < HumanGameObject.MOVE_STEP_LENGTH ? targetX : nextX - HumanGameObject.MOVE_STEP_LENGTH;
      }
    }
    let targetY = this._nextTile.location.y;
    let nextY = this._currentLocation.y;
    let distanceY = nextY - targetY;
    if (distanceY !== 0) {
      if (distanceY < 0) {
        nextY = distanceY > -HumanGameObject.MOVE_STEP_LENGTH ? targetY : nextY + HumanGameObject.MOVE_STEP_LENGTH;
      } else {
        nextY = distanceY < HumanGameObject.MOVE_STEP_LENGTH ? targetY : nextY - HumanGameObject.MOVE_STEP_LENGTH;
      }
    }
    this._currentLocation.change2DLocation(nextX, nextY);
    if (
      this._currentLocation.distanceTo(this._nextTile.location) <
      JavaMathUtil.javaDiv(HumanGameObject.MOVE_STEP_LENGTH / 2)
    ) {
      this._currentTile = this._nextTile;
      this._nextTile = null;
    }
    this._isMoving = true;
  }
  changeMoveTarget(targetX, targetY) {
    this._pickPostureTimer = 0;
    if (this._activityState === HumanGameObject.ACTIVITY_STATE_MAKING_SNOWBALL) {
      this._activityState = HumanGameObject.ACTIVITY_STATE_NORMAL;
      this._activityTimer = 0;
      this._gameEngine.stopWaitingForSnowball(this.gameObjectId);
    }
    if (
      this._activityState === HumanGameObject.ACTIVITY_STATE_NORMAL ||
      this._activityState === HumanGameObject.ACTIVITY_STATE_INVINCIBLE_AFTER_STUN
    ) {
      this._moveTarget.change2DLocation(targetX, targetY);
    }
  }
  get currentLocation() {
    return this._currentLocation;
  }
  playerIsHitBySnowball(snowWarGameStage, humanGameObject, snowballDirection360) {
    if (!(
      this._isGhost ||
      (this._team === humanGameObject.team && !(snowWarGameStage.gameArena?.getExtension()).isDeathMatch())
    )) {
      if (this._hitPoints > 0) {
        if (this._hitPoints === 1) {
          this.playerFallsDown(snowballDirection360);
          humanGameObject.onKnockDownHuman(snowWarGameStage, this);
          SnowWarEngine.playSound(HabboSoundTypesEnum.GAMES_SW_HIT3);
        }
        this._hitPoints--;
        if (this._isBot !== 0 && this._hitPoints === 0) {
          snowWarGameStage.onBotDefeated(this);
        }
        if (this._isBot === 0 && humanGameObject._isBot === 0) {
          this._gameEngine.registerHit(this, humanGameObject);
        }
      }
    }
  }
  onHitHuman(snowWarGameStage, humanGameObject) {
    if (
      !humanGameObject.isGhost &&
      (this.team !== humanGameObject.team || (snowWarGameStage.gameArena?.getExtension()).isDeathMatch())
    ) {
      this.addScore(snowWarGameStage.gameArena, HumanGameObject.SCORE_ON_HIT);
    }
  }
  onKnockDownHuman(snowWarGameStage, humanGameObject) {
    if (
      !humanGameObject.isGhost &&
      (this.team !== humanGameObject.team || (snowWarGameStage.gameArena?.getExtension()).isDeathMatch())
    ) {
      this.addScore(snowWarGameStage.gameArena, HumanGameObject.SCORE_ON_KNOCK_DOWN);
    }
  }
  addScore(synchronizedGameArena, score) {
    this._score += score;
    synchronizedGameArena.addTeamScore(this.team, score);
  }
  playerFallsDown(direction360) {
    this._activityState = HumanGameObject.ACTIVITY_STATE_STUNNED;
    this._activityTimer = HumanGameObject.STUN_TIME;
    this.setBodyDirection(
      Direction360.direction360ValueToDirection8(direction360)?.oppositeDirection() ?? Direction8.SE,
    );
    this.stopMovement();
    this._gameEngine.stopWaitingForSnowball(this.gameObjectId);
  }
  stopMovement() {
    this._pickPostureTimer = 0;
    if (this._nextTile == null) {
      this._moveTarget.changeLocationToLocation(this._currentTile.location);
      this._currentLocation.changeLocationToLocation(this._currentTile.location);
    } else {
      this._currentTile = this._nextTile;
      this._currentLocation.changeLocationToLocation(this._nextTile.location);
      this._moveTarget.changeLocationToLocation(this._nextTile.location);
      this._nextTile = null;
    }
    this._isMoving = false;
  }
  getBodyDirection() {
    return this._bodyDirection.intValue();
  }
  canThrowSnowballs() {
    return (
      this._snowballCount > 0 &&
      this._snowballThrowTimer < 1 &&
      (this._activityState === HumanGameObject.ACTIVITY_STATE_NORMAL ||
        this._activityState === HumanGameObject.ACTIVITY_STATE_INVINCIBLE_AFTER_STUN)
    );
  }
  startThrowTimer() {
    this._pickPostureTimer = 0;
    this._snowballThrowTimer = HumanGameObject.SNOWBALL_THROW_INTERVAL;
  }
  throwSnowball(targetX, targetY) {
    if (this._snowballCount < 1 || this.isDefeatedBot) return false;
    this.stopMovement();
    let angleFromComponents = Direction360.getAngleFromComponents(
      targetX - this._currentLocation.x,
      targetY - this._currentLocation.y,
    );
    let directionValue =
      Direction360.direction360ValueToDirection8(angleFromComponents)?.intValue() ?? this._bodyDirection.intValue();
    this.setBodyDirection(Direction8.getDirection8(directionValue) ?? this._bodyDirection);
    this._snowballCount--;
    return true;
  }
  canMove() {
    return (
      this._activityState === HumanGameObject.ACTIVITY_STATE_NORMAL ||
      this._activityState === HumanGameObject.ACTIVITY_STATE_INVINCIBLE_AFTER_STUN
    );
  }
  canMakeSnowballs() {
    return (
      (this._activityState === HumanGameObject.ACTIVITY_STATE_NORMAL ||
        this._activityState === HumanGameObject.ACTIVITY_STATE_INVINCIBLE_AFTER_STUN) &&
      (this._snowballCount < HumanGameObject.MAXIMUM_SNOWBALL_COUNT || this.isGhost)
    );
  }
  startMakingSnowball() {
    if (this.canMakeSnowballs()) {
      this._activityState = HumanGameObject.ACTIVITY_STATE_MAKING_SNOWBALL;
      this._activityTimer = HumanGameObject.SNOWBALL_CREATE_TIME;
      this.stopMovement();
    }
  }
  getRemainingSnowballCapacity() {
    return HumanGameObject.MAXIMUM_SNOWBALL_COUNT - this._snowballCount;
  }
  addSnowballs(count) {
    this._snowballCount += count;
  }
  startBotPickPosture() {
    if (
      this.isBot &&
      !this.isGhost &&
      !this.isDefeatedBot &&
      this.canMove() &&
      this._snowballThrowTimer === 0 &&
      this._nextTile == null &&
      this._currentTile.locationIsInTileRange(this._moveTarget)
    ) {
      this._pickPostureTimer = HumanGameObject.SNOWBALL_CREATE_TIME;
    }
  }
  isStunned() {
    return this._activityState === HumanGameObject.ACTIVITY_STATE_STUNNED;
  }
  get name() {
    return this._name;
  }
  get mission() {
    return this._mission;
  }
  get figure() {
    return this._figure;
  }
  get sex() {
    return this._sex;
  }
  get score() {
    return this._score;
  }
  get team() {
    return this._team;
  }
  get snowballs() {
    return this._snowballCount;
  }
  get hitPoints() {
    return this._hitPoints;
  }
  get isBot() {
    return this._isBot !== 0;
  }
  get isDefeatedBot() {
    return this.isBot && this._hitPoints === 0;
  }
  get posture() {
    if (this.isDefeatedBot) return AvatarAction.POSTURE_SNOWWAR_DIE_BACK;
    if (this._snowballThrowTimer > 0) return AvatarAction.POSTURE_SNOWWAR_THROW;
    switch (this._activityState) {
      case HumanGameObject.ACTIVITY_STATE_STUNNED:
        return AvatarAction.POSTURE_SNOWWAR_DIE_BACK;
      case HumanGameObject.ACTIVITY_STATE_MAKING_SNOWBALL:
        return AvatarAction.POSTURE_SNOWWAR_PICK;
      default:
        break;
    }
    return this._isMoving
      ? AvatarAction.POSTURE_SNOWWAR_RUN
      : this._pickPostureTimer > 0
        ? AvatarAction.POSTURE_SNOWWAR_PICK
        : AvatarAction.POSTURE_STAND;
  }
  get action() {
    switch (this._activityState) {
      case HumanGameObject.ACTIVITY_STATE_INVINCIBLE_AFTER_STUN:
        return RoomObjectVariableEnum.AVATAR_DANCE;
      default:
        return RoomObjectVariableEnum.AVATAR_DANCE;
    }
  }
  get parameter() {
    if (this._snowballThrowTimer > 1) return 1;
    if (this._snowballThrowTimer === 1) return 0;
    switch (this._activityState) {
      case HumanGameObject.ACTIVITY_STATE_INVINCIBLE_AFTER_STUN:
        return 1;
      default:
        return 0;
    }
  }
  testSnowBallCollision(snowBallGameObject) {
    return !!(
      !this._isGhost &&
      this._activityState !== HumanGameObject.ACTIVITY_STATE_STUNNED &&
      this._activityState !== HumanGameObject.ACTIVITY_STATE_INVINCIBLE_AFTER_STUN &&
      snowBallGameObject.throwingHuman !== this &&
      super.testSnowBallCollision(snowBallGameObject)
    );
  }
  onSnowBallHit(snowWarGameStage, snowBallGameObject) {
    let throwingHuman = snowBallGameObject.throwingHuman;
    this.playerIsHitBySnowball(snowWarGameStage, throwingHuman, snowBallGameObject.direction360.intValue());
    throwingHuman.onHitHuman(snowWarGameStage, this);
    SnowWarEngine.playSound(HabboSoundTypesEnum.GAMES_SW_HIT1);
  }
  get collisionHeight() {
    return HumanGameObject.PLAYER_HEIGHT;
  }
  toString() {
    return ` ref:${String(this._gameObjectId)}_name:${this._name}`;
  }
};

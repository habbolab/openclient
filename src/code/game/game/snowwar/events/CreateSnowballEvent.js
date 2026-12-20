var CreateSnowballEvent = class extends SnowWarGameEvent {
  constructor(snowBallGameObjectId, human, targetX, targetY, trajectory) {
    super();
    this._human = human;
    this._targetX = targetX;
    this._targetY = targetY;
    this._trajectory = trajectory;
    this._snowBallGameObject = new SnowBallGameObject(snowBallGameObjectId);
  }
  static {
    __name(this, "CreateSnowballEvent");
  }
  _snowBallGameObject;
  dispose() {
    super.dispose();
    this._snowBallGameObject = null;
    this._human = null;
  }
  set snowBallGameObject(snowBallGameObject) {
    this._snowBallGameObject = snowBallGameObject;
  }
  apply(synchronizedGameStage) {
    if (!(
      this._snowBallGameObject == null ||
      this._human == null ||
      (this._human.isBot && (!this._human.isActive || this._human.isDefeatedBot))
    )) {
      synchronizedGameStage.addGameObject(this._snowBallGameObject.gameObjectId, this._snowBallGameObject);
      this._snowBallGameObject.isActive = true;
      this._snowBallGameObject.initialize(
        this._human.currentLocation.x,
        this._human.currentLocation.y,
        SnowBallGameObject.INITIAL_HEIGHT,
        this._trajectory,
        this._targetX,
        this._targetY,
        this._human,
      );
    }
  }
};

var CreateSnowballEvent = class extends SnowWarGameEvent {
  constructor(t, r, a, s, o) {
    super();
    this._human = r;
    this._targetX = a;
    this._targetY = s;
    this._trajectory = o;
    this._snowBallGameObject = new SnowBallGameObject(t);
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
  set snowBallGameObject(t) {
    this._snowBallGameObject = t;
  }
  apply(t) {
    if (!(
      this._snowBallGameObject == null ||
      this._human == null ||
      (this._human.isBot && (!this._human.isActive || this._human.isDefeatedBot))
    )) {
      t.addGameObject(this._snowBallGameObject.gameObjectId, this._snowBallGameObject);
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

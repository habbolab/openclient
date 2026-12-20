var HumanThrowsSnowballAtPositionEvent = class extends SnowWarGameEvent {
  constructor(human, targetX, targetY, trajectory) {
    super();
    this._human = human;
    this._targetX = targetX;
    this._targetY = targetY;
    this._trajectory = trajectory;
  }
  static {
    __name(this, "HumanThrowsSnowballAtPositionEvent");
  }
  dispose() {
    super.dispose();
    this._human = null;
  }
  apply(synchronizedGameStage) {
    if (this._human != null) {
      this._human.throwSnowball(this._targetX, this._targetY);
      this._human.startThrowTimer();
      SnowWarEngine.playSound(HabboSoundTypesEnum.GAMES_SW_THROW);
    }
  }
  get human() {
    return this._human;
  }
  get targetX() {
    return this._targetX;
  }
  get targetY() {
    return this._targetY;
  }
  get trajectory() {
    return this._trajectory;
  }
};

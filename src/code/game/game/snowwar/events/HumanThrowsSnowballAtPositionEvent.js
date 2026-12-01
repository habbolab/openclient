var HumanThrowsSnowballAtPositionEvent = class extends SnowWarGameEvent {
  constructor(t, r, a, s) {
    super();
    this._human = t;
    this._targetX = r;
    this._targetY = a;
    this._trajectory = s;
  }
  static {
    __name(this, "HumanThrowsSnowballAtPositionEvent");
  }
  dispose() {
    super.dispose();
    this._human = null;
  }
  apply(t) {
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

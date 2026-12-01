var HumanThrowsSnowballAtHumanEvent = class extends SnowWarGameEvent {
  constructor(t, r, a) {
    super();
    this._human = t;
    this._targetHuman = r;
    this._trajectory = a;
  }
  static {
    __name(this, "HumanThrowsSnowballAtHumanEvent");
  }
  dispose() {
    super.dispose();
    this._human = null;
    this._targetHuman = null;
    this._trajectory = 0;
  }
  apply(t) {
    if (!(this._human == null || this._targetHuman == null)) {
      this._human.throwSnowball(this._targetHuman.currentLocation.x, this._targetHuman.currentLocation.y);
      this._human.startThrowTimer();
      SnowWarEngine.playSound(HabboSoundTypesEnum.GAMES_SW_THROW);
    }
  }
  get human() {
    return this._human;
  }
  get targetHuman() {
    return this._targetHuman;
  }
  get trajectory() {
    return this._trajectory;
  }
};

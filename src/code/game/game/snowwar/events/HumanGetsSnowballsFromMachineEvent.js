var HumanGetsSnowballsFromMachineEvent = class extends SnowWarGameEvent {
  constructor(t, r) {
    super();
    this._human = t;
    this._snowballGiver = r;
  }
  static {
    __name(this, "HumanGetsSnowballsFromMachineEvent");
  }
  dispose() {
    super.dispose();
    this._human = null;
    this._snowballGiver = null;
  }
  apply(t) {
    if (this._human == null || this._snowballGiver == null) return;
    if (this._human.getRemainingSnowballCapacity() > 0) {
      let a = this._snowballGiver.pickupSnowballs(1);
      if (a > 0) {
        this._human.addSnowballs(a);
        let s = t.gameArena?.getExtension();
        if (s instanceof SnowWarGameArena && s.mode === 2) {
          this._human.startBotPickPosture();
        }
        let o = t.getGameObject(this._human.ghostObjectId);
        if (o instanceof HumanGameObject) {
          o.addSnowballs(a);
        }
        SnowWarEngine.playSound(HabboSoundTypesEnum.GAMES_SW_GET_SNOWBALL);
      }
    }
  }
  get human() {
    return this._human;
  }
};

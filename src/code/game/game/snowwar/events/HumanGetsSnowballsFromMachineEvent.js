var HumanGetsSnowballsFromMachineEvent = class extends SnowWarGameEvent {
  constructor(human, snowballGiver) {
    super();
    this._human = human;
    this._snowballGiver = snowballGiver;
  }
  static {
    __name(this, "HumanGetsSnowballsFromMachineEvent");
  }
  dispose() {
    super.dispose();
    this._human = null;
    this._snowballGiver = null;
  }
  apply(synchronizedGameStage) {
    if (this._human == null || this._snowballGiver == null) return;
    if (this._human.getRemainingSnowballCapacity() > 0) {
      let a = this._snowballGiver.pickupSnowballs(1);
      if (a > 0) {
        this._human.addSnowballs(a);
        let extension = synchronizedGameStage.gameArena?.getExtension();
        if (extension instanceof SnowWarGameArena && extension.mode === 2) {
          this._human.startBotPickPosture();
        }
        let gameObject = synchronizedGameStage.getGameObject(this._human.ghostObjectId);
        if (gameObject instanceof HumanGameObject) {
          gameObject.addSnowballs(a);
        }
        SnowWarEngine.playSound(HabboSoundTypesEnum.GAMES_SW_GET_SNOWBALL);
      }
    }
  }
  get human() {
    return this._human;
  }
};

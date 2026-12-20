var MachineCreatesSnowballEvent = class extends SnowWarGameEvent {
  constructor(snowballGiver) {
    super();
    this._snowballGiver = snowballGiver;
  }
  static {
    __name(this, "MachineCreatesSnowballEvent");
  }
  dispose() {
    super.dispose();
    this._snowballGiver = null;
  }
  apply(synchronizedGameStage) {
    this._snowballGiver?.createSnowball();
  }
};

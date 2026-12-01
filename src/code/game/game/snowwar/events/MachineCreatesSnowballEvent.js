var MachineCreatesSnowballEvent = class extends SnowWarGameEvent {
  constructor(t) {
    super();
    this._snowballGiver = t;
  }
  static {
    __name(this, "MachineCreatesSnowballEvent");
  }
  dispose() {
    super.dispose();
    this._snowballGiver = null;
  }
  apply(t) {
    this._snowballGiver?.createSnowball();
  }
};

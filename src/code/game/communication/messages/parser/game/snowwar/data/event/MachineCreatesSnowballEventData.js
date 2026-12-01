var MachineCreatesSnowballEventData = class extends SnowWarGameEventData {
  static {
    __name(this, "MachineCreatesSnowballEventData");
  }
  _snowBallMachineReference = 0;
  get snowBallMachineReference() {
    return this._snowBallMachineReference;
  }
  constructor(e) {
    super(e);
  }
  parse(e) {
    this._snowBallMachineReference = e.readInteger();
  }
};
SnowWarGameEventData.register(SnowWarGameEventData.MACHINE_CREATES_SNOWBALL, MachineCreatesSnowballEventData);

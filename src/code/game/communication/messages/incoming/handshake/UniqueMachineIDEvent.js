var UniqueMachineIDEvent = class extends CoreMessageEvent {
  static {
    __name(this, "UniqueMachineIDEvent");
  }
  constructor(e) {
    super(e, UniqueMachineIDParser);
  }
  getParser() {
    return this._parser;
  }
  get machineID() {
    return this.getParser().machineID;
  }
};

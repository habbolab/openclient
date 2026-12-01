var UniqueMachineIDParser = class {
  static {
    __name(this, "UniqueMachineIDParser");
  }
  _machineID = "";
  flush() {
    this._machineID = "";
    return true;
  }
  parse(e) {
    this._machineID = e.readString();
    return true;
  }
  get machineID() {
    return this._machineID;
  }
};

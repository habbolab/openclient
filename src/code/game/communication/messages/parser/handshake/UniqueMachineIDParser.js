var UniqueMachineIDParser = class {
  static {
    __name(this, "UniqueMachineIDParser");
  }
  _machineID = "";
  flush() {
    this._machineID = "";
    return true;
  }
  parse(wrapper) {
    this._machineID = wrapper.readString();
    return true;
  }
  get machineID() {
    return this._machineID;
  }
};

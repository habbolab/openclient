var VariableLeaderboardSnapshotMessageParser = class {
  static {
    __name(this, "VariableLeaderboardSnapshotMessageParser");
  }
  _descriptors = null;
  _valid = false;
  flush() {
    this._descriptors = [];
    this._valid = false;
    return true;
  }
  parse(wrapper) {
    this._valid = false;
    let t = wrapper.readInteger();
    if (t < 0 || t > 4) return false;
    for (let i = 0; i < t; i++) {
      let a = VariableLeaderboardDescriptorData.fromMessage(wrapper);
      if (a == null) return false;
      this._descriptors.push(a);
    }
    this._valid = true;
    return true;
  }
  get valid() {
    return this._valid;
  }
  get descriptors() {
    return this._descriptors.slice();
  }
};

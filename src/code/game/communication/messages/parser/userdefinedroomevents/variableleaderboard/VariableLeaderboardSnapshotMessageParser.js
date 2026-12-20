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
    let descriptorCount = wrapper.readInteger();
    if (descriptorCount < 0 || descriptorCount > 4) return false;
    for (let i = 0; i < descriptorCount; i++) {
      let descriptor = VariableLeaderboardDescriptorData.fromMessage(wrapper);
      if (descriptor == null) return false;
      this._descriptors.push(descriptor);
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

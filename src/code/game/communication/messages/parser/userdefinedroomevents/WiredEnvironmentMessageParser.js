var WiredEnvironmentMessageParser = class {
  static {
    __name(this, "WiredEnvironmentMessageParser");
  }
  _enabledAchievements = null;
  _rc6e41dd9c81a9d = null;
  _hasClickUserWired = false;
  _raba0dca219790d = false;
  flush() {
    this._hasClickUserWired = false;
    this._enabledAchievements = null;
    this._rc6e41dd9c81a9d = null;
    this._raba0dca219790d = false;
    return true;
  }
  parse(wrapper) {
    this._hasClickUserWired = wrapper.readBoolean();
    this._enabledAchievements = [];
    if (wrapper.bytesAvailable > 0) {
      let count = wrapper.readInteger();
      for (let i = 0; i < count; i += 1) this._enabledAchievements.push(wrapper.readString());
    }
    this._rc6e41dd9c81a9d = [];
    let count = wrapper.readInteger();
    for (let i = 0; i < count; i++) this._rc6e41dd9c81a9d.push(wrapper.readString());
    this._raba0dca219790d = wrapper.bytesAvailable > 0 && wrapper.readBoolean();
    return true;
  }
  get _ra295a6edfaa362() {
    return this._raba0dca219790d;
  }
  get enabledAchievements() {
    return this._hasClickUserWired;
  }
  get hasClickUserWired() {
    return this._hasClickUserWired;
  }
  get _rc1d7f530634a86() {
    return this._enabledAchievements;
  }
};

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
  parse(e) {
    this._hasClickUserWired = e.readBoolean();
    this._enabledAchievements = [];
    if (e.bytesAvailable > 0) {
      let r = e.readInteger();
      for (let a = 0; a < r; a += 1) this._enabledAchievements.push(e.readString());
    }
    this._rc6e41dd9c81a9d = [];
    let t = e.readInteger();
    for (let r = 0; r < t; r++) this._rc6e41dd9c81a9d.push(e.readString());
    this._raba0dca219790d = e.bytesAvailable > 0 && e.readBoolean();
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

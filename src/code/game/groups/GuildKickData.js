var GuildKickData = class {
  static {
    __name(this, "GuildKickData");
  }
  _kickTargetId;
  _kickGuildId;
  _targetBlocked;
  constructor(e, t, r = false) {
    this._kickTargetId = e;
    this._kickGuildId = t;
    this._targetBlocked = r;
  }
  get kickTargetId() {
    return this._kickTargetId;
  }
  get kickGuildId() {
    return this._kickGuildId;
  }
  get targetBlocked() {
    return this._targetBlocked;
  }
};

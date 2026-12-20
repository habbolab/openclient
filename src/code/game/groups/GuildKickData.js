var GuildKickData = class {
  static {
    __name(this, "GuildKickData");
  }
  _kickTargetId;
  _kickGuildId;
  _targetBlocked;
  constructor(kickTargetId, kickGuildId, targetBlocked = false) {
    this._kickTargetId = kickTargetId;
    this._kickGuildId = kickGuildId;
    this._targetBlocked = targetBlocked;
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

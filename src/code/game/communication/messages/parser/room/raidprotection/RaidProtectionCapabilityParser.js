var RaidProtectionCapabilityParser = class {
  static {
    __name(this, "RaidProtectionCapabilityParser");
  }
  _roomId = 0;
  _canManage = false;
  parse(e) {
    this._roomId = e.readInteger();
    this._canManage = e.readBoolean();
    return true;
  }
  flush() {
    this._roomId = 0;
    this._canManage = false;
    return true;
  }
  get roomId() {
    return this._roomId;
  }
  get canManage() {
    return this._canManage;
  }
};

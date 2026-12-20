var SaveRaidProtectionSettingsComposer = class {
  static {
    __name(this, "SaveRaidProtectionSettingsComposer");
  }
  _array = [];
  constructor(
    roomId,
    enabled,
    detectionSensitivity,
    actionType,
    banDurationSeconds,
    guardEnabled,
    guardDurationSeconds,
    guardSensitivity,
    confirmed,
  ) {
    this._array.push(roomId);
    this._array.push(enabled);
    this._array.push(detectionSensitivity);
    this._array.push(actionType);
    this._array.push(banDurationSeconds);
    this._array.push(guardEnabled);
    this._array.push(guardDurationSeconds);
    this._array.push(guardSensitivity);
    this._array.push(confirmed);
  }
  getMessageArray() {
    return this._array;
  }
  dispose() {
    this._array = null;
  }
  get disposed() {
    return this._array === null;
  }
};

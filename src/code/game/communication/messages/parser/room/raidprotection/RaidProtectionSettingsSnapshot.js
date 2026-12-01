var RaidProtectionSettingsSnapshot = class RaidProtectionSettingsSnapshot {
  static {
    __name(this, "RaidProtectionSettingsSnapshot");
  }
  constructor(e, t, r, a, s, o, d, c, f, l) {
    this._roomId = e;
    this._enabled = t;
    this._detectionSensitivity = r;
    this._actionType = a;
    this._banDurationSeconds = s;
    this._guardEnabled = o;
    this._guardDurationSeconds = d;
    this._guardSensitivity = c;
    this._incidentActive = f;
    this._lastRaidAtEpochSeconds = l;
  }
  static SENSITIVITY_LOW = 0;
  static SENSITIVITY_MEDIUM = 1;
  static SENSITIVITY_HIGH = 2;
  static ACTION_KICK = 0;
  static ACTION_TEMPORARY_BAN = 1;
  static readFromMessage(e) {
    return RaidProtectionSettingsSnapshot.readAfterRoomId(e.readInteger(), e);
  }
  static readAfterRoomId(e, t) {
    return new RaidProtectionSettingsSnapshot(
      e,
      t.readBoolean(),
      t.readInteger(),
      t.readInteger(),
      t.readInteger(),
      t.readBoolean(),
      t.readInteger(),
      t.readInteger(),
      t.readBoolean(),
      t.readInteger(),
    );
  }
  get roomId() {
    return this._roomId;
  }
  get enabled() {
    return this._enabled;
  }
  get detectionSensitivity() {
    return this._detectionSensitivity;
  }
  get actionType() {
    return this._actionType;
  }
  get banDurationSeconds() {
    return this._banDurationSeconds;
  }
  get guardEnabled() {
    return this._guardEnabled;
  }
  get guardDurationSeconds() {
    return this._guardDurationSeconds;
  }
  get guardSensitivity() {
    return this._guardSensitivity;
  }
  get incidentActive() {
    return this._incidentActive;
  }
  get lastRaidAtEpochSeconds() {
    return this._lastRaidAtEpochSeconds;
  }
};

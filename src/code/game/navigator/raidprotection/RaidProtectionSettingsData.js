var RaidProtectionSettingsData = class RaidProtectionSettingsData {
  constructor(
    roomId,
    enabled,
    detectionSensitivity,
    actionType,
    banDurationSeconds,
    guardEnabled,
    guardDurationSeconds,
    guardSensitivity,
    incidentActive,
    lastRaidAtEpochSeconds,
  ) {
    this._roomId = roomId;
    this._enabled = enabled;
    this._detectionSensitivity = detectionSensitivity;
    this._actionType = actionType;
    this._banDurationSeconds = banDurationSeconds;
    this._guardEnabled = guardEnabled;
    this._guardDurationSeconds = guardDurationSeconds;
    this._guardSensitivity = guardSensitivity;
    this._incidentActive = incidentActive;
    this._lastRaidAtEpochSeconds = lastRaidAtEpochSeconds;
  }
  static {
    __name(this, "RaidProtectionSettingsData");
  }
  static SENSITIVITY_LOW = 0;
  static SENSITIVITY_MEDIUM = 1;
  static SENSITIVITY_HIGH = 2;
  static ACTION_KICK = 0;
  static ACTION_TEMPORARY_BAN = 1;
  static fromSnapshot(raidProtectionSettingsSnapshot) {
    return new RaidProtectionSettingsData(
      raidProtectionSettingsSnapshot.roomId,
      raidProtectionSettingsSnapshot.enabled,
      raidProtectionSettingsSnapshot.detectionSensitivity,
      raidProtectionSettingsSnapshot.actionType,
      raidProtectionSettingsSnapshot.banDurationSeconds,
      raidProtectionSettingsSnapshot.guardEnabled,
      raidProtectionSettingsSnapshot.guardDurationSeconds,
      raidProtectionSettingsSnapshot.guardSensitivity,
      raidProtectionSettingsSnapshot.incidentActive,
      raidProtectionSettingsSnapshot.lastRaidAtEpochSeconds,
    );
  }
  matchesEditable(raidProtectionSettingsData) {
    return (
      raidProtectionSettingsData !== null &&
      this._enabled === raidProtectionSettingsData.enabled &&
      this._detectionSensitivity === raidProtectionSettingsData.detectionSensitivity &&
      this._actionType === raidProtectionSettingsData.actionType &&
      this._banDurationSeconds === raidProtectionSettingsData.banDurationSeconds &&
      this._guardEnabled === raidProtectionSettingsData.guardEnabled &&
      this._guardDurationSeconds === raidProtectionSettingsData.guardDurationSeconds &&
      this._guardSensitivity === raidProtectionSettingsData.guardSensitivity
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

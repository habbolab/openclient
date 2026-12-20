var RaidProtectionSettingsController = class RaidProtectionSettingsController extends EventDispatcher {
  constructor(navigator, configuration) {
    super();
    this._navigator = navigator;
    this._configuration = configuration;
    this._isFeatureEnabled = this._configuration.getBoolean("raid.protection.enabled");
    this._events = [
      new RaidProtectionCapabilityEvent((event) => this.onCapability(event)),
      new RaidProtectionSettingsEvent((event) => this.onSettings(event)),
      new RaidProtectionSettingsResultEvent((event) => this.onResult(event)),
    ];
    for (let s of this._events) this._navigator.communication.addHabboConnectionMessageEvent(s);
    let events = this._navigator.roomSessionManager.events;
    events.addEventListener(RoomSessionEvent.CREATED, this.onSession);
    events.addEventListener(RoomSessionEvent.STARTED, this.onSession);
    events.addEventListener(RoomSessionEvent.ENDED, this.onSession);
    this._configuration.events.addEventListener(
      HabboConfigurationEvent.CONFIGURATION_LOADED,
      this.onConfigurationLoaded,
    );
  }
  static {
    __name(this, "RaidProtectionSettingsController");
  }
  static STATE_CHANGED = "RPSE_STATE_CHANGED";
  static SENSITIVITY_VALUES = [0, 1, 2];
  static ACTION_VALUES = [0, 1];
  static BAN_DURATION_VALUES = [300, 900, 1800, 3600, 10800, 21600, 43200, 86400, 259200, 604800];
  static GUARD_DURATION_VALUES = [300, 900, 1800, 3600, 10800];
  _events;
  _capabilities = new Map();
  _settings = new Map();
  _requestedSettingsRoomId = 0;
  _savingRoomId = 0;
  _pendingSaveData = null;
  _pendingSavePreviousData = null;
  _confirmWindow = null;
  _view = null;
  _isFeatureEnabled;
  _disposed = false;
  get disposed() {
    return this._disposed;
  }
  get isFeatureEnabled() {
    return this._isFeatureEnabled;
  }
  canManage(t) {
    return this._isFeatureEnabled && this.isLiveCurrentRoom(t) && this._capabilities.get(t) === true;
  }
  openFromLink(t) {
    if (t === null || !/^\d+$/.test(t)) return;
    let r = Number(t);
    if (r <= 0 || r > 2147483647) return;
    let a = Math.trunc(r);
    if (!(
      !this._isFeatureEnabled ||
      !this.isCurrentEnteredRoom(a) ||
      !this.canManage(a) ||
      this._requestedSettingsRoomId === a
    )) {
      this._requestedSettingsRoomId = a;
      this._view?.hide();
      this.send(new GetRaidProtectionSettingsComposer(a));
    }
  }
  requestSave(pendingSaveData) {
    let r = pendingSaveData === null ? null : (this._settings.get(pendingSaveData.roomId) ?? null);
    if (!(r === null || !this.valid(pendingSaveData))) {
      if (
        !this._isFeatureEnabled ||
        !this.isCurrentEnteredRoom(pendingSaveData.roomId) ||
        !this.canManage(pendingSaveData.roomId)
      ) {
        this.clearRoom(pendingSaveData.roomId);
        return;
      }
      if (this._savingRoomId === 0) {
        if (!r.enabled && pendingSaveData.enabled) {
          this._pendingSaveData = pendingSaveData;
          this._pendingSavePreviousData = r;
          this._view.setSaveOutstanding(true);
          let localization = this._navigator.localization.getLocalization(
            r.incidentActive ? "raid.protection.settings.confirm.active" : "raid.protection.settings.confirm.inactive",
          );
          this._confirmWindow = this._navigator.windowManager.confirm(
            "${raid.protection.settings.confirm.title}",
            localization,
            0,
            this.onConfirmation,
          );
          return;
        }
        this.sendSave(pendingSaveData, false);
      }
    }
  }
  close() {
    this._requestedSettingsRoomId = 0;
    this.cancelConfirmation();
    this._view?.hide();
  }
  onConfirmation = __name((t, r) => {
    t.dispose();
    this._confirmWindow = null;
    let pendingSaveData = this._pendingSaveData;
    let pendingSavePreviousData = this._pendingSavePreviousData;
    this._pendingSaveData = null;
    this._pendingSavePreviousData = null;
    if (
      r.type === WindowEvent.WINDOW_EVENT_OK &&
      pendingSaveData !== null &&
      pendingSavePreviousData !== null &&
      this._settings.get(pendingSaveData.roomId) === pendingSavePreviousData &&
      !pendingSavePreviousData.enabled &&
      this._isFeatureEnabled &&
      this.isCurrentEnteredRoom(pendingSaveData.roomId) &&
      this.canManage(pendingSaveData.roomId) &&
      this._savingRoomId === 0
    ) {
      this.sendSave(pendingSaveData, true);
    } else {
      if (this._view && this._savingRoomId === 0) {
        this._view.setSaveOutstanding(false);
      }
    }
  }, "onConfirmation");
  sendSave(raidProtectionSettingsData, r) {
    this._savingRoomId = raidProtectionSettingsData.roomId;
    this._view?.setSaveOutstanding(true);
    this.send(
      new SaveRaidProtectionSettingsComposer(
        raidProtectionSettingsData.roomId,
        raidProtectionSettingsData.enabled,
        raidProtectionSettingsData.detectionSensitivity,
        raidProtectionSettingsData.actionType,
        raidProtectionSettingsData.banDurationSeconds,
        raidProtectionSettingsData.guardEnabled,
        raidProtectionSettingsData.guardDurationSeconds,
        raidProtectionSettingsData.guardSensitivity,
        r,
      ),
    );
  }
  onCapability(raidProtectionCapabilityEvent) {
    let parser = raidProtectionCapabilityEvent.getParser();
    let roomId = parser.roomId;
    if (!(!this._isFeatureEnabled || !this.isLiveCurrentRoom(roomId))) {
      this.clearOtherRooms(roomId);
      if (parser.canManage) {
        this._capabilities.set(roomId, true);
      } else {
        this.clearRoom(roomId);
      }
      this.dispatchEvent(new FlashEvent(RaidProtectionSettingsController.STATE_CHANGED));
    }
  }
  onSettings(raidProtectionSettingsEvent) {
    let r = RaidProtectionSettingsData.fromSnapshot(raidProtectionSettingsEvent.getParser().settings);
    if (!(!this._isFeatureEnabled || !this.isCurrentEnteredRoom(r.roomId) || !this.canManage(r.roomId))) {
      this.cancelConfirmation();
      this._settings.set(r.roomId, r);
      if (this._requestedSettingsRoomId === r.roomId) {
        this._requestedSettingsRoomId = 0;
        this._view ??= new RaidProtectionSettingsView(this, this._navigator);
        this._view.update(r);
        this._view.show();
      } else {
        if (this._view?.isShowingRoom(r.roomId)) {
          this._view.update(r);
        }
      }
    }
  }
  onResult(raidProtectionSettingsResultEvent) {
    let resultCode = raidProtectionSettingsResultEvent.getParser().resultCode;
    let a = RaidProtectionSettingsData.fromSnapshot(raidProtectionSettingsResultEvent.getParser().settings);
    if (!(
      a.roomId !== this._savingRoomId ||
      !this._isFeatureEnabled ||
      !this.isCurrentEnteredRoom(a.roomId) ||
      !this.canManage(a.roomId)
    )) {
      this.completePendingSave();
      this._settings.set(a.roomId, a);
      if (this._view?.isShowingRoom(a.roomId)) {
        this._view.update(a);
        if (resultCode === 0) {
          this.close();
        }
      }
    }
  }
  onSession = __name((t) => {
    this.handleSessionEvent(t);
  }, "onSession");
  handleSessionEvent(event) {
    if (event.type === RoomSessionEvent.ENDED) {
      this.clearRoom(event.session.roomId);
    } else {
      this.clearOtherRooms(event.session.roomId);
      this.cancelConfirmation();
      this._view?.hide();
    }
    this.dispatchEvent(new FlashEvent(RaidProtectionSettingsController.STATE_CHANGED));
  }
  onConfigurationLoaded = __name(() => {
    let boolean = this._configuration.getBoolean("raid.protection.enabled");
    if (boolean !== this._isFeatureEnabled) {
      this._isFeatureEnabled = boolean;
      this.clearAll();
      this.dispatchEvent(new FlashEvent(RaidProtectionSettingsController.STATE_CHANGED));
    }
  }, "onConfigurationLoaded");
  valid(raidProtectionSettingsData) {
    return (
      raidProtectionSettingsData !== null &&
      RaidProtectionSettingsController.SENSITIVITY_VALUES.indexOf(raidProtectionSettingsData.detectionSensitivity) !==
        -1 &&
      RaidProtectionSettingsController.ACTION_VALUES.indexOf(raidProtectionSettingsData.actionType) !== -1 &&
      RaidProtectionSettingsController.BAN_DURATION_VALUES.indexOf(raidProtectionSettingsData.banDurationSeconds) !==
        -1 &&
      RaidProtectionSettingsController.GUARD_DURATION_VALUES.indexOf(
        raidProtectionSettingsData.guardDurationSeconds,
      ) !== -1 &&
      RaidProtectionSettingsController.SENSITIVITY_VALUES.indexOf(raidProtectionSettingsData.guardSensitivity) !== -1
    );
  }
  isLiveCurrentRoom(t) {
    let session = this._navigator.roomSessionManager.getSession(t);
    return (
      t > 0 &&
      this._navigator.data.currentRoomId === t &&
      session !== null &&
      session.state === RoomSessionEvent.STARTED
    );
  }
  isCurrentEnteredRoom(t) {
    return (
      this.isLiveCurrentRoom(t) &&
      this._navigator.data.enteredGuestRoom !== null &&
      this._navigator.data.enteredGuestRoom.flatId === t
    );
  }
  clearOtherRooms(t) {
    for (let r of this._capabilities.keys())
      if (r !== t) {
        this.clearRoom(r);
      }
    for (let r of this._settings.keys())
      if (r !== t) {
        this.clearRoom(r);
      }
    if (this._requestedSettingsRoomId !== 0 && this._requestedSettingsRoomId !== t) {
      this._requestedSettingsRoomId = 0;
    }
    if (this._savingRoomId !== 0 && this._savingRoomId !== t) {
      this.completePendingSave();
    }
    if (this._pendingSaveData && this._pendingSaveData.roomId !== t) {
      this.cancelConfirmation();
    }
  }
  clearRoom(t) {
    this._capabilities.delete(t);
    this._settings.delete(t);
    if (this._requestedSettingsRoomId === t) {
      this._requestedSettingsRoomId = 0;
    }
    if (this._savingRoomId === t) {
      this.completePendingSave();
    }
    if (this._pendingSaveData?.roomId === t) {
      this.cancelConfirmation();
    }
    if (this._view?.isShowingRoom(t)) {
      this._view.hide();
    }
  }
  clearAll() {
    this._capabilities = new Map();
    this._settings = new Map();
    this._requestedSettingsRoomId = 0;
    this.completePendingSave();
    this.cancelConfirmation();
    this._view?.hide();
  }
  completePendingSave() {
    this._savingRoomId = 0;
    this._view?.setSaveOutstanding(false);
  }
  cancelConfirmation() {
    if (this._confirmWindow) {
      this._confirmWindow.dispose();
      this._confirmWindow = null;
    }
    this._pendingSaveData = null;
    this._pendingSavePreviousData = null;
    if (this._view && this._savingRoomId === 0) {
      this._view.setSaveOutstanding(false);
    }
  }
  send(messageComposer) {
    this._navigator.send(messageComposer);
  }
  dispose() {
    if (this._disposed) return;
    this._disposed = true;
    for (let r of this._events) this._navigator.communication.removeHabboConnectionMessageEvent(r);
    let events = this._navigator.roomSessionManager.events;
    events.removeEventListener(RoomSessionEvent.CREATED, this.onSession);
    events.removeEventListener(RoomSessionEvent.STARTED, this.onSession);
    events.removeEventListener(RoomSessionEvent.ENDED, this.onSession);
    this._configuration.events.removeEventListener(
      HabboConfigurationEvent.CONFIGURATION_LOADED,
      this.onConfigurationLoaded,
    );
    this.cancelConfirmation();
    if (this._view) {
      this._view.dispose();
      this._view = null;
    }
    this._events = null;
    this._capabilities = null;
    this._settings = null;
    this._configuration = null;
    this._navigator = null;
  }
};

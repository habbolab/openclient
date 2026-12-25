var WiredEnvironment = class WiredEnvironment {
  static {
    __name(this, "WiredEnvironment");
  }
  static CLICK_USER_DEFAULT = 0;
  static CLICK_USER_CLICK_WALK_BEHIND = 1;
  static CLICK_USER_PASS_THROUGH = 2;
  static CLICK_FURNI_DEFAULT = 0;
  static CLICK_FURNI_PASS_THROUGH = 1;
  static CLICK_SETTINGS_SOURCE_ID = "wired_env";
  static CLICK_SETTINGS_NOTIFICATION_TOGGLE_ID = "wired_click_settings_toggle";
  _disposed = false;
  _events;
  _messageEvents;
  _hasClickUserWired = false;
  _serverConfirmedInputKeys = [];
  _achievements = [];
  _clickUserOption = WiredEnvironment.CLICK_USER_DEFAULT;
  _clickFurniOption = WiredEnvironment.CLICK_FURNI_DEFAULT;
  _clickSettingsIgnored = false;
  _hideClickSettingsTimeout = null;
  _messageEventsRegistered = false;
  constructor(events) {
    this._events = events;
    this._messageEvents = [
      new WiredEnvironmentMessageEvent((event) => this.onWiredEnvironmentEvent(event)),
      new WiredClickUserResponseEvent((event) => this.onWiredClickUserResponseEvent(event)),
      new WiredClickSettingsMessageEvent((event) => this.onWiredClickSettingsEvent(event)),
    ];
    this.registerMessageEvents();
  }
  get disposed() {
    return this._disposed;
  }
  get achievements() {
    return this._achievements;
  }
  get hasClickUserWired() {
    return this._hasClickUserWired;
  }
  get clickUserOption() {
    return this._clickSettingsIgnored ? WiredEnvironment.CLICK_USER_DEFAULT : this._clickUserOption;
  }
  get clickFurniOption() {
    return this._clickFurniOption;
  }
  leaveRoom() {
    this._serverConfirmedInputKeys.length = 0;
    let clickSettingsIgnored = this._clickSettingsIgnored;
    this.hideClickSettingsIfInactive();
    this._clickSettingsIgnored = false;
    this.clearHideClickSettingsTimeout();
    if (
      this._clickUserOption !== WiredEnvironment.CLICK_USER_DEFAULT ||
      this._clickFurniOption !== WiredEnvironment.CLICK_FURNI_DEFAULT ||
      clickSettingsIgnored
    ) {
      this._clickUserOption = WiredEnvironment.CLICK_USER_DEFAULT;
      this._clickFurniOption = WiredEnvironment.CLICK_FURNI_DEFAULT;
      this.applyClickSettings(this._clickUserOption, this._clickFurniOption);
    }
  }
  isInputHandledByServer(inputKey) {
    return this._serverConfirmedInputKeys.includes(inputKey);
  }
  clear() {
    this._serverConfirmedInputKeys.length = 0;
    this._hasClickUserWired = false;
  }
  onCommunicationReady() {
    this.registerMessageEvents();
  }
  dispose() {
    if (!this._disposed) {
      this._disposed = true;
      this._serverConfirmedInputKeys.length = 0;
      this._hasClickUserWired = false;
      this.clearHideClickSettingsTimeout();
      this.unregisterMessageEvents();
      this._messageEvents = null;
      this._events = null;
    }
  }
  registerMessageEvents() {
    if (!(this._messageEventsRegistered || this._events?.communication == null)) {
      for (let messageEvent of this._messageEvents ?? [])
        this._events.communication.addHabboConnectionMessageEvent(messageEvent);
      this._messageEventsRegistered = true;
    }
  }
  unregisterMessageEvents() {
    if (!(!this._messageEventsRegistered || this._events?.communication == null)) {
      for (let messageEvent of this._messageEvents ?? [])
        this._events.communication.removeHabboConnectionMessageEvent(messageEvent);
      this._messageEventsRegistered = false;
    }
  }
  onWiredClickSettingsEvent = __name((event) => {
    let parser = event.getParser();
    let changed = this._clickUserOption !== parser.userOption || this._clickFurniOption !== parser.furniOption;
    if (this._clickSettingsIgnored && !this._events.wiredMenu.hasWritePermission) {
      this._clickSettingsIgnored = false;
      changed = true;
      this.hideClickSettingsIfInactive();
    }
    if (!changed) return;
    this._clickUserOption = parser.userOption;
    this._clickFurniOption = parser.furniOption;
    let active = this.hasActiveClickSettings();
    if (!active) {
      this.clearHideClickSettingsTimeout();
      this._hideClickSettingsTimeout = setTimeout(() => this.onHideClickSettingsTimeout(), 3e3);
    }
    if (!this._clickSettingsIgnored) this.applyClickSettings(this._clickUserOption, this._clickFurniOption);
    else {
      let message = active
        ? `${this._events.localization.getLocalization("notification.click_settings_ignored")} ${this._events.localization.getLocalization("notification.click_settings")}`
        : "${notification.click_settings}";
      this._events.notifications.addItem(message, NotificationType.WIRED);
      return;
    }
    if (this._events.wiredMenu.hasWritePermission && active) {
      this._events.notifications.addItem("${notification.click_settings}", NotificationType.WIRED, null, null, {
        [NotificationExtraDataKey.ID]: WiredEnvironment.CLICK_SETTINGS_NOTIFICATION_TOGGLE_ID,
        [NotificationExtraDataKey.STAY]: true,
        [NotificationExtraDataKey.TOGGLE_BUTTON_CALLBACK]: this.onToggleClickSettingsNotification,
      });
      return;
    }
    this._events.notifications.addItem("${notification.click_settings}", NotificationType.WIRED);
  }, "onWiredClickSettingsEvent");
  onHideClickSettingsTimeout() {
    this._hideClickSettingsTimeout = null;
    !this.hasActiveClickSettings() && ((this._clickSettingsIgnored = false), this.hideClickSettingsIfInactive());
  }
  onToggleClickSettingsNotification = __name((clickSettingsIgnored) => {
    this._clickSettingsIgnored = clickSettingsIgnored;
    if (this._clickSettingsIgnored) {
      this.applyClickSettings(WiredEnvironment.CLICK_USER_DEFAULT, WiredEnvironment.CLICK_FURNI_DEFAULT);
      return;
    }
    this.applyClickSettings(this._clickUserOption, this._clickFurniOption);
  }, "onToggleClickSettingsNotification");
  hasActiveClickSettings() {
    return (
      this._clickUserOption !== WiredEnvironment.CLICK_USER_DEFAULT ||
      this._clickFurniOption !== WiredEnvironment.CLICK_FURNI_DEFAULT
    );
  }
  applyClickSettings(userOption, furniOption) {
    this._events.roomEngine.setClickSettings(
      WiredEnvironment.CLICK_SETTINGS_SOURCE_ID,
      userOption === WiredEnvironment.CLICK_USER_PASS_THROUGH,
      furniOption === WiredEnvironment.CLICK_FURNI_PASS_THROUGH,
    );
  }
  clearHideClickSettingsTimeout() {
    if (this._hideClickSettingsTimeout != null) {
      clearTimeout(this._hideClickSettingsTimeout);
      this._hideClickSettingsTimeout = null;
    }
  }
  hideClickSettingsIfInactive() {
    this._events?.notifications.removeNotificationById(WiredEnvironment.CLICK_SETTINGS_NOTIFICATION_TOGGLE_ID);
  }
  onWiredEnvironmentEvent = __name((event) => {
    let parser = event.getParser();
    this._hasClickUserWired = parser.hasClickUserWired;
    this._serverConfirmedInputKeys = parser._allowedInputKeys ?? [];
    this._achievements = parser.enabledAchievementNames ?? [];
    this._events.events.dispatchEvent?.(
      new WiredAchievementsUpdatedEvent(WiredAchievementsUpdatedEvent.WIRED_ACHIEVEMENTS_UPDATED, this._achievements),
    );
  }, "onWiredEnvironmentEvent");
  onWiredClickUserResponseEvent = __name((event) => {
    let parser = event.getParser();
    this._events.events.dispatchEvent?.(
      new WiredUserClickHandledEvent(
        WiredUserClickHandledEvent.WIRED_USER_CLICK_HANDLED,
        parser.index,
        parser.openMenu,
        parser.menu ?? [],
      ),
    );
  }, "onWiredClickUserResponseEvent");
};

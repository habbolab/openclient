var WiredMenuSettingsTab = class extends WiredMenuDefaultTab {
  static {
    __name(this, "WiredMenuSettingsTab");
  }
  MODIFY_PERMISSION_OPTIONS = [
    RoomControllerLevelEnum.ROOM_CONTROLLER,
    RoomControllerLevelEnum.GUILD_MEMBER,
    RoomControllerLevelEnum.GUILD_ADMIN,
  ];
  READ_PERMISSION_OPTIONS = [
    RoomControllerLevelEnum.NOT_CONTROLLER,
    RoomControllerLevelEnum.ROOM_CONTROLLER,
    RoomControllerLevelEnum.GUILD_MEMBER,
    RoomControllerLevelEnum.GUILD_ADMIN,
  ];
  _modifyPermissionMask = -1;
  _readPermissionMask = -1;
  _timezone = null;
  _ignoringCheckboxEvents = false;
  _ignoringTimezoneEvents = false;
  _ignoringUiStyleEvents = false;
  constructor(wiredMenuController, container) {
    super(wiredMenuController, container);
    this.addMessageEvent(new WiredRoomSettingsEvent((event) => this.onWiredSettings(event)));
    this.updateLoadingState();
    this.requestData();
    for (let modifyOption of this.MODIFY_PERMISSION_OPTIONS) {
      let modifyCheckbox = this.getModifyCheckbox(modifyOption);
      modifyCheckbox.addEventListener(WindowEvent.WINDOW_EVENT_SELECTED, this.onPermissionsChanged);
      modifyCheckbox.addEventListener(WindowEvent.WINDOW_EVENT_UNSELECTED, this.onPermissionsChanged);
    }
    for (let readOption of this.READ_PERMISSION_OPTIONS) {
      let readCheckbox = this.getReadCheckbox(readOption);
      readCheckbox.addEventListener(WindowEvent.WINDOW_EVENT_SELECTED, this.onPermissionsChanged);
      readCheckbox.addEventListener(WindowEvent.WINDOW_EVENT_UNSELECTED, this.onPermissionsChanged);
    }
    this.toolbarCheckbox.addEventListener(WindowEvent.WINDOW_EVENT_SELECTED, this.onPreferencesChanged);
    this.toolbarCheckbox.addEventListener(WindowEvent.WINDOW_EVENT_UNSELECTED, this.onPreferencesChanged);
    this.wiredInspectButton.addEventListener(WindowEvent.WINDOW_EVENT_SELECTED, this.onPreferencesChanged);
    this.wiredInspectButton.addEventListener(WindowEvent.WINDOW_EVENT_UNSELECTED, this.onPreferencesChanged);
    this.playtestCheckbox.addEventListener(WindowEvent.WINDOW_EVENT_SELECTED, this.onPreferencesChanged);
    this.playtestCheckbox.addEventListener(WindowEvent.WINDOW_EVENT_UNSELECTED, this.onPreferencesChanged);
    this.allNotificationsCheckbox.addEventListener(WindowEvent.WINDOW_EVENT_SELECTED, this.onPreferencesChanged);
    this.allNotificationsCheckbox.addEventListener(WindowEvent.WINDOW_EVENT_UNSELECTED, this.onPreferencesChanged);
    this.uiStyleDropdown.addEventListener(WindowEvent.WINDOW_EVENT_SELECTED, this.onPreferencesChanged);
    this.saveReloadButton.addEventListener(WindowMouseEvent.CLICK, this.onClickReload);
    this.rollbackButton.addEventListener(WindowMouseEvent.CLICK, this.onClickRollback);
    this.timezoneDropdown.addEventListener(WindowEvent.WINDOW_EVENT_SELECTED, this.onSelectTimezone);
  }
  permissionsUpdated() {
    this.updateButtonsUI();
  }
  isDataReady() {
    return this._modifyPermissionMask !== -1 && this._readPermissionMask !== -1 && this._timezone != null;
  }
  startViewing() {
    super.startViewing();
    if (!this.isLoading) {
      this.updateUiStyleUI();
    }
  }
  initializeInterface() {
    this.updatePermissionsUI();
    this.updatePreferencesUI();
    this.updateTimezoneUI();
    this.updateButtonsUI();
    this.updateUiStyleUI();
  }
  updatePreferencesUI() {
    this._ignoringCheckboxEvents = true;
    RoomEventsUtil.select(this.toolbarCheckbox, this.controller.wiredMenuButton);
    RoomEventsUtil.select(this.wiredInspectButton, this.controller.wiredInspectButton);
    RoomEventsUtil.select(this.playtestCheckbox, this.controller.playTestMode);
    RoomEventsUtil.select(this.allNotificationsCheckbox, this.controller.wiredWhisperDisabled);
    this._ignoringCheckboxEvents = false;
  }
  onClickRollback = __name((event) => {
    this.controller.windowManager.confirm(
      "${wiredmenu.settings.room_state.roll_back}",
      "${wiredmenu.settings.room_state.roll_back.warning}",
      0,
      this.onRollbackConfirmed,
    ).titleBarColor = 13909337;
  }, "onClickRollback");
  onRollbackConfirmed = __name((alert, event) => {
    if (event.type === WindowEvent.WINDOW_EVENT_OK) {
      this.controller.send(new WiredUpdateRoomComposer(true));
    }
    alert.dispose();
  }, "onRollbackConfirmed");
  onClickReload = __name((event) => {
    this.controller.send(new WiredUpdateRoomComposer(false));
  }, "onClickReload");
  onWiredSettings(wiredRoomSettingsEvent) {
    let parser = wiredRoomSettingsEvent.getParser();
    this._modifyPermissionMask = parser.modifyPermissionMask;
    this._readPermissionMask = parser.readPermissionMask;
    this._timezone = parser.timezone;
    this.updateLoadingState();
  }
  requestData() {
    this.controller.send(new WiredGetRoomSettingsMessageComposer());
  }
  onPermissionsChanged = __name((event) => {
    if (this._ignoringCheckboxEvents) return;
    let target = event.target;
    let level = target.id;
    let isModify = target.name.indexOf("modify_") === 0;
    let isSelected = event.type === WindowEvent.WINDOW_EVENT_SELECTED;
    if (isModify) {
      if (isSelected) {
        this._modifyPermissionMask |= 1 << level;
      } else {
        this._modifyPermissionMask &= ~(1 << level);
      }
    } else {
      if (isSelected) {
        this._readPermissionMask |= 1 << level;
      } else {
        this._readPermissionMask &= ~(1 << level);
      }
    }
    this.updatePermissionsUI();
    this.updateTimezoneUI();
    this.controller.send(
      new WiredSetRoomSettingsMessageComposer(this._modifyPermissionMask, this._readPermissionMask, this._timezone),
    );
  }, "onPermissionsChanged");
  onSelectTimezone = __name((event) => {
    if (this._ignoringTimezoneEvents) return;
    let selection = this.timezoneDropdown.selection;
    if (selection < 0 || selection >= this.timezoneDropdown.numMenuItems) {
      this._timezone = "";
    } else {
      this._timezone = this.timezoneDropdown.enumerateSelection()[selection];
    }
    this.controller.send(
      new WiredSetRoomSettingsMessageComposer(this._modifyPermissionMask, this._readPermissionMask, this._timezone),
    );
  }, "onSelectTimezone");
  updateButtonsUI() {
    let isOwnerOrStaff = this.controller.isRoomOwnerOrStaff();
    let hasWritePermission = this.controller.hasWritePermission;
    RoomEventsUtil.disableSection(this.saveReloadButton, !hasWritePermission);
    RoomEventsUtil.disableSection(this.rollbackButton, !isOwnerOrStaff);
  }
  updateTimezoneUI() {
    this._ignoringTimezoneEvents = true;
    let property = this.controller.getProperty("wired.timezones");
    let configuredTimezones = property == null || property === "" ? ["UTC"] : property.split(",");
    let timezones = [];
    if (this._timezone !== "") {
      timezones.push(this._timezone);
    }
    for (let timezone of configuredTimezones)
      if (timezone !== this._timezone) {
        timezones.push(timezone);
      }
    this.timezoneDropdown.populateWithVector(timezones);
    if (timezones.length > 0) {
      this.timezoneDropdown.selection = 0;
    }
    RoomEventsUtil.disableSection(this.timezoneDropdown, timezones.length < 2 || !this.timezoneContainer.isEnabled());
    this._ignoringTimezoneEvents = false;
  }
  updateUiStyleUI() {
    this._ignoringUiStyleEvents = true;
    let localization = this.localization.getLocalization(
      "wiredmenu.settings.preferences.wired_style.midnight",
      "Midnight",
    );
    let defaultStyleName = UserDefinedRoomEventsCtrl.isHolidaySeason
      ? this.localization.getLocalization("wiredmenu.settings.preferences.wired_style.holidays", "Holidays")
      : localization;
    let styleNames = [
      this.localization.getLocalizationWithParams(
        "wiredmenu.settings.preferences.wired_style.default",
        "Default (" + defaultStyleName + ")",
        "name",
        defaultStyleName,
      ),
      this.localization.getLocalization("wiredmenu.settings.preferences.wired_style.light", "Light"),
      this.localization.getLocalization("wiredmenu.settings.preferences.wired_style.dark", "Dark"),
      localization,
      this.localization.getLocalization("wiredmenu.settings.preferences.wired_style.twilight", "Twilight"),
      this.localization.getLocalization("wiredmenu.settings.preferences.wired_style.forest", "Forest"),
      this.localization.getLocalization("wiredmenu.settings.preferences.wired_style.rose", "Rose"),
      this.localization.getLocalization("wiredmenu.settings.preferences.wired_style.frost", "Frost"),
      this.localization.getLocalization("wiredmenu.settings.preferences.wired_style.crimson", "Crimson"),
    ];
    this.uiStyleDropdown.populate(styleNames);
    this.uiStyleDropdown.selection = UserDefinedRoomEventsCtrl.STYLE_KEYS.indexOf(this.controller.uiStyle);
    this._ignoringUiStyleEvents = false;
  }
  updatePermissionsUI() {
    this._ignoringCheckboxEvents = true;
    this.selectedModifyMask = this._modifyPermissionMask;
    this.selectedReadMask = this._readPermissionMask;
    let isOwnerOrStaff = this.controller.isRoomOwnerOrStaff();
    RoomEventsUtil.disableSection(this.modifySettingsContainer, !isOwnerOrStaff);
    RoomEventsUtil.disableSection(this.readSettingsContainer, !isOwnerOrStaff);
    RoomEventsUtil.disableSection(this.timezoneContainer, !isOwnerOrStaff);
    if (this.getModifyCheckbox(RoomControllerLevelEnum.GUILD_MEMBER).isSelected) {
      this.getModifyCheckbox(RoomControllerLevelEnum.GUILD_ADMIN).select();
      RoomEventsUtil.disableSection(this.getModifyCheckbox(RoomControllerLevelEnum.GUILD_ADMIN));
    }
    if (this.getReadCheckbox(RoomControllerLevelEnum.GUILD_MEMBER).isSelected) {
      this.getReadCheckbox(RoomControllerLevelEnum.GUILD_ADMIN).select();
      RoomEventsUtil.disableSection(this.getReadCheckbox(RoomControllerLevelEnum.GUILD_ADMIN));
    }
    if (this.getReadCheckbox(RoomControllerLevelEnum.NOT_CONTROLLER).isSelected)
      for (let readOption of this.READ_PERMISSION_OPTIONS) {
        if (readOption === RoomControllerLevelEnum.NOT_CONTROLLER) continue;
        let readCheckbox = this.getReadCheckbox(readOption);
        readCheckbox.select();
        RoomEventsUtil.disableSection(readCheckbox);
      }
    for (let modifyOption of this.MODIFY_PERMISSION_OPTIONS)
      if (this.getModifyCheckbox(modifyOption).isSelected) {
        let readCheckbox = this.getReadCheckbox(modifyOption);
        readCheckbox.select();
        RoomEventsUtil.disableSection(readCheckbox);
      }
    this._ignoringCheckboxEvents = false;
  }
  onPreferencesChanged = __name((event) => {
    if (!(this._ignoringCheckboxEvents || this._ignoringUiStyleEvents)) {
      this.controller.wiredMenuButton = this.toolbarCheckbox.isSelected;
      this.controller.wiredInspectButton = this.wiredInspectButton.isSelected;
      this.controller.setPlayTestMode(this.playtestCheckbox.isSelected, true);
      this.controller.wiredWhisperDisabled = this.allNotificationsCheckbox.isSelected;
      if (event.window === this.uiStyleDropdown) {
        let styleKey = UserDefinedRoomEventsCtrl.STYLE_KEYS[this.uiStyleDropdown.selection];
        if (styleKey !== void 0) {
          this.controller.uiStyle = styleKey;
        } else {
          this.updateUiStyleUI();
        }
      }
      this.controller.sendPreferences();
    }
  }, "onPreferencesChanged");
  get modifySettingsContainer() {
    return this.container.findChildByName("modify_settings_container");
  }
  get readSettingsContainer() {
    return this.container.findChildByName("read_settings_container");
  }
  get timezoneContainer() {
    return this.container.findChildByName("timezone_container");
  }
  get toolbarCheckbox() {
    return this.container.findChildByName("preference_toolbar_checkbox");
  }
  get wiredInspectButton() {
    return this.container.findChildByName("preference_inspect_button_checkbox");
  }
  get playtestCheckbox() {
    return this.container.findChildByName("preference_playtest_checkbox");
  }
  get allNotificationsCheckbox() {
    return this.container.findChildByName("preference_all_notifications_checkbox");
  }
  getModifyCheckbox(level) {
    return this.container.findChildByName(`modify_${level}_checkbox`);
  }
  getReadCheckbox(level) {
    return this.container.findChildByName(`read_${level}_checkbox`);
  }
  get timezoneDropdown() {
    return this.container.findChildByName("timezone_picker");
  }
  get uiStyleDropdown() {
    return this.container.findChildByName("wired_style_picker");
  }
  get saveReloadButton() {
    return this.container.findChildByName("reload_room_btn");
  }
  get rollbackButton() {
    return this.container.findChildByName("roll_back_btn");
  }
  get selectedModifyMask() {
    let mask = 0;
    for (let level of this.MODIFY_PERMISSION_OPTIONS)
      if (this.getModifyCheckbox(level).isSelected) {
        mask |= 1 << level;
      }
    return mask;
  }
  get selectedReadMask() {
    let mask = 0;
    for (let level of this.READ_PERMISSION_OPTIONS)
      if (this.getReadCheckbox(level).isSelected) {
        mask |= 1 << level;
      }
    return mask;
  }
  set selectedModifyMask(mask) {
    for (let level of this.MODIFY_PERMISSION_OPTIONS)
      RoomEventsUtil.select(this.getModifyCheckbox(level), (mask & (1 << level)) !== 0);
  }
  set selectedReadMask(mask) {
    for (let level of this.READ_PERMISSION_OPTIONS)
      RoomEventsUtil.select(this.getReadCheckbox(level), (mask & (1 << level)) !== 0);
  }
};

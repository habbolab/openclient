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
  constructor(wiredMenuController, t) {
    super(wiredMenuController, t);
    this.addMessageEvent(new WiredRoomSettingsEvent((event) => this.onWiredSettings(event)));
    this.updateLoadingState();
    this.requestData();
    for (let r of this.MODIFY_PERMISSION_OPTIONS) {
      let modifyCheckbox = this.getModifyCheckbox(r);
      modifyCheckbox.addEventListener(WindowEvent.WINDOW_EVENT_SELECTED, this.onPermissionsChanged);
      modifyCheckbox.addEventListener(WindowEvent.WINDOW_EVENT_UNSELECTED, this.onPermissionsChanged);
    }
    for (let r of this.READ_PERMISSION_OPTIONS) {
      let readCheckbox = this.getReadCheckbox(r);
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
    this.wiredStyleBorder.visible = wiredMenuController.getBoolean("wired.ui_picker_enabled");
  }
  permissionsUpdated() {
    this.updateButtonsUI();
  }
  isDataReady() {
    return this._modifyPermissionMask !== -1 && this._readPermissionMask !== -1 && this._timezone != null;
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
  onClickRollback = __name((e) => {
    this.controller.windowManager.confirm(
      "${wiredmenu.settings.room_state.roll_back}",
      "${wiredmenu.settings.room_state.roll_back.warning}",
      0,
      this.onRollbackConfirmed,
    ).titleBarColor = 13909337;
  }, "onClickRollback");
  onRollbackConfirmed = __name((e, t) => {
    if (t.type === WindowEvent.WINDOW_EVENT_OK) {
      this.controller.send(new WiredUpdateRoomComposer(true));
    }
    e.dispose();
  }, "onRollbackConfirmed");
  onClickReload = __name((e) => {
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
  onPermissionsChanged = __name((e) => {
    if (this._ignoringCheckboxEvents) return;
    let target = e.target;
    let r = target.id;
    let a = target.name.indexOf("modify_") === 0;
    let s = e.type === WindowEvent.WINDOW_EVENT_SELECTED;
    if (a) {
      if (s) {
        this._modifyPermissionMask |= 1 << r;
      } else {
        this._modifyPermissionMask &= ~(1 << r);
      }
    } else {
      if (s) {
        this._readPermissionMask |= 1 << r;
      } else {
        this._readPermissionMask &= ~(1 << r);
      }
    }
    this.updatePermissionsUI();
    this.updateTimezoneUI();
    this.controller.send(
      new WiredSetRoomSettingsMessageComposer(this._modifyPermissionMask, this._readPermissionMask, this._timezone),
    );
  }, "onPermissionsChanged");
  onSelectTimezone = __name((e) => {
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
    let e = this.controller.isRoomOwnerOrStaff();
    let hasWritePermission = this.controller.hasWritePermission;
    RoomEventsUtil.disableSection(this.saveReloadButton, !hasWritePermission);
    RoomEventsUtil.disableSection(this.rollbackButton, !e);
  }
  updateTimezoneUI() {
    this._ignoringTimezoneEvents = true;
    let property = this.controller.getProperty("wired.timezones");
    let t = property == null || property === "" ? ["UTC"] : property.split(",");
    let r = [];
    if (this._timezone !== "") {
      r.push(this._timezone);
    }
    for (let a of t)
      if (a !== this._timezone) {
        r.push(a);
      }
    this.timezoneDropdown.populateWithVector(r);
    if (r.length > 0) {
      this.timezoneDropdown.selection = 0;
    }
    RoomEventsUtil.disableSection(this.timezoneDropdown, r.length < 2 || !this.timezoneContainer.isEnabled());
    this._ignoringTimezoneEvents = false;
  }
  updateUiStyleUI() {
    this._ignoringUiStyleEvents = true;
    let r = [
      this.localization.getLocalizationWithParams(
        "wiredmenu.settings.preferences.wired_style.default",
        "",
        "name",
        RoomEventsUtil.snakeToTitle("default"),
      ),
    ];
    let a = ["volter", "volter_blue", "volter_green", "volter_yellow", "illumina", "ubuntu"];
    for (let s of a) r.push(RoomEventsUtil.snakeToTitle(s));
    this.uiStyleDropdown.populate(r);
    this.pickedWiredStyleName = this.controller.uiStyle;
    this._ignoringUiStyleEvents = false;
  }
  updatePermissionsUI() {
    this._ignoringCheckboxEvents = true;
    this.selectedModifyMask = this._modifyPermissionMask;
    this.selectedReadMask = this._readPermissionMask;
    let e = this.controller.isRoomOwnerOrStaff();
    RoomEventsUtil.disableSection(this.modifySettingsContainer, !e);
    RoomEventsUtil.disableSection(this.readSettingsContainer, !e);
    RoomEventsUtil.disableSection(this.timezoneContainer, !e);
    if (this.getModifyCheckbox(RoomControllerLevelEnum.GUILD_MEMBER).isSelected) {
      this.getModifyCheckbox(RoomControllerLevelEnum.GUILD_ADMIN).select();
      RoomEventsUtil.disableSection(this.getModifyCheckbox(RoomControllerLevelEnum.GUILD_ADMIN));
    }
    if (this.getReadCheckbox(RoomControllerLevelEnum.GUILD_MEMBER).isSelected) {
      this.getReadCheckbox(RoomControllerLevelEnum.GUILD_ADMIN).select();
      RoomEventsUtil.disableSection(this.getReadCheckbox(RoomControllerLevelEnum.GUILD_ADMIN));
    }
    if (this.getReadCheckbox(RoomControllerLevelEnum.NOT_CONTROLLER).isSelected)
      for (let t of this.READ_PERMISSION_OPTIONS) {
        if (t === RoomControllerLevelEnum.NOT_CONTROLLER) continue;
        let readCheckbox = this.getReadCheckbox(t);
        readCheckbox.select();
        RoomEventsUtil.disableSection(readCheckbox);
      }
    for (let t of this.MODIFY_PERMISSION_OPTIONS)
      if (this.getModifyCheckbox(t).isSelected) {
        let readCheckbox = this.getReadCheckbox(t);
        readCheckbox.select();
        RoomEventsUtil.disableSection(readCheckbox);
      }
    this._ignoringCheckboxEvents = false;
  }
  onPreferencesChanged = __name((e) => {
    if (!(this._ignoringCheckboxEvents || this._ignoringUiStyleEvents)) {
      this.controller.wiredMenuButton = this.toolbarCheckbox.isSelected;
      this.controller.wiredInspectButton = this.wiredInspectButton.isSelected;
      this.controller.setPlayTestMode(this.playtestCheckbox.isSelected, true);
      this.controller.wiredWhisperDisabled = this.allNotificationsCheckbox.isSelected;
      this.controller.uiStyle = this.pickedWiredStyleName;
      this.controller.sendPreferences();
    }
  }, "onPreferencesChanged");
  set pickedWiredStyleName(e) {
    this._ignoringUiStyleEvents = true;
    if (e === "") {
      this.uiStyleDropdown.selection = 0;
      return;
    }
    let r = ["volter", "volter_blue", "volter_green", "volter_yellow", "illumina", "ubuntu"].indexOf(e) + 1;
    this.uiStyleDropdown.selection = r;
    this._ignoringUiStyleEvents = false;
  }
  get pickedWiredStyleName() {
    return this.uiStyleDropdown.selection <= 0
      ? ""
      : (["volter", "volter_blue", "volter_green", "volter_yellow", "illumina", "ubuntu"][
          this.uiStyleDropdown.selection - 1
        ] ?? "");
  }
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
  getModifyCheckbox(e) {
    return this.container.findChildByName(`modify_${e}_checkbox`);
  }
  getReadCheckbox(e) {
    return this.container.findChildByName(`read_${e}_checkbox`);
  }
  get timezoneDropdown() {
    return this.container.findChildByName("timezone_picker");
  }
  get uiStyleDropdown() {
    return this.container.findChildByName("wired_style_picker");
  }
  get wiredStyleBorder() {
    return this.container.findChildByName("wired_style_border");
  }
  get saveReloadButton() {
    return this.container.findChildByName("reload_room_btn");
  }
  get rollbackButton() {
    return this.container.findChildByName("roll_back_btn");
  }
  get selectedModifyMask() {
    let e = 0;
    for (let t of this.MODIFY_PERMISSION_OPTIONS)
      if (this.getModifyCheckbox(t).isSelected) {
        e |= 1 << t;
      }
    return e;
  }
  get selectedReadMask() {
    let e = 0;
    for (let t of this.READ_PERMISSION_OPTIONS)
      if (this.getReadCheckbox(t).isSelected) {
        e |= 1 << t;
      }
    return e;
  }
  set selectedModifyMask(e) {
    for (let t of this.MODIFY_PERMISSION_OPTIONS)
      RoomEventsUtil.select(this.getModifyCheckbox(t), (e & (1 << t)) !== 0);
  }
  set selectedReadMask(e) {
    for (let t of this.READ_PERMISSION_OPTIONS) RoomEventsUtil.select(this.getReadCheckbox(t), (e & (1 << t)) !== 0);
  }
};

var WiredChestWrapperView = class WiredChestWrapperView {
  constructor(controller, windowManager) {
    this._controller = controller;
    this._windowManager = windowManager;
    this._window = this._windowManager.buildFromXML(
      this._controller.assets.getAssetByName("chest_generic_xml")?.content,
      WiredChestWrapperView.DESKTOP_WINDOW_LAYER,
    );
    this._widthMargin = this._window.width - this.chestContents.width;
    this._heightMargin = this._window.height - this.chestContents.height - this.footer.height - this.header.height;
    this.closeButton.addEventListener(WindowMouseEvent.CLICK, this.onWindowClose);
    this.lockInfoButton.addEventListener(WindowMouseEvent.CLICK, this.onInfoButtonClick);
    this.withdrawAllButton.addEventListener(WindowMouseEvent.CLICK, this.onWithdrawAllClick);
    this.startDepositButton.addEventListener(WindowMouseEvent.CLICK, this.onDepositClick);
    this.viewLogsButton.addEventListener(WindowMouseEvent.CLICK, this.onViewLogsClick);
    this.lockChestCheckbox.addEventListener(WindowEvent.WINDOW_EVENT_SELECT, this.onAttemptLockChest);
    this.lockChestCheckbox.addEventListener(WindowEvent.WINDOW_EVENT_UNSELECT, this.onAttemptUnlockChest);
    for (let checkbox of [this.lockChestCheckbox, this.autoLockChestCheckbox]) {
      checkbox.addEventListener(WindowEvent.WINDOW_EVENT_SELECTED, this.onOptionsChanged);
      checkbox.addEventListener(WindowEvent.WINDOW_EVENT_UNSELECTED, this.onOptionsChanged);
    }
    this.capacityInput.addEventListener(WindowMouseEvent.CLICK_AWAY, this.onOptionsChanged);
    this.capacityInput.addEventListener(WindowKeyboardEvent.WINDOW_EVENT_KEY_DOWN, this.onCapacityKeyDown);
    this.capacityInput.addEventListener(WindowEvent.WINDOW_EVENT_CHANGE, this.onCapacityChange);
    this.maxCapacityUpgradeButton.addEventListener(WindowMouseEvent.CLICK, this.onUpgradeCapacityClick);
    this.settingsButton.addEventListener(WindowMouseEvent.CLICK, this.onClickSettings);
    this.notificationSettingsButton.addEventListener(WindowMouseEvent.CLICK, this.onClickNotificationSettings);
    this._lockInfoBubble = this._window.findChildByName("lock_info_bubble");
    this._windowManager.getDesktop(WiredChestWrapperView.DESKTOP_WINDOW_LAYER)?.addChild(this._lockInfoBubble);
    this._lockInfoBubble.visible = false;
    this._lockInfoBubble.addEventListener(WindowEvent.WINDOW_EVENT_DEACTIVATED, this.onLockInfoBubbleDeactivates);
    this._window.addEventListener(WindowEvent.WINDOW_EVENT_RESIZED, this.onResizeWindow);
    this.show(null, null, 0, false, false);
    this.hide();
  }
  static {
    __name(this, "WiredChestWrapperView");
  }
  static LOCKED_KEY = "locked";
  static AUTO_LOCK_KEY = "auto_lock";
  static CAPACITY_KEY = "capacity";
  static CONTENTS_COUNT_KEY = "contents_count";
  static CAPACITY_LEVEL_KEY = "capacity_level";
  static CHEST_NAME_KEY = "chest_name";
  static CHEST_DESC_KEY = "chest_desc";
  static EVERYONE_CAN_OPEN_KEY = "everyone_can_open";
  static EVERYONE_CAN_DONATE_KEY = "everyone_can_donate";
  static STATE_CONTROL_MODE = "state_control_mode";
  static IS_WIRED_ENABLED = "is_wired_enabled";
  static NOTIFY_MODE = "notify_mode";
  static PREVIEW_MODE_KEY = "preview_mode";
  static PREVIEW_AMOUNT_KEY = "preview_amount";
  static DESKTOP_WINDOW_LAYER = 1;
  _disposed = false;
  _window;
  _lockInfoBubble;
  _upgradeConfirmationView = null;
  _viewingChestId = 0;
  _viewingChestFurni = null;
  _canEditSettings = false;
  _isRoomOwner = false;
  _subController = null;
  _maxCapacityCache = -1;
  _ignoreCheckboxSelectedEvents = false;
  _ignoreCapacityChangeEvents = false;
  _ignoreCheckboxSelectEvents = false;
  _ignoreResizeEvents = false;
  _lastResizableWidth = -1;
  _lastResizableHeight = -1;
  _widthMargin;
  _heightMargin;
  _chestSettings = null;
  _chestNotificationSettings = null;
  _presetManager = null;
  onResizeWindow = __name(() => {
    if (!this._ignoreResizeEvents) {
      this.chestContents.height = this._window.height - this._heightMargin - this.footer.height - this.header.height;
    }
  }, "onResizeWindow");
  onClickSettings = __name(() => {
    let stuffDataMap = this.getStuffDataMap();
    if (!(stuffDataMap == null || this._viewingChestId === 0 || this._subController == null)) {
      this.chestSettingsUI.onEdit(
        this._viewingChestId,
        this._subController.type,
        this._viewingChestFurni.getModel().getNumber(RoomObjectVariableEnum.FURNITURE_TYPE_ID),
        this.isStarterChest,
        stuffDataMap,
      );
    }
  }, "onClickSettings");
  onClickNotificationSettings = __name(() => {
    let stuffDataMap = this.getStuffDataMap();
    if (!(stuffDataMap == null || this._viewingChestId === 0 || this._subController == null)) {
      this.chestNotificationSettingsUI.onEdit(this._viewingChestId, this._subController.type, stuffDataMap);
    }
  }, "onClickNotificationSettings");
  get isStarterChest() {
    let number = this._viewingChestFurni?.getModel()?.getNumber(RoomObjectVariableEnum.FURNITURE_TYPE_ID) ?? 0;
    let floorItemData = this._controller.sessionDataManager.getFloorItemData(number);
    if (floorItemData == null) return false;
    let property = this._controller.getProperty("wired.chests_starter_infix");
    return property !== "" && floorItemData.className.indexOf(property) !== -1;
  }
  onUpgradeCapacityClick = __name(() => {
    if (!(this._viewingChestId === 0 || this._viewingChestFurni == null)) {
      if (this._upgradeConfirmationView == null) {
        this._upgradeConfirmationView = new WiredChestUpgradeConfirmationView(this._controller);
      }
      this._upgradeConfirmationView.initialize(
        this._viewingChestId,
        this._subController.type,
        this._viewingChestFurni.getModel().getNumber(RoomObjectVariableEnum.FURNITURE_TYPE_ID),
        this.currentCapacityLevel,
      );
      this._upgradeConfirmationView.show();
    }
  }, "onUpgradeCapacityClick");
  get viewingChestFurni() {
    return this._viewingChestFurni;
  }
  onViewLogsClick = __name(() => {
    this._controller.send(
      new WiredTransactionGetChestLogsMessageComposer(this._viewingChestId, TransactionConfig.PAGE_SIZE, 1),
    );
  }, "onViewLogsClick");
  onDepositClick = __name(() => {
    this._controller.send(new StartAddingToChestMessageComposer(this._viewingChestId));
  }, "onDepositClick");
  onWithdrawAllClick = __name(() => {
    this._controller.roomEvents.windowManager.confirm(
      "${wiredchests.withdraw_all.confirm.title}",
      "${wiredchests.withdraw_all.confirm.desc}",
      0,
      this.onWithdrawAllConfirmed,
    );
  }, "onWithdrawAllClick");
  onWithdrawAllConfirmed = __name((dialog, event) => {
    dialog.dispose();
    if (event.type === WindowEvent.WINDOW_EVENT_OK) {
      this._controller.send(new WithdrawAllFromChestMessageComposer(this._viewingChestId));
    }
  }, "onWithdrawAllConfirmed");
  onLockInfoBubbleDeactivates = __name(() => {
    this._lockInfoBubble.visible = false;
  }, "onLockInfoBubbleDeactivates");
  onInfoButtonClick = __name(() => {
    this._lockInfoBubble.visible = true;
    this.relocateBubbleAndFocus();
  }, "onInfoButtonClick");
  relocateBubbleAndFocus() {
    WiredChestWrapperView.relocateBubbleFocus(this._lockInfoBubble, this.lockInfoButton);
  }
  static relocateBubbleFocus(bubbleController, anchorWindow) {
    let flashRectangle = new FlashRectangle();
    anchorWindow.getGlobalRectangle(flashRectangle);
    bubbleController.position = new FlashPoint(
      flashRectangle.x + flashRectangle.width + 3,
      flashRectangle.y + 1 + flashRectangle.height / 2 - bubbleController.height / 2,
    );
    bubbleController.activate();
  }
  onWindowClose = __name((event) => {
    if (event.type === WindowMouseEvent.CLICK) {
      this.hide();
    }
  }, "onWindowClose");
  isShowing() {
    return this._window != null && this._window.parent != null;
  }
  get viewingChestId() {
    return this._viewingChestId;
  }
  show(subController, viewingChestFurni, viewingChestId, canEditSettings, isRoomOwner) {
    this._viewingChestFurni = viewingChestFurni;
    this._viewingChestId = viewingChestId;
    this._canEditSettings = canEditSettings;
    this._isRoomOwner = isRoomOwner;
    if (this._subController != null && this._subController !== subController) {
      this._subController.clear();
      if (this._subController.allowResizing) {
        this._lastResizableWidth = this.chestContents.width;
        this._lastResizableHeight = this.chestContents.height;
      }
      if (this._chestSettings?.isShowing()) {
        this._chestSettings.hide();
      }
      if (this._chestNotificationSettings?.isShowing()) {
        this._chestNotificationSettings.hide();
      }
    }
    this._subController = subController;
    if (this._window.parent == null) {
      this._windowManager.getDesktop(WiredChestWrapperView.DESKTOP_WINDOW_LAYER)?.addChild(this._window);
    }
    if (subController != null) {
      this.resetChestCaches();
      this.setSubController(subController);
      this.updateLayout();
      this.updateUIOptions();
      this.updateUI();
      this._lockInfoBubble.visible = false;
      this._window.activate();
    } else {
      this.setSubController(null);
    }
  }
  resetChestCaches() {
    this._maxCapacityCache = -1;
  }
  viewingChestUpdated() {
    this.resetChestCaches();
    if (this.isShowing() && !this.canRead && !this.isVisibleForEveryone) {
      this.hide();
    } else {
      this.updateLayout();
      this.updateUIOptions();
      this.updateUI();
    }
  }
  get currentCapacityLevel() {
    let stuffDataMap = this.getStuffDataMap();
    return stuffDataMap == null ? 0 : Number(stuffDataMap.getValue(WiredChestWrapperView.CAPACITY_LEVEL_KEY) ?? 0);
  }
  get maxCapacity() {
    if (this._maxCapacityCache !== -1) return this._maxCapacityCache;
    let chestKind =
      this._subController != null && this._subController.type === WiredChestType.TYPE_COIN ? "coins" : "furni";
    if (this.isStarterChest) {
      this._maxCapacityCache = this._controller.getInteger(`wired.${chestKind}_chest.starter_capacity`, 0);
      return this._maxCapacityCache;
    }
    let initialCapacity = this._controller.getInteger(`wired.${chestKind}_chest.initial_capacity`, 0);
    let upgradeCapacity = this._controller.getInteger(`wired.${chestKind}_chest.upgrade_capacity`, 0);
    this._maxCapacityCache = initialCapacity + upgradeCapacity * this.currentCapacityLevel;
    return this._maxCapacityCache;
  }
  getStuffDataMap() {
    return this._viewingChestFurni?.getModel()?.getStringToStringMap(RoomObjectVariableEnum.FURNITURE_DATA) ?? null;
  }
  hide() {
    if (this.isShowing()) {
      this._windowManager.getDesktop(WiredChestWrapperView.DESKTOP_WINDOW_LAYER)?.removeChild(this._window);
      this._lockInfoBubble.visible = false;
    }
    this.setSubController(null);
    this._controller.setClosedStatus();
    this._viewingChestId = 0;
    this._viewingChestFurni = null;
    if (this._subController != null) {
      this._subController.clear();
      this._subController = null;
    }
    this.resetChestCaches();
    this._chestSettings?.hide();
    this._chestNotificationSettings?.hide();
  }
  get isVisibleForEveryone() {
    let stuffDataMap = this.getStuffDataMap();
    return stuffDataMap != null && stuffDataMap.getValue(WiredChestWrapperView.EVERYONE_CAN_OPEN_KEY) === "1";
  }
  updateLayout() {
    if (this._subController == null || this._viewingChestFurni == null) return;
    let stuffDataMap = this.getStuffDataMap();
    if (stuffDataMap == null) {
      this._ignoreCheckboxSelectedEvents = false;
      this._ignoreCapacityChangeEvents = false;
      return;
    }
    let isWiredEnabled = stuffDataMap.getValue(WiredChestWrapperView.IS_WIRED_ENABLED) === "1";
    this._ignoreResizeEvents = true;
    if (this.canRead) {
      if (isWiredEnabled) {
        this.settingsButton.visible = true;
        this.notificationSettingsButton.visible = true;
        this.lockingOptions.visible = true;
        this.capacityOptions.visible = true;
        this.capacityOverrideContainer.visible = true;
        this.upgradeCapacityContainer.visible = true;
        this.itemCountText.visible = false;
        this.itemCountTextBottom.visible = false;
        this.lockInfoButton.visible = true;
        this.viewLogsButton.visible = true;
        this.withdrawAllButton.visible = true;
        this.startDepositButton.caption = "${wiredchests.start_deposit}";
      } else {
        this.settingsButton.visible = true;
        this.notificationSettingsButton.visible = true;
        this.lockingOptions.visible = false;
        this.capacityOptions.visible = true;
        this.capacityOverrideContainer.visible = false;
        this.upgradeCapacityContainer.visible = true;
        this.itemCountText.visible = true;
        this.itemCountTextBottom.visible = false;
        this.lockInfoButton.visible = false;
        this.viewLogsButton.visible = true;
        this.withdrawAllButton.visible = true;
        this.startDepositButton.caption = "${wiredchests.start_deposit}";
      }
    } else {
      this.settingsButton.visible = false;
      this.notificationSettingsButton.visible = false;
      this.lockingOptions.visible = false;
      this.capacityOptions.visible = false;
      this.upgradeCapacityContainer.visible = false;
      this.itemCountText.visible = false;
      this.itemCountTextBottom.visible = true;
      this.lockInfoButton.visible = false;
      this.viewLogsButton.visible = false;
      this.withdrawAllButton.visible = false;
      this.startDepositButton.caption = "${wiredchests.donate}";
    }
    this._window.height = this.mainList.height + this._heightMargin;
    this._ignoreResizeEvents = false;
  }
  updateUIOptions() {
    this._ignoreCheckboxSelectedEvents = true;
    this._ignoreCapacityChangeEvents = true;
    let stuffDataMap = this.getStuffDataMap();
    if (stuffDataMap != null) {
      RoomEventsUtil.select(this.lockChestCheckbox, stuffDataMap.getValue(WiredChestWrapperView.LOCKED_KEY) !== "0");
      RoomEventsUtil.select(
        this.autoLockChestCheckbox,
        stuffDataMap.getValue(WiredChestWrapperView.AUTO_LOCK_KEY) !== "0",
      );
      this.capacityInput.text = stuffDataMap.getValue(WiredChestWrapperView.CAPACITY_KEY) ?? "";
      this._ignoreCheckboxSelectedEvents = false;
      this._ignoreCapacityChangeEvents = false;
      this.maxCapacityText.text = this._controller.localization.getLocalizationWithParams(
        "wiredchests.max_capacity",
        "",
        "max_capacity",
        String(this.maxCapacity),
      );
    }
  }
  updateUI() {
    if (this._subController == null || this._viewingChestFurni == null) return;
    let stuffDataMap = this.getStuffDataMap();
    if (stuffDataMap == null) return;
    this._ignoreResizeEvents = true;
    let everyoneCanDonate = stuffDataMap.getValue(WiredChestWrapperView.EVERYONE_CAN_DONATE_KEY) === "1";
    let value = stuffDataMap.getValue(WiredChestWrapperView.CHEST_NAME_KEY) ?? "";
    let description = stuffDataMap.getValue(WiredChestWrapperView.CHEST_DESC_KEY) ?? "";
    if (description === "") {
      description = "${wiredchests.description_placeholder}";
    }
    let capacity = Number(stuffDataMap.getValue(WiredChestWrapperView.CAPACITY_KEY) ?? 0);
    this.itemCountText.caption = this._controller.localization.getLocalizationWithParams(
      "wiredchests.space_used2",
      "",
      "count",
      String(this._subController.itemCount),
      "total",
      String(capacity),
    );
    this.itemCountTextBottom.caption = this._controller.localization.getLocalizationWithParams(
      "wiredchests.space_used",
      "",
      "count",
      String(this._subController.itemCount),
      "total",
      String(capacity),
    );
    this._window.caption = value.length > 0 ? value : this._subController.title;
    this.description.text = description;
    RoomEventsUtil.disableSection(
      this.lockChestCheckbox,
      !this._canEditSettings && (!this._isRoomOwner || this.lockChestCheckbox.isSelected),
    );
    RoomEventsUtil.disableSection(this.autoLockChestCheckbox, !this._canEditSettings);
    RoomEventsUtil.disableSection(this.capacityInputBorder, !this._canEditSettings);
    RoomEventsUtil.disableSection(this.withdrawAllButton, !this.canWithdraw);
    RoomEventsUtil.disableSection(
      this.startDepositButton,
      !everyoneCanDonate && (!this.canEdit || (this.lockChestCheckbox.isSelected && !this._canEditSettings)),
    );
    RoomEventsUtil.disableSection(this.viewLogsButton, !this.canRead);
    RoomEventsUtil.disableSection(this.settingsButton, !this._canEditSettings);
    RoomEventsUtil.disableSection(this.notificationSettingsButton, !this._canEditSettings);
    if (this.isStarterChest) {
      RoomEventsUtil.disableSection(this.maxCapacityUpgradeButton, true);
      this.upgradeCapacityRegion.toolTipCaption = "${wiredchests.upgrade.result.error.10}";
    } else {
      if (this._canEditSettings) {
        RoomEventsUtil.disableSection(this.maxCapacityUpgradeButton, false);
        this.upgradeCapacityRegion.toolTipCaption = "";
      } else {
        RoomEventsUtil.disableSection(this.maxCapacityUpgradeButton, true);
        this.upgradeCapacityRegion.toolTipCaption = "${wiredchests.upgrade.error.reason.not_owner}";
      }
    }
    this._subController.updateUI();
    this._window.height = this.mainList.height + this._heightMargin;
    this._ignoreResizeEvents = false;
  }
  onOptionsChanged = __name(() => {
    if (!this._ignoreCheckboxSelectedEvents) {
      this._controller.send(
        new SetChestOptionsMessageComposer(
          this._viewingChestId,
          this.lockChestCheckbox.isSelected,
          this.autoLockChestCheckbox.isSelected,
          Number(this.capacityInput.text),
        ),
      );
    }
  }, "onOptionsChanged");
  onCapacityChange = __name(() => {
    if (!this._ignoreCapacityChangeEvents) {
      if (Number(this.capacityInput.text) > this.maxCapacity) {
        this._ignoreCapacityChangeEvents = true;
        this.capacityInput.text = String(this.maxCapacity);
        this._ignoreCapacityChangeEvents = false;
      }
    }
  }, "onCapacityChange");
  onCapacityKeyDown = __name((event) => {
    if (event.keyCode === 13) {
      this.onOptionsChanged();
    }
  }, "onCapacityKeyDown");
  onAttemptLockChest = __name((event) => {
    if (!(this._ignoreCheckboxSelectedEvents || this._ignoreCheckboxSelectEvents || this._canEditSettings)) {
      event.preventWindowOperation?.();
      this._controller.roomEvents.windowManager.confirm(
        "${wiredchests.lock.confirm.title}",
        "${wiredchests.lock.confirm.desc}",
        0,
        this.onConfirmLockChest,
      );
    }
  }, "onAttemptLockChest");
  onAttemptUnlockChest = __name((event) => {
    if (!(this._ignoreCheckboxSelectedEvents || this._ignoreCheckboxSelectEvents)) {
      event.preventWindowOperation?.();
      this._controller.roomEvents.windowManager.confirm(
        "${wiredchests.unlock.confirm.title}",
        "${wiredchests.unlock.confirm.desc}",
        0,
        this.onConfirmUnlockChest,
      );
    }
  }, "onAttemptUnlockChest");
  onConfirmLockChest = __name((dialog, event) => {
    dialog.dispose();
    if (event.type === WindowEvent.WINDOW_EVENT_OK) {
      this._ignoreCheckboxSelectEvents = true;
      this.lockChestCheckbox.select();
      this._ignoreCheckboxSelectEvents = false;
    }
  }, "onConfirmLockChest");
  onConfirmUnlockChest = __name((dialog, event) => {
    dialog.dispose();
    if (event.type === WindowEvent.WINDOW_EVENT_OK) {
      this._ignoreCheckboxSelectEvents = true;
      this.lockChestCheckbox.unselect();
      this._ignoreCheckboxSelectEvents = false;
    }
  }, "onConfirmUnlockChest");
  get canWithdraw() {
    return (
      this._subController != null &&
      !this._subController.isEmpty &&
      this.canEdit &&
      (!this.lockChestCheckbox.isSelected || this._canEditSettings)
    );
  }
  get canEdit() {
    return this._canEditSettings || this._controller.roomEvents.wiredMenu.hasWritePermission;
  }
  get canRead() {
    return this._canEditSettings || this._controller.roomEvents.wiredMenu.hasReadPermission;
  }
  setSubController(coinChestSubController) {
    this._ignoreResizeEvents = true;
    let view = coinChestSubController?.view ?? null;
    if (this.chestContents.numChildren > 0) {
      let currentView = this.chestContents.getChildAt(0);
      if (view === currentView) {
        this._ignoreResizeEvents = false;
        return;
      }
      currentView.setParamFlag(WindowParam.WINDOW_PARAM_RELATIVE_HORIZONTAL_SCALE_STRECH, false);
      currentView.setParamFlag(WindowParam.WINDOW_PARAM_RELATIVE_VERTICAL_SCALE_STRECH, false);
      this.chestContents.removeChild(currentView);
    }
    if (view != null) {
      view.setParamFlag(WindowParam.WINDOW_PARAM_RELATIVE_HORIZONTAL_SCALE_STRECH, false);
      view.setParamFlag(WindowParam.WINDOW_PARAM_RELATIVE_VERTICAL_SCALE_STRECH, false);
      if (!coinChestSubController.allowResizing || this._lastResizableHeight === -1) {
        this._window.width = view.width + this._widthMargin;
        this.chestContents.height = view.height;
        this._window.height = this.mainList.height + this._heightMargin;
      } else {
        this._window.width = this._lastResizableWidth + this._widthMargin;
        this.chestContents.height = this._lastResizableHeight;
      }
      this._window.setParamFlag(WindowParam.WINDOW_PARAM_MOUSE_SCALING_TARGET, coinChestSubController.allowResizing);
      this._window.height = this.mainList.height + this._heightMargin;
      this.chestContents.addChild(view);
      if (coinChestSubController.allowResizing) {
        view.width = this.chestContents.width;
        view.height = this.chestContents.height;
        view.setParamFlag(WindowParam.WINDOW_PARAM_RELATIVE_HORIZONTAL_SCALE_STRECH, true);
        view.setParamFlag(WindowParam.WINDOW_PARAM_RELATIVE_VERTICAL_SCALE_STRECH, true);
      }
    }
    this._ignoreResizeEvents = false;
  }
  get chestSettingsUI() {
    if (this._presetManager == null) {
      this._presetManager = new UbuntuPresetManager(this._controller.roomEvents);
    }
    if (this._chestSettings == null) {
      this._chestSettings = new ChestSettingsUI(this._controller, this._presetManager);
    }
    return this._chestSettings;
  }
  get chestNotificationSettingsUI() {
    if (this._presetManager == null) {
      this._presetManager = new UbuntuPresetManager(this._controller.roomEvents);
    }
    if (this._chestNotificationSettings == null) {
      this._chestNotificationSettings = new ChestNotificationSettingsUI(this._controller, this._presetManager);
    }
    return this._chestNotificationSettings;
  }
  dispose() {
    if (!this._disposed) {
      this._chestSettings?.dispose();
      this._chestSettings = null;
      this._chestNotificationSettings?.dispose();
      this._chestNotificationSettings = null;
      this._upgradeConfirmationView?.dispose();
      this._upgradeConfirmationView = null;
      this.hide();
      this.setSubController(null);
      this._window?.dispose();
      this._window = null;
      this._lockInfoBubble?.dispose();
      this._lockInfoBubble = null;
      this._controller = null;
      this._windowManager = null;
      this._presetManager = null;
      this._viewingChestId = 0;
      this._viewingChestFurni = null;
      this.resetChestCaches();
      this._disposed = true;
    }
  }
  get disposed() {
    return this._disposed;
  }
  get closeButton() {
    return this._window.findChildByName("header_button_close");
  }
  get mainList() {
    return this._window.findChildByName("main_list");
  }
  get chestContents() {
    return this._window.findChildByName("chest_contents");
  }
  get lockInfoButton() {
    return this._window.findChildByName("lock_info_button");
  }
  get description() {
    return this._window.findChildByName("desc");
  }
  get settingsButton() {
    return this._window.findChildByName("settings_button");
  }
  get notificationSettingsButton() {
    return this._window.findChildByName("notification_settings_button");
  }
  get lockingOptions() {
    return this._window.findChildByName("locking_options");
  }
  get capacityOptions() {
    return this._window.findChildByName("capacity_options");
  }
  get capacityOverrideContainer() {
    return this._window.findChildByName("capacity_override_container");
  }
  get upgradeCapacityContainer() {
    return this._window.findChildByName("upgrade_capacity_container");
  }
  get itemCountText() {
    return this._window.findChildByName("item_count_text");
  }
  get itemCountTextBottom() {
    return this._window.findChildByName("item_count_text_bottom");
  }
  get header() {
    return this._window.findChildByName("header");
  }
  get footer() {
    return this._window.findChildByName("footer");
  }
  get lockChestCheckbox() {
    return this._window.findChildByName("lock_chest_cbx");
  }
  get autoLockChestCheckbox() {
    return this._window.findChildByName("auto_lock_chest_cbx");
  }
  get capacityInput() {
    return this._window.findChildByName("capacity_input");
  }
  get capacityInputBorder() {
    return this._window.findChildByName("capacity_input_border");
  }
  get maxCapacityText() {
    return this._window.findChildByName("max_capacity_txt");
  }
  get maxCapacityUpgradeButton() {
    return this._window.findChildByName("upgrade_capacity_btn");
  }
  get upgradeCapacityRegion() {
    return this._window.findChildByName("upgrade_capacity_region");
  }
  get withdrawAllButton() {
    return this._window.findChildByName("withdraw_all_btn");
  }
  get startDepositButton() {
    return this._window.findChildByName("start_deposit_btn");
  }
  get viewLogsButton() {
    return this._window.findChildByName("view_logs_btn");
  }
};

var RoomSettingsCtrl = class RoomSettingsCtrl {
  constructor(navigator) {
    this._navigator = navigator;
    this._usersWithRightsListCtrl = new UserListCtrl(navigator, false);
    this._friendsListCtrl = new UserListCtrl(navigator, true);
    this._bannedUsersListCtrl = new BanListCtrl(navigator);
  }
  static {
    __name(this, "RoomSettingsCtrl");
  }
  static TAB_BASIC = 1;
  static TAB_ACCESS_RIGHTS = 2;
  static TAB_ROOM_RIGHTS = 3;
  static TAB_CLUB_AND_CHAT = 4;
  static TAB_MODERATION = 5;
  static MIN_IDLE_SLEEP_TIMEOUT_SECONDS = 30;
  static MAX_IDLE_SLEEP_TIMEOUT_SECONDS = 3600;
  static MIN_IDLE_AUTOKICK_TIMEOUT_SECONDS = 60;
  static MAX_IDLE_AUTOKICK_TIMEOUT_SECONDS = 600 * 60;
  static MIN_AUTOKICK_SLEEP_GAP_SECONDS = 30;
  static HC_MAXIMUM_ROOM_VISITORS = 75;
  static MAXIMUM_ROOM_VISITORS = 50;
  _flatId = 0;
  _groupId = 0;
  _originalData = null;
  _savedFlatId = 0;
  _window = null;
  _currentTab = RoomSettingsCtrl.TAB_BASIC;
  _populating = false;
  _confirmDialog = null;
  _nameInput = null;
  _descInput = null;
  _tag1Input = null;
  _tag2Input = null;
  _passwordInput = null;
  _passwordConfirmInput = null;
  _allowPetsCheckBox = null;
  _allowFoodConsumeCheckBox = null;
  _muteAllPetsCheckBox = null;
  _allowWalkThroughCheckBox = null;
  _hideWallsCheckBox = null;
  _hideWallsText = null;
  _doNotLeaveOnDoorTileCheckBox = null;
  _doNotLeaveOnDoorTileText = null;
  _idleSleepCheckBox = null;
  _idleSleepText = null;
  _idleSleepTimeoutInput = null;
  _idleSleepTimeoutLabel = null;
  _idleAutokickCheckBox = null;
  _idleAutokickText = null;
  _idleAutokickTimeoutInput = null;
  _idleAutokickTimeoutLabel = null;
  _wallThicknessDropMenu = null;
  _floorThicknessDropMenu = null;
  _tabContext = null;
  _floodFilterDropMenu = null;
  _usersWithRightsListCtrl;
  _friendsListCtrl;
  _bannedUsersListCtrl;
  _removeTabsForNavigatorView = false;
  roomModerationMuteSettings = [];
  roomModerationBanSettings = [];
  roomModerationKickSettings = [];
  get disposed() {
    return this._navigator == null;
  }
  get linkPattern() {
    return "roomsettings/";
  }
  dispose() {
    if (!this.disposed) {
      this._originalData = null;
      this._window?.dispose();
      this._window = null;
      this._usersWithRightsListCtrl.dispose();
      this._friendsListCtrl.dispose();
      this._bannedUsersListCtrl.dispose();
      this._confirmDialog?.dispose();
      this._confirmDialog = null;
      this._nameInput = null;
      this._descInput = null;
      this._tag1Input = null;
      this._tag2Input = null;
      this._passwordInput = null;
      this._passwordConfirmInput = null;
      this._allowPetsCheckBox = null;
      this._allowFoodConsumeCheckBox = null;
      this._muteAllPetsCheckBox = null;
      this._hideWallsCheckBox = null;
      this._hideWallsText = null;
      this._doNotLeaveOnDoorTileCheckBox = null;
      this._doNotLeaveOnDoorTileText = null;
      this._idleSleepCheckBox = null;
      this._idleSleepText = null;
      this._idleSleepTimeoutInput = null;
      this._idleSleepTimeoutLabel = null;
      this._idleAutokickCheckBox = null;
      this._idleAutokickText = null;
      this._idleAutokickTimeoutInput = null;
      this._idleAutokickTimeoutLabel = null;
      this._wallThicknessDropMenu = null;
      this._floorThicknessDropMenu = null;
      this._navigator = null;
    }
  }
  startRoomSettingsEdit(flatId) {
    this.close();
    this._flatId = flatId;
    this._groupId = this._navigator?.data.enteredGuestRoom?.habboGroupId ?? 0;
    this._navigator?.send(new GetRoomSettingsMessageComposer(this._flatId));
    this._navigator?.tracking.trackEventLogOncePerSession("Tutorial", "interaction", "viewed.room.settings");
    this._navigator?.events.dispatchEvent?.(
      new FlashEvent(HabboRoomSettingsTrackingEvent.HABBO_ROOM_SETTINGS_TRACKING_EVENT_DEFAULT),
    );
  }
  startRoomSettingsEditFromNavigator(flatId, groupId) {
    this.close();
    this._flatId = flatId;
    this._groupId = groupId;
    this._navigator?.send(new GetRoomSettingsMessageComposer(this._flatId));
    this._navigator?.tracking.trackEventLogOncePerSession("Tutorial", "interaction", "viewed.room.settings");
    this._navigator?.events.dispatchEvent?.(
      new FlashEvent(HabboRoomSettingsTrackingEvent.HABBO_ROOM_SETTINGS_TRACKING_EVENT_DEFAULT),
    );
  }
  onRoomSettings(originalData) {
    if (originalData.roomId === this._flatId) {
      this._originalData = originalData;
      this.refresh();
      this.populateForm();
      if (this._window != null) {
        this._window.visible = true;
        this._window.invalidate();
        this._window.activate();
      }
    }
  }
  onFlatControllers(flatId, controllers) {
    if (!(!this.isAcceptFlatControllerUpdate(flatId) || this._originalData == null)) {
      for (let controller of controllers) this._originalData.setFlatController(controller.userId, controller);
      this.checkFlatControllerRefresh();
    }
  }
  onFlatControllerAdded(flatId, flatControllerData) {
    if (!(!this.isAcceptFlatControllerUpdate(flatId) || this._originalData == null)) {
      this._originalData.setFlatController(flatControllerData.userId, flatControllerData);
      this.checkFlatControllerRefresh();
    }
  }
  onFlatControllerRemoved(flatId, userId) {
    if (!(!this.isAcceptFlatControllerUpdate(flatId) || this._originalData == null)) {
      this._originalData.setFlatController(userId, null);
      this.checkFlatControllerRefresh();
    }
  }
  onBannedUsersFromRoom(flatId, bannedUsers) {
    if (!(!this.isAcceptBannedUsersFromRoomUpdate(flatId) || this._originalData == null)) {
      for (let bannedUser of bannedUsers) this._originalData.setBannedUser(bannedUser.userId, bannedUser);
      this.checkBannedUsersFromRoomRefresh();
    }
  }
  onUserUnbannedFromRoom(flatId, userId) {
    if (!(!this.isAcceptBannedUsersFromRoomUpdate(flatId) || this._originalData == null)) {
      this._originalData.setBannedUser(userId, null);
      this.checkBannedUsersFromRoomRefresh();
    }
  }
  onFriendListUpdate() {
    this.checkFlatControllerRefresh();
  }
  onRoomSettingsSaveError(flatId, errorCode, errorInfo) {
    if (!(flatId !== this._flatId || this._savedFlatId < 1)) {
      this._savedFlatId = 0;
      if (errorCode === RoomSettingsSaveErrorMessageParser.ERROR_INVALID_NAME) {
        this.switchToTab(RoomSettingsCtrl.TAB_BASIC);
        this._nameInput?.displayError("${navigator.roomsettings.roomnameismandatory}");
      } else {
        if (errorCode === RoomSettingsSaveErrorMessageParser.ERROR_UNACCEPTABLE_NAME) {
          this.switchToTab(RoomSettingsCtrl.TAB_BASIC);
          this._nameInput?.displayError("${navigator.roomsettings.unacceptablewords}");
        } else {
          if (errorCode === RoomSettingsSaveErrorMessageParser.ERROR_UNACCEPTABLE_DESCRIPTION) {
            this.switchToTab(RoomSettingsCtrl.TAB_BASIC);
            this._descInput?.displayError("${navigator.roomsettings.unacceptablewords}");
          } else {
            if (errorCode === RoomSettingsSaveErrorMessageParser.ERROR_INVALID_TAG) {
              this.switchToTab(RoomSettingsCtrl.TAB_BASIC);
              this.setTagError(this._tag1Input, errorInfo, "${navigator.roomsettings.unacceptablewords}");
              this.setTagError(this._tag2Input, errorInfo, "${navigator.roomsettings.unacceptablewords}");
            } else {
              if (errorCode === RoomSettingsSaveErrorMessageParser.ERROR_NON_USER_CHOOSABLE_TAG) {
                this.switchToTab(RoomSettingsCtrl.TAB_BASIC);
                this.setTagError(this._tag1Input, errorInfo, "${navigator.roomsettings.nonuserchoosabletag}");
                this.setTagError(this._tag2Input, errorInfo, "${navigator.roomsettings.nonuserchoosabletag}");
              } else {
                if (errorCode === RoomSettingsSaveErrorMessageParser.ERROR_INVALID_PASSWORD) {
                  this.switchToTab(RoomSettingsCtrl.TAB_ACCESS_RIGHTS);
                  this._passwordInput?.displayError("${navigator.roomsettings.passwordismandatory}");
                } else {
                  if (errorCode === RoomSettingsSaveErrorMessageParser.ERROR_TOO_MANY_CHARACTERS_IN_TAG) {
                    this.switchToTab(RoomSettingsCtrl.TAB_BASIC);
                    this.setTagError(this._tag1Input, errorInfo, "${navigator.roomsettings.toomanycharacters}");
                    this.setTagError(this._tag2Input, errorInfo, "${navigator.roomsettings.toomanycharacters}");
                  } else {
                    if (errorCode === RoomSettingsSaveErrorMessageParser.ERROR_CUSTOM_MESSAGE) {
                      if (!this.handleCustomRoomSettingSaveError(errorInfo)) {
                        this.switchToTab(RoomSettingsCtrl.TAB_BASIC);
                        this._nameInput?.displayError(`Update failed: error ${errorCode}`);
                      }
                    } else {
                      this.switchToTab(RoomSettingsCtrl.TAB_BASIC);
                      this._nameInput?.displayError(`Update failed: error ${errorCode}`);
                    }
                  }
                }
              }
            }
          }
        }
      }
      this.refresh();
    }
  }
  close() {
    this._flatId = 0;
    this._groupId = 0;
    this._originalData = null;
    this._savedFlatId = 0;
    this._window?.dispose();
    this._window = null;
    this._confirmDialog?.dispose();
    this._confirmDialog = null;
  }
  refresh() {
    this.prepareWindow();
    if (this._window != null) {
      NavigatorUtil.hideChildren(this._window.findChildByName("content_container"));
      this.getTabContainer(this._currentTab).visible = true;
      this.refreshNavigatorTabs();
      this.resizeTabs();
      this._window.helpPage = this.getHelpPageWithTab(this._currentTab);
      this.refreshFlatControllers();
      this.refreshBannedUsers();
      this.refreshGroupMemberDisclaimer();
      this.showDeleteButton();
      this._window.invalidate();
    }
  }
  linkReceived(link) {
    if (!(link.split("/").length < 2)) {
      if (this._window != null) {
        this._window.dispose();
        this._window = null;
      }
    }
  }
  isAcceptFlatControllerUpdate(flatId) {
    return flatId === this._flatId && this._originalData != null;
  }
  isAcceptBannedUsersFromRoomUpdate(flatId) {
    return flatId === this._flatId && this._originalData != null;
  }
  checkFlatControllerRefresh() {
    if (this._window != null && this._window.visible && this.isContentVisible(RoomSettingsCtrl.TAB_ROOM_RIGHTS)) {
      this.refresh();
    }
  }
  checkBannedUsersFromRoomRefresh() {
    if (this._window != null && this._window.visible && this.isContentVisible(RoomSettingsCtrl.TAB_MODERATION)) {
      this.refresh();
    }
  }
  switchToTab(currentTab) {
    this._currentTab = currentTab;
    this._tabContext?.selector?.setSelected(this._window?.findChildByName(`tab_${currentTab}`));
    if (this._window != null) {
      this._window.helpPage = this.getHelpPageWithTab(this._currentTab);
    }
  }
  isContentVisible(tab) {
    return this._currentTab === tab;
  }
  setTagError(textFieldManager, tag, message) {
    if (textFieldManager != null && tag === textFieldManager.getText().toLowerCase()) {
      textFieldManager.displayError(message);
    }
  }
  clearErrors() {
    this._nameInput?.clearErrors();
    this._descInput?.clearErrors();
    this._tag1Input?.clearErrors();
    this._tag2Input?.clearErrors();
    this._passwordInput?.clearErrors();
    this._passwordConfirmInput?.clearErrors();
    this._idleSleepTimeoutInput?.clearErrors();
    this._idleAutokickTimeoutInput?.clearErrors();
  }
  prepareWindow() {
    if (this._window != null || this._navigator == null) return;
    this._window = this._navigator.getXmlWindow("ros_room_settings");
    if (this._window == null) throw new Error("Failed to build ros_room_settings");
    for (let tabNumber of [1, 2, 3, 4, 5]) this._window.findChildByName(`tab_${tabNumber}`).procedure = this.onTab;
    this._window.findChildByName("builders_faq_button").procedure = this.onBuildersClubFaqButtonClick;
    this.showDeleteButton();
    let doormodePassword = this._window.findChildByName("doormode_password");
    doormodePassword?.addEventListener(WindowEvent.WINDOW_EVENT_SELECT, this.onDoorModePasswordSelect);
    doormodePassword?.addEventListener(WindowEvent.WINDOW_EVENT_UNSELECT, this.onDoorModePasswordUnselect);
    this._window.findChildByTag("close")?.addEventListener(WindowMouseEvent.CLICK, this.onClose);
    this.getRemoveAllFlatCtrlsButton()?.addEventListener(WindowMouseEvent.CLICK, this.onRemoveAllFlatCtrlsClick);
    this._window
      .findChildByName("filter_users_input")
      ?.addEventListener(WindowEvent.WINDOW_EVENT_CHANGE, this.onUserFilterChange);
    this._removeTabsForNavigatorView =
      (this._navigator.data.enteredGuestRoom?.flatId ?? 0) !== (this._originalData?.roomId ?? 0);
    if (this._removeTabsForNavigatorView) {
      this._window.findChildByName("remove_link_region").visible = false;
    } else {
      this._window.findChildByName("remove_link_region").procedure = this.onDeleteButtonClick;
    }
    this._nameInput = new TextFieldManager(this._navigator, this._window.findChildByName("room_name"), 60);
    this._descInput = new TextFieldManager(this._navigator, this._window.findChildByName("description"), 255);
    this._tag1Input = new TextFieldManager(this._navigator, this._window.findChildByName("tag1"), 30);
    this._tag2Input = new TextFieldManager(this._navigator, this._window.findChildByName("tag2"), 30);
    this._passwordInput = new TextFieldManager(this._navigator, this._window.findChildByName("password"), 30);
    this._passwordConfirmInput = new TextFieldManager(
      this._navigator,
      this._window.findChildByName("password_confirm"),
      30,
    );
    this._allowPetsCheckBox = this._window.findChildByName("allow_pets_checkbox");
    this._allowFoodConsumeCheckBox = this._window.findChildByName("allow_foodconsume_checkbox");
    this._muteAllPetsCheckBox = this._window.findChildByName("mute_all_pets_checkbox");
    this._allowWalkThroughCheckBox = this._window.findChildByName("allow_walk_through_checkbox");
    this._allowWalkThroughCheckBox?.addEventListener(WindowMouseEvent.OVER, this.onWalkThroughMouseOver);
    this._hideWallsCheckBox = this._window.findChildByName("hide_walls_checkbox");
    this._hideWallsText = this._window.findChildByName("hide_walls_text");
    this._doNotLeaveOnDoorTileCheckBox = this._window.findChildByName("do_not_leave_on_door_tile_checkbox");
    this._doNotLeaveOnDoorTileText = this._window.findChildByName("do_not_leave_on_door_tile_text");
    this._idleSleepCheckBox = this._window.findChildByName("idle_sleep_checkbox");
    this._idleSleepText = this._window.findChildByName("idle_sleep_text");
    this._idleSleepTimeoutInput = new TextFieldManager(
      this._navigator,
      this._window.findChildByName("idle_sleep_timeout"),
      5,
    );
    if (this._idleSleepTimeoutInput.input != null) {
      this._idleSleepTimeoutInput.input.restrict = "0-9";
    }
    this._idleSleepTimeoutLabel = this._window.findChildByName("idle_sleep_timeout_label");
    this._idleAutokickCheckBox = this._window.findChildByName("idle_autokick_checkbox");
    this._idleAutokickText = this._window.findChildByName("idle_autokick_text");
    this._idleAutokickTimeoutInput = new TextFieldManager(
      this._navigator,
      this._window.findChildByName("idle_autokick_timeout"),
      5,
    );
    if (this._idleAutokickTimeoutInput.input != null) {
      this._idleAutokickTimeoutInput.input.restrict = "0-9";
    }
    this._idleAutokickTimeoutLabel = this._window.findChildByName("idle_autokick_timeout_label");
    this._wallThicknessDropMenu = this._window.findChildByName("wall_thickness");
    this._floorThicknessDropMenu = this._window.findChildByName("floor_thickness");
    this._tabContext = this._window.findChildByName("tab_context");
    this._floodFilterDropMenu = this._window.findChildByName("chat_flood_sensitivity");
    this._floodFilterDropMenu?.addEventListener(WindowMouseEvent.OVER, this.onFloodFilterMouseOver);
    let textFieldManagers = [
      this._nameInput,
      this._descInput,
      this._tag1Input,
      this._tag2Input,
      this._passwordInput,
      this._passwordConfirmInput,
      this._idleSleepTimeoutInput,
      this._idleAutokickTimeoutInput,
    ];
    for (let textFieldManager of textFieldManagers)
      textFieldManager?.input?.addEventListener(WindowEvent.WINDOW_EVENT_UNFOCUSED, this.onUnfocus);
    let selectableWindows = [
      this._window.findChildByName("categories"),
      this._window.findChildByName("maxvisitors"),
      this._window.findChildByName("tradesettings"),
      this._allowPetsCheckBox,
      this._allowFoodConsumeCheckBox,
      this._muteAllPetsCheckBox,
      this._allowWalkThroughCheckBox,
      this._hideWallsCheckBox,
      this._wallThicknessDropMenu,
      this._floorThicknessDropMenu,
      this._floodFilterDropMenu,
    ];
    for (let selectableWindow of selectableWindows) {
      selectableWindow?.addEventListener(WindowEvent.WINDOW_EVENT_SELECTED, this.onUnfocus);
      selectableWindow?.addEventListener(WindowEvent.WINDOW_EVENT_UNSELECTED, this.onUnfocus);
    }
    let behaviorCheckBoxes = [this._doNotLeaveOnDoorTileCheckBox, this._idleSleepCheckBox, this._idleAutokickCheckBox];
    for (let behaviorCheckBox of behaviorCheckBoxes) {
      behaviorCheckBox?.addEventListener(WindowEvent.WINDOW_EVENT_SELECTED, this.onRoomBehaviorSettingsChanged);
      behaviorCheckBox?.addEventListener(WindowEvent.WINDOW_EVENT_UNSELECTED, this.onRoomBehaviorSettingsChanged);
    }
    let doormodeFriendsLabel = this._window.findChildByName("doormode_friends_label");
    if (doormodeFriendsLabel != null) {
      let accessRightsKey = "roomsettings.access_rights.friends";
      let text = this._navigator.getText(accessRightsKey);
      doormodeFriendsLabel.caption = text === accessRightsKey ? "Friends Only" : text;
    }
    for (let doormodeName of [
      "doormode_open",
      "doormode_doorbell",
      "doormode_password",
      "doormode_invisible",
      "doormode_friends",
    ])
      this._window.findChildByName(doormodeName)?.addEventListener(WindowEvent.WINDOW_EVENT_SELECTED, this.onUnfocus);
    for (let moderationSettingName of [
      "moderation_mute_none",
      "moderation_mute_rights",
      "moderation_kick_none",
      "moderation_kick_rights",
      "moderation_kick_all",
      "moderation_ban_none",
      "moderation_ban_rights",
    ])
      this._window
        .findChildByName(moderationSettingName)
        ?.addEventListener(WindowEvent.WINDOW_EVENT_SELECT, this.onUnfocus);
    this.changePasswordField(false);
    let removeLink = this._window.findChildByName("remove_link");
    let removeIcon = this._window.findChildByName("remove_icon");
    if (removeLink != null && removeIcon != null) {
      removeIcon.x = removeLink.x - 15;
    }
    this._window.findChildByName("tradesettings_label").visible = true;
    this._window.findChildByName("tradesettings").visible = true;
    this._window.findChildByName("moderation_unban_btn")?.addEventListener(WindowMouseEvent.CLICK, this.onUnbanClick);
    this._window.center();
    this.switchToTab(RoomSettingsCtrl.TAB_BASIC);
  }
  getTabContainer(tab) {
    return this._window?.findChildByName(`tab_container_${tab}`);
  }
  disableWindow(windowModel) {
    if (windowModel != null) {
      windowModel.disable();
      windowModel.blend = 0.5;
    }
  }
  enableWindow(windowModel) {
    if (windowModel != null) {
      windowModel.enable();
      windowModel.blend = 1;
    }
  }
  getThicknessSelectionIndex(thickness) {
    switch (thickness) {
      case -2:
        return 0;
      case -1:
        return 1;
      case 1:
        return 3;
      default:
        return 2;
    }
  }
  populateForm() {
    if (this._originalData == null || this._window == null) return;
    this._populating = true;
    let originalData = this._originalData;
    this._nameInput?.setText(originalData.name);
    this._descInput?.setText(originalData.description);
    this._passwordInput?.setText("");
    this._passwordConfirmInput?.setText("");
    let doormode = this._window.findChildByName("doormode");
    if (this._navigator?.data.enteredGuestRoom != null) {
      switch (
        ((this._window.findChildByName("doormode_override_info").visible =
          originalData.hiddenByBc && !this._navigator.sessionData.hasSecurity(SecurityLevelEnum.EMPLOYEE)),
        originalData.doorMode)
      ) {
        case RoomSettingsData.DOORMODE_CLOSED:
          doormode?.setSelected(this._window.findChildByName("doormode_doorbell"));
          break;
        case RoomSettingsData.DOORMODE_PASSWORD:
          doormode?.setSelected(this._window.findChildByName("doormode_password"));
          break;
        case RoomSettingsData.DOORMODE_INVISIBLE:
          doormode?.setSelected(this._window.findChildByName("doormode_invisible"));
          break;
        case RoomSettingsData.DOORMODE_FRIENDS_ONLY:
          doormode?.setSelected(this._window.findChildByName("doormode_friends"));
          break;
        default:
          doormode?.setSelected(this._window.findChildByName("doormode_open"));
      }
      this.changePasswordField(originalData.doorMode === RoomSettingsData.DOORMODE_PASSWORD);
    }
    this.setCategorySelection(originalData.categoryId);
    this.setTradeModeSelection(originalData.tradeMode);
    this.refreshMaxVisitors(originalData);
    RoomSettingsCtrl.setTag(this._tag1Input, originalData.tags[0]);
    RoomSettingsCtrl.setTag(this._tag2Input, originalData.tags[1]);
    this.setCheckBoxSelected(this._allowPetsCheckBox, originalData.allowPets);
    this.setCheckBoxSelected(this._allowFoodConsumeCheckBox, originalData.allowFoodConsume);
    this.setCheckBoxSelected(this._muteAllPetsCheckBox, originalData.muteAllPets);
    this.setCheckBoxSelected(this._allowWalkThroughCheckBox, originalData.allowWalkThrough);
    this.setCheckBoxSelected(this._hideWallsCheckBox, originalData.hideWalls);
    if (this._doNotLeaveOnDoorTileCheckBox != null) {
      this.setCheckBoxSelected(this._doNotLeaveOnDoorTileCheckBox, !originalData.leaveOnDoorTileEnabled);
    }
    this.setCheckBoxSelected(this._idleSleepCheckBox, originalData.idleSleepEnabled);
    this._idleSleepTimeoutInput?.setText(
      originalData.idleSleepTimeoutSeconds > 0 ? `${originalData.idleSleepTimeoutSeconds}` : "",
    );
    this.setCheckBoxSelected(this._idleAutokickCheckBox, originalData.idleAutokickEnabled);
    this._idleAutokickTimeoutInput?.setText(
      originalData.idleAutokickTimeoutSeconds > 0 ? `${originalData.idleAutokickTimeoutSeconds}` : "",
    );
    if (this._floodFilterDropMenu != null) {
      this._floodFilterDropMenu.selection = originalData.chatSettings?.floodSensitivity ?? 0;
    }
    if (this._wallThicknessDropMenu != null) {
      this._wallThicknessDropMenu.selection = this.getThicknessSelectionIndex(originalData.wallThickness);
    }
    if (this._floorThicknessDropMenu != null) {
      this._floorThicknessDropMenu.selection = this.getThicknessSelectionIndex(originalData.floorThickness);
    }
    this.refreshRoomBehaviorSettingsState();
    this.populateRoomModerationSettings(originalData);
    this.clearErrors();
    this._populating = false;
  }
  populateRoomModerationSettings(roomSettingsData) {
    let isGroupRoom = this._groupId > 0;
    this.roomModerationMuteSettings = isGroupRoom
      ? [
          RoomModerationSettings.MODERATION_LEVEL_NONE,
          RoomModerationSettings.MODERATION_LEVEL_USER_WITH_RIGHTS,
          RoomModerationSettings.MODERATION_LEVEL_GROUP_ADMINS,
          RoomModerationSettings.MODERATION_LEVEL_GROUP_ADMINS_AND_RIGHTS,
        ]
      : [RoomModerationSettings.MODERATION_LEVEL_NONE, RoomModerationSettings.MODERATION_LEVEL_USER_WITH_RIGHTS];
    this.roomModerationBanSettings = isGroupRoom
      ? [
          RoomModerationSettings.MODERATION_LEVEL_NONE,
          RoomModerationSettings.MODERATION_LEVEL_USER_WITH_RIGHTS,
          RoomModerationSettings.MODERATION_LEVEL_GROUP_ADMINS,
          RoomModerationSettings.MODERATION_LEVEL_GROUP_ADMINS_AND_RIGHTS,
        ]
      : [RoomModerationSettings.MODERATION_LEVEL_NONE, RoomModerationSettings.MODERATION_LEVEL_USER_WITH_RIGHTS];
    this.roomModerationKickSettings = isGroupRoom
      ? [
          RoomModerationSettings.MODERATION_LEVEL_NONE,
          RoomModerationSettings.MODERATION_LEVEL_USER_WITH_RIGHTS,
          RoomModerationSettings.MODERATION_LEVEL_ALL,
          RoomModerationSettings.MODERATION_LEVEL_GROUP_ADMINS,
          RoomModerationSettings.MODERATION_LEVEL_GROUP_ADMINS_AND_RIGHTS,
        ]
      : [
          RoomModerationSettings.MODERATION_LEVEL_NONE,
          RoomModerationSettings.MODERATION_LEVEL_USER_WITH_RIGHTS,
          RoomModerationSettings.MODERATION_LEVEL_ALL,
        ];
    let moderationMuteDropdown = this._window?.findChildByName("moderation_mute_dropdown");
    moderationMuteDropdown?.populate(this.localizeItems(this.roomModerationMuteSettings));
    if (moderationMuteDropdown != null) {
      moderationMuteDropdown.selection = this.normalizeSelection(
        this.roomModerationMuteSettings,
        roomSettingsData.roomModerationSettings?.whoCanMute ?? 0,
      );
    }
    let moderationBanDropdown = this._window?.findChildByName("moderation_ban_dropdown");
    moderationBanDropdown?.populate(this.localizeItems(this.roomModerationBanSettings));
    if (moderationBanDropdown != null) {
      moderationBanDropdown.selection = this.normalizeSelection(
        this.roomModerationBanSettings,
        roomSettingsData.roomModerationSettings?.whoCanBan ?? 0,
      );
    }
    let moderationKickDropdown = this._window?.findChildByName("moderation_kick_dropdown");
    moderationKickDropdown?.populate(this.localizeItems(this.roomModerationKickSettings));
    if (moderationKickDropdown != null) {
      moderationKickDropdown.selection = this.normalizeSelection(
        this.roomModerationKickSettings,
        roomSettingsData.roomModerationSettings?.whoCanKick ?? 0,
      );
    }
    for (let dropdown of [moderationMuteDropdown, moderationBanDropdown, moderationKickDropdown]) {
      dropdown?.addEventListener(WindowEvent.WINDOW_EVENT_SELECTED, this.onUnfocus);
      dropdown?.addEventListener(WindowEvent.WINDOW_EVENT_UNSELECTED, this.onUnfocus);
    }
  }
  normalizeSelection(settings, level) {
    for (let i = 0; i < settings.length; i++) if (settings[i] === level) return i;
    return RoomModerationSettings.MODERATION_LEVEL_NONE;
  }
  localizeItems(levels) {
    let keys = [];
    for (let level of levels)
      switch (level) {
        case RoomModerationSettings.MODERATION_LEVEL_NONE:
          keys.push("${navigator.roomsettings.moderation.none}");
          break;
        case RoomModerationSettings.MODERATION_LEVEL_ALL:
          keys.push("${navigator.roomsettings.moderation.all}");
          break;
        case RoomModerationSettings.MODERATION_LEVEL_USER_WITH_RIGHTS:
          keys.push("${navigator.roomsettings.moderation.rights}");
          break;
        case RoomModerationSettings.MODERATION_LEVEL_GROUP_ADMINS:
          keys.push("${navigator.roomsettings.moderation.group_admins}");
          break;
        case RoomModerationSettings.MODERATION_LEVEL_GROUP_ADMINS_AND_RIGHTS:
          keys.push("${navigator.roomsettings.moderation.group_admins_and_rights}");
          break;
      }
    return keys;
  }
  VIPFeaturesAllowed() {
    return this._navigator?.sessionData.hasVip ?? false;
  }
  static get useHashTags() {
    return true;
  }
  static setTag(textFieldManager, tag) {
    textFieldManager?.setText(tag == null ? "" : (RoomSettingsCtrl.useHashTags ? "#" : "") + tag);
  }
  refreshMaxVisitors(roomSettingsData) {
    let options = [];
    let selectedIndex = -1;
    let optionIndex = 0;
    let visitorLimit = this.VIPFeaturesAllowed()
      ? RoomSettingsCtrl.HC_MAXIMUM_ROOM_VISITORS
      : RoomSettingsCtrl.MAXIMUM_ROOM_VISITORS;
    for (let i = 10; i <= visitorLimit; i += 5) {
      options.push(`${i}`);
      if (i === roomSettingsData.maximumVisitors) {
        selectedIndex = optionIndex;
      }
      optionIndex++;
    }
    if (roomSettingsData.maximumVisitors > visitorLimit) {
      options.push(`${visitorLimit}`);
      selectedIndex = optionIndex;
    }
    let maxvisitors = this._window?.findChildByName("maxvisitors");
    maxvisitors?.populate(options);
    if (maxvisitors != null) {
      maxvisitors.selection = selectedIndex > -1 ? selectedIndex : 0;
    }
  }
  setCategorySelection(categoryId) {
    let categories = this._window?.findChildByName("categories");
    let categoryNames = [];
    let selectedIndex = 0;
    let optionIndex = 0;
    for (let category of this._navigator?.data.allCategories ?? [])
      if ((category.visible || categoryId === category.nodeId) && !category.automatic) {
        categoryNames.push(category.visibleName);
        if (categoryId === category.nodeId) {
          selectedIndex = optionIndex;
        }
        optionIndex++;
      }
    categories?.populate(categoryNames);
    if (categories != null) {
      categories.selection = selectedIndex;
    }
  }
  setTradeModeSelection(tradeMode) {
    let tradesettings = this._window?.findChildByName("tradesettings");
    tradesettings?.populate([
      "${navigator.roomsettings.trade_not_allowed}",
      "${navigator.roomsettings.trade_not_with_Controller}",
      "${navigator.roomsettings.trade_allowed}",
    ]);
    if (tradesettings != null) {
      tradesettings.selection = tradeMode;
    }
  }
  getFlatCategoryByIndex(categoryId, index) {
    let optionIndex = 0;
    for (let category of this._navigator?.data.allCategories ?? [])
      if ((category.visible || categoryId === category.nodeId) && !category.automatic) {
        if (index === optionIndex) return category;
        optionIndex++;
      }
    return null;
  }
  onClose = __name((event) => {
    this.close();
  }, "onClose");
  onUnfocus = __name((event) => {
    if (!this._populating) {
      this.save();
    }
  }, "onUnfocus");
  onRoomBehaviorSettingsChanged = __name((event) => {
    this.refreshRoomBehaviorSettingsState();
    if (!this._populating && this.isRoomBehaviorSettingsReadyForSave()) {
      this.save();
    }
  }, "onRoomBehaviorSettingsChanged");
  save() {
    if (this._originalData == null || this._window == null || this._window.disposed) return;
    this.clearErrors();
    let saveableRoomSettingsData = new SaveableRoomSettingsData();
    saveableRoomSettingsData.roomId = this._originalData.roomId;
    saveableRoomSettingsData.name = this._nameInput?.getText() ?? "";
    saveableRoomSettingsData.description = this._descInput?.getText() ?? "";
    let selected = this._window.findChildByName("doormode")?.getSelected() ?? null;
    if (selected == null) saveableRoomSettingsData.doorMode = this._originalData.doorMode;
    else
      switch (selected.name) {
        case "doormode_doorbell":
          saveableRoomSettingsData.doorMode = RoomSettingsFlatInfo.DOORMODE_CLOSED;
          break;
        case "doormode_password":
          saveableRoomSettingsData.doorMode = RoomSettingsFlatInfo.DOORMODE_PASSWORD;
          break;
        case "doormode_invisible":
          saveableRoomSettingsData.doorMode = RoomSettingsFlatInfo.DOORMODE_INVISIBLE;
          break;
        case "doormode_friends":
          saveableRoomSettingsData.doorMode = RoomSettingsData.DOORMODE_FRIENDS_ONLY;
          break;
        default:
          saveableRoomSettingsData.doorMode = RoomSettingsFlatInfo.DOORMODE_OPEN;
      }
    if (saveableRoomSettingsData.doorMode === RoomSettingsFlatInfo.DOORMODE_PASSWORD) {
      let text = this._passwordInput?.getText() ?? "";
      let confirmPassword = this._passwordConfirmInput?.getText() ?? "";
      if (text !== confirmPassword) {
        this._passwordInput?.clearErrors();
        this.switchToTab(RoomSettingsCtrl.TAB_ACCESS_RIGHTS);
        this._passwordConfirmInput?.displayError("${navigator.roomsettings.invalidconfirm}");
        return;
      }
      if (text !== "") {
        saveableRoomSettingsData.password = text;
      }
    }
    let categories = this._window.findChildByName("categories");
    let flatCategoryByIndex = this.getFlatCategoryByIndex(this._originalData.categoryId, categories?.selection ?? 0);
    saveableRoomSettingsData.categoryId = flatCategoryByIndex?.nodeId ?? this._originalData.categoryId;
    let tradesettings = this._window.findChildByName("tradesettings");
    saveableRoomSettingsData.tradeMode = tradesettings?.selection ?? this._originalData.tradeMode;
    let maxvisitors = this._window.findChildByName("maxvisitors");
    let visitorOptions = maxvisitors?.enumerateSelection() ?? [];
    saveableRoomSettingsData.maximumVisitors = Number(
      visitorOptions[maxvisitors?.selection ?? 0] ?? this._originalData.maximumVisitors,
    );
    saveableRoomSettingsData.allowPets = this._allowPetsCheckBox?.isSelected ?? false;
    saveableRoomSettingsData.allowFoodConsume = this._allowFoodConsumeCheckBox?.isSelected ?? false;
    saveableRoomSettingsData.muteAllPets = this._muteAllPetsCheckBox?.isSelected ?? false;
    saveableRoomSettingsData.allowWalkThrough = this._allowWalkThroughCheckBox?.isSelected ?? false;
    saveableRoomSettingsData.hideWalls = this._hideWallsCheckBox?.isSelected ?? false;
    saveableRoomSettingsData.wallThickness = (this._wallThicknessDropMenu?.selection ?? 2) - 2;
    saveableRoomSettingsData.floorThickness = (this._floorThicknessDropMenu?.selection ?? 2) - 2;
    saveableRoomSettingsData.tags = [];
    this.addTag(this._tag1Input, saveableRoomSettingsData.tags);
    this.addTag(this._tag2Input, saveableRoomSettingsData.tags);
    this.setModeratorSettings(saveableRoomSettingsData);
    saveableRoomSettingsData.chatFloodSensitivity = this._floodFilterDropMenu?.selection ?? 0;
    if (this.VIPFeaturesAllowed()) {
      let sleepTimeout = 0;
      let autokickTimeout = 0;
      if (
        this._idleSleepCheckBox?.isSelected &&
        ((sleepTimeout = this.parsePositiveTimeout(this._idleSleepTimeoutInput)),
        !this.isIdleSleepTimeoutValid(sleepTimeout))
      ) {
        this.switchToTab(RoomSettingsCtrl.TAB_CLUB_AND_CHAT);
        this._idleSleepTimeoutInput?.displayError("${navigator.roomsettings.idle_sleep_timeout.invalid}");
        return;
      }
      if (
        this._idleAutokickCheckBox?.isSelected &&
        ((autokickTimeout = this.parsePositiveTimeout(this._idleAutokickTimeoutInput)),
        !this.isIdleAutokickTimeoutValid(autokickTimeout))
      ) {
        this.switchToTab(RoomSettingsCtrl.TAB_CLUB_AND_CHAT);
        this.displayIdleAutokickTimeoutError();
        return;
      }
      if (
        (this._idleSleepCheckBox?.isSelected ?? false) &&
        (this._idleAutokickCheckBox?.isSelected ?? false) &&
        !this.isIdleAutokickOffsetValid(sleepTimeout, autokickTimeout)
      ) {
        this.switchToTab(RoomSettingsCtrl.TAB_CLUB_AND_CHAT);
        this.displayIdleAutokickTimeoutError();
        return;
      }
      saveableRoomSettingsData.leaveOnDoorTileEnabled = !(this._doNotLeaveOnDoorTileCheckBox?.isSelected ?? false);
      saveableRoomSettingsData.idleSleepEnabled = this._idleSleepCheckBox?.isSelected ?? false;
      saveableRoomSettingsData.idleSleepTimeoutSeconds = saveableRoomSettingsData.idleSleepEnabled ? sleepTimeout : 0;
      saveableRoomSettingsData.idleAutokickEnabled = this._idleAutokickCheckBox?.isSelected ?? false;
      saveableRoomSettingsData.idleAutokickTimeoutSeconds = saveableRoomSettingsData.idleAutokickEnabled
        ? autokickTimeout
        : 0;
    } else {
      saveableRoomSettingsData.leaveOnDoorTileEnabled = this._originalData.leaveOnDoorTileEnabled;
      saveableRoomSettingsData.idleSleepEnabled = this._originalData.idleSleepEnabled;
      saveableRoomSettingsData.idleSleepTimeoutSeconds = this._originalData.idleSleepTimeoutSeconds;
      saveableRoomSettingsData.idleAutokickEnabled = this._originalData.idleAutokickEnabled;
      saveableRoomSettingsData.idleAutokickTimeoutSeconds = this._originalData.idleAutokickTimeoutSeconds;
    }
    this._savedFlatId = saveableRoomSettingsData.roomId;
    this._navigator?.send(new SaveRoomSettingsMessageComposer(saveableRoomSettingsData));
  }
  refreshRoomBehaviorSettingsState() {
    let vipAllowed = this.VIPFeaturesAllowed();
    if (vipAllowed) {
      this.enableWindow(this._hideWallsCheckBox);
      this.enableWindow(this._wallThicknessDropMenu);
      this.enableWindow(this._floorThicknessDropMenu);
      this.enableWindow(this._hideWallsText);
      this.enableWindow(this._doNotLeaveOnDoorTileCheckBox);
      this.enableWindow(this._doNotLeaveOnDoorTileText);
    } else {
      this.disableWindow(this._hideWallsCheckBox);
      this.disableWindow(this._wallThicknessDropMenu);
      this.disableWindow(this._floorThicknessDropMenu);
      this.disableWindow(this._hideWallsText);
      this.disableWindow(this._doNotLeaveOnDoorTileCheckBox);
      this.disableWindow(this._doNotLeaveOnDoorTileText);
    }
    this.refreshTimeoutFieldState(
      this._idleSleepCheckBox,
      this._idleSleepText,
      this._idleSleepTimeoutInput,
      this._idleSleepTimeoutLabel,
      vipAllowed,
    );
    this.refreshTimeoutFieldState(
      this._idleAutokickCheckBox,
      this._idleAutokickText,
      this._idleAutokickTimeoutInput,
      this._idleAutokickTimeoutLabel,
      vipAllowed,
    );
  }
  refreshTimeoutFieldState(checkBox, checkBoxText, textFieldManager, timeoutLabel, vipAllowed) {
    if (vipAllowed) {
      this.enableWindow(checkBox);
      this.enableWindow(checkBoxText);
    } else {
      this.disableWindow(checkBox);
      this.disableWindow(checkBoxText);
    }
    if (vipAllowed && (checkBox?.isSelected ?? false)) {
      this.enableWindow(textFieldManager?.input ?? null);
      this.enableWindow(timeoutLabel);
    } else {
      textFieldManager?.clearErrors();
      this.disableWindow(textFieldManager?.input ?? null);
      this.disableWindow(timeoutLabel);
    }
  }
  isRoomBehaviorSettingsReadyForSave() {
    if (!this.VIPFeaturesAllowed()) return true;
    let sleepTimeout = this._idleSleepCheckBox?.isSelected ? this.parsePositiveTimeout(this._idleSleepTimeoutInput) : 0;
    if ((this._idleSleepCheckBox?.isSelected ?? false) && !this.isIdleSleepTimeoutValid(sleepTimeout)) return false;
    let autokickTimeout = this._idleAutokickCheckBox?.isSelected
      ? this.parsePositiveTimeout(this._idleAutokickTimeoutInput)
      : 0;
    return !(
      ((this._idleAutokickCheckBox?.isSelected ?? false) && !this.isIdleAutokickTimeoutValid(autokickTimeout)) ||
      ((this._idleSleepCheckBox?.isSelected ?? false) &&
        (this._idleAutokickCheckBox?.isSelected ?? false) &&
        !this.isIdleAutokickOffsetValid(sleepTimeout, autokickTimeout))
    );
  }
  parsePositiveTimeout(textFieldManager) {
    let text = NavigatorUtil.trim(textFieldManager?.getText() ?? "") ?? "";
    let digitsPattern = /^\d+$/;
    if (text.length < 1 || !digitsPattern.test(text)) return -1;
    let value = Number(text);
    return value > 0 ? value : -1;
  }
  isIdleSleepTimeoutValid(seconds) {
    return (
      seconds >= RoomSettingsCtrl.MIN_IDLE_SLEEP_TIMEOUT_SECONDS &&
      seconds <= RoomSettingsCtrl.MAX_IDLE_SLEEP_TIMEOUT_SECONDS
    );
  }
  isIdleAutokickTimeoutValid(seconds) {
    return (
      seconds >= RoomSettingsCtrl.MIN_IDLE_AUTOKICK_TIMEOUT_SECONDS &&
      seconds <= RoomSettingsCtrl.MAX_IDLE_AUTOKICK_TIMEOUT_SECONDS
    );
  }
  isIdleAutokickOffsetValid(sleepTimeout, autokickTimeout) {
    return autokickTimeout >= sleepTimeout + RoomSettingsCtrl.MIN_AUTOKICK_SLEEP_GAP_SECONDS;
  }
  displayIdleAutokickTimeoutError() {
    let messageKey = "${navigator.roomsettings.idle_autokick_timeout.invalid}";
    let sleepTimeout = this._idleSleepCheckBox?.isSelected ? this.parsePositiveTimeout(this._idleSleepTimeoutInput) : 0;
    let autokickTimeout = this._idleAutokickCheckBox?.isSelected
      ? this.parsePositiveTimeout(this._idleAutokickTimeoutInput)
      : 0;
    if (
      (this._idleSleepCheckBox?.isSelected ?? false) &&
      (this._idleAutokickCheckBox?.isSelected ?? false) &&
      this.isIdleSleepTimeoutValid(sleepTimeout) &&
      this.isIdleAutokickTimeoutValid(autokickTimeout) &&
      !this.isIdleAutokickOffsetValid(sleepTimeout, autokickTimeout)
    ) {
      messageKey = "${navigator.roomsettings.idle_autokick_timeout.offset.invalid}";
    }
    this._idleAutokickTimeoutInput?.displayError(messageKey);
  }
  handleCustomRoomSettingSaveError(event) {
    switch (event) {
      case "idleSleepTimeoutSeconds":
        this.switchToTab(RoomSettingsCtrl.TAB_CLUB_AND_CHAT);
        this._idleSleepTimeoutInput?.displayError("${navigator.roomsettings.idle_sleep_timeout.invalid}");
        return true;
      case "idleAutokickTimeoutSeconds":
        this.switchToTab(RoomSettingsCtrl.TAB_CLUB_AND_CHAT);
        this.displayIdleAutokickTimeoutError();
        return true;
      default:
        return false;
    }
  }
  addTag(textFieldManager, tags) {
    let text = textFieldManager?.getText() ?? "";
    if (text === "") return;
    let tag = text;
    if (RoomSettingsCtrl.useHashTags && tag.charAt(0) === "#") {
      tag = tag.substring(1);
    }
    tags.push(tag);
  }
  setModeratorSettings(saveableRoomSettingsData) {
    let moderationMuteDropdown = this._window?.findChildByName("moderation_mute_dropdown");
    saveableRoomSettingsData.whoCanMute =
      this.roomModerationMuteSettings[moderationMuteDropdown?.selection ?? 0] ??
      RoomModerationSettings.MODERATION_LEVEL_NONE;
    let moderationBanDropdown = this._window?.findChildByName("moderation_ban_dropdown");
    saveableRoomSettingsData.whoCanBan =
      this.roomModerationBanSettings[moderationBanDropdown?.selection ?? 0] ??
      RoomModerationSettings.MODERATION_LEVEL_NONE;
    let moderationKickDropdown = this._window?.findChildByName("moderation_kick_dropdown");
    saveableRoomSettingsData.whoCanKick =
      this.roomModerationKickSettings[moderationKickDropdown?.selection ?? 0] ??
      RoomModerationSettings.MODERATION_LEVEL_NONE;
  }
  onDeleteButtonClick = __name((event, target) => {
    if (!(event.type !== WindowMouseEvent.CLICK || this._navigator == null)) {
      if (this._flatId === this._navigator.homeRoomId) {
        this._navigator.windowManager.alert(
          "${navigator.delete.homeroom.title}",
          "${navigator.delete.homeroom.body}",
          0,
          this.onAlertClose,
        );
        return;
      }
      if (this._groupId > 0) {
        this._navigator.windowManager.alert(
          "${group.deletebase.title}",
          "${group.deletebase.body}",
          0,
          this.onAlertClose,
        );
        return;
      }
      if (this._originalData != null) {
        this._confirmDialog?.dispose();
        this._navigator.registerParameter(
          "navigator.roomsettings.deleteroom.confirm.message",
          "room_name",
          this._originalData.name,
        );
        this._confirmDialog = new ConfirmDialogView(
          this._navigator,
          this.onConfirmRoomDelete,
          "${navigator.roomsettings}",
          "${navigator.roomsettings.deleteroom.confirm.message}",
        );
      }
    }
  }, "onDeleteButtonClick");
  onBuildersClubFaqButtonClick = __name((event, target) => {
    if (event.type === WindowMouseEvent.CLICK) {
      this._navigator?.windowManager.context?.createLinkEvent("habbopages/builders-club/faq");
    }
  }, "onBuildersClubFaqButtonClick");
  onAlertClose = __name((dialog, event) => {
    dialog.dispose();
  }, "onAlertClose");
  onConfirmRoomDelete = __name(() => {
    if (
      !(this._navigator == null || this._originalData == null) &&
      (this._navigator.send(new DeleteRoomMessageComposer(this._originalData.roomId)),
      this.close(),
      this._navigator.data.guestRoomSearchResults != null)
    ) {
      let guestRoomSearchResults = this._navigator.data.guestRoomSearchResults;
      this._navigator.mainViewCtrl?.startSearch(
        this._navigator.tabs.getSelected().id,
        guestRoomSearchResults.searchType,
        guestRoomSearchResults.searchParam,
      );
    }
  }, "onConfirmRoomDelete");
  onDoorModePasswordSelect = __name((event) => {
    this.changePasswordField(true);
  }, "onDoorModePasswordSelect");
  onDoorModePasswordUnselect = __name((event) => {
    this.changePasswordField(false);
  }, "onDoorModePasswordUnselect");
  changePasswordField(visible) {
    let passwordContainer = this.getPasswordContainer();
    if (passwordContainer != null) {
      passwordContainer.visible = visible;
    }
  }
  refreshGroupMemberDisclaimer() {
    if (!(
      !this.isContentVisible(RoomSettingsCtrl.TAB_ACCESS_RIGHTS) ||
      this._navigator?.data.enteredGuestRoom == null ||
      this._window == null
    )) {
      this._window.findChildByName("guild_access_disclaimer").visible =
        this._navigator.data.enteredGuestRoom.habboGroupId > 0;
    }
  }
  refreshFlatControllers() {
    if (
      !this.isContentVisible(RoomSettingsCtrl.TAB_ROOM_RIGHTS) ||
      this._navigator?.data.enteredGuestRoom == null ||
      this._window == null ||
      this._originalData == null
    )
      return;
    let controllers;
    if (this._originalData.controllersById == null) {
      this._originalData.controllersById = new Map();
      this._navigator.send(new GetFlatControllersMessageComposer(this._originalData.roomId));
      controllers = [];
    } else {
      controllers = this._originalData.controllerList;
    }
    let filterText = (this._window.findChildByName("filter_users_input")?.text ?? "").toLowerCase();
    let friendsWithNoRights = this.getFriendsWithNoRights();
    this._usersWithRightsListCtrl.refresh(
      this._window.findChildByName("users_with_rights_item_list"),
      controllers,
      filterText,
      this._originalData.highlightedUserId,
    );
    this._friendsListCtrl.refresh(
      this._window.findChildByName("friends_item_list"),
      friendsWithNoRights,
      filterText,
      this._originalData.highlightedUserId,
    );
    this._navigator.registerParameter(
      "navigator.flatctrls.userswithrights",
      "displayed",
      `${this._usersWithRightsListCtrl.userCount}`,
    );
    this._navigator.registerParameter("navigator.flatctrls.friends", "displayed", `${this._friendsListCtrl.userCount}`);
    this._navigator.registerParameter("navigator.flatctrls.userswithrights", "total", `${controllers.length}`);
    this._navigator.registerParameter("navigator.flatctrls.friends", "total", `${friendsWithNoRights.length}`);
  }
  refreshBannedUsers() {
    if (
      this._currentTab !== RoomSettingsCtrl.TAB_MODERATION ||
      this._navigator == null ||
      this._window == null ||
      this._originalData == null
    )
      return;
    let bannedUsers;
    if (this._originalData.bannedUsersById == null) {
      this._navigator.send(new GetBannedUsersFromRoomMessageComposer(this._originalData.roomId));
      bannedUsers = [];
    } else {
      bannedUsers = this._originalData.bannedUsersList;
    }
    this._bannedUsersListCtrl.refresh(this._window.findChildByName("moderation_banned_users"), bannedUsers, "", 0);
  }
  getFriendsWithNoRights() {
    let controllersById = this._originalData?.controllersById ?? null;
    let friends = [];
    if (controllersById == null) return friends;
    for (let friend of this._navigator?.data.friendList.list ?? [])
      if (controllersById.get(friend.userId) == null) {
        friends.push(friend);
      }
    return friends;
  }
  onRemoveAllFlatCtrlsClick = __name((event) => {
    if (this._navigator != null) {
      this._confirmDialog?.dispose();
      this._confirmDialog = new ConfirmDialogView(
        this._navigator,
        this.onRemoveAllFlatCtrlsConfirm,
        "${navigator.flatctrls.removeconfirm.title}",
        "${navigator.flatctrls.removeconfirm.info}",
      );
    }
  }, "onRemoveAllFlatCtrlsClick");
  onRemoveAllFlatCtrlsConfirm = __name(() => {
    this._navigator?.send(new RemoveAllRightsMessageComposer(this._flatId));
  }, "onRemoveAllFlatCtrlsConfirm");
  onTab = __name((event, target) => {
    if (event.type === WindowMouseEvent.CLICK) {
      this._currentTab = target.id;
      this.refresh();
      if (this._currentTab === RoomSettingsCtrl.TAB_ACCESS_RIGHTS) {
        this._navigator?.tracking.trackEventLogOncePerSession(
          "InterfaceExplorer",
          "select",
          "room.settings.doormode.seen",
        );
      }
    }
  }, "onTab");
  onUserFilterChange = __name((event) => {
    this.refreshFlatControllers();
  }, "onUserFilterChange");
  onUnbanClick = __name((event) => {
    if (this._window == null || this._navigator == null || this._bannedUsersListCtrl.selectedRow < 0) return;
    let bannedUserId =
      this._window
        .findChildByName("moderation_banned_users")
        ?.getListItemAt(this._bannedUsersListCtrl.selectedRow)
        ?.findChildByName("user_info_region")?.id ?? 0;
    if (bannedUserId > 0) {
      this._navigator.send(new UnbanUserFromRoomMessageComposer(bannedUserId, this._flatId));
    }
  }, "onUnbanClick");
  getHelpPageWithTab(tab) {
    return tab === RoomSettingsCtrl.TAB_CLUB_AND_CHAT ? "chat/options" : "";
  }
  onWalkThroughMouseOver = __name((event) => {
    this._navigator?.tracking.trackEventLogOncePerSession(
      "InterfaceExplorer",
      "hover",
      "room.settings.walkthrough.seen",
    );
  }, "onWalkThroughMouseOver");
  onFloodFilterMouseOver = __name((event) => {
    this._navigator?.tracking.trackEventLogOncePerSession(
      "InterfaceExplorer",
      "hover",
      "room.settings.chat.floodfilter.seen",
    );
  }, "onFloodFilterMouseOver");
  getPasswordContainer() {
    return this._window?.findChildByName("password_container");
  }
  getRemoveAllFlatCtrlsButton() {
    return this._window?.findChildByName("remove_all_flat_ctrls");
  }
  showDeleteButton() {
    if (this._window == null || this._navigator == null) return;
    let removeLinkRegion = this._window.findChildByName("remove_link_region");
    let removeLink = this._window.findChildByName("remove_link");
    let removeIcon = this._window.findChildByName("remove_icon");
    if (this._navigator.sessionData.isAccountSafetyLocked()) {
      removeLinkRegion?.disable();
      if (removeLink != null) {
        removeLink.blend = 0.5;
      }
      if (removeIcon != null) {
        removeIcon.blend = 0.5;
      }
    } else {
      removeLinkRegion?.enable();
      if (removeLink != null) {
        removeLink.blend = 1;
      }
      if (removeIcon != null) {
        removeIcon.blend = 1;
      }
    }
  }
  refreshNavigatorTabs() {
    if (
      this._window != null &&
      ((this._tabContext = this._window.findChildByName("tab_context")), this._tabContext != null)
    ) {
      for (let i = 0; i < this._tabContext.numTabItems; i++) {
        let tabItem = this._tabContext.getTabItemAt(i);
        if (tabItem == null) continue;
        let hidden =
          this._removeTabsForNavigatorView &&
          (tabItem.id === RoomSettingsCtrl.TAB_ACCESS_RIGHTS || tabItem.id === RoomSettingsCtrl.TAB_ROOM_RIGHTS);
        tabItem.visible = !hidden;
      }
      this._tabContext.selector?.setSelected(this._window.findChildByName(`tab_${this._currentTab}`));
    }
  }
  resizeTabs() {
    if (this._window == null || this._tabContext == null) return;
    let visibleTabCount = 0;
    for (let i = 0; i < this._tabContext.numTabItems; i++)
      if (this._tabContext.getTabItemAt(i)?.visible) {
        visibleTabCount++;
      }
    if (visibleTabCount < 1) return;
    let tabWidth = Math.floor(this._window.width / visibleTabCount);
    tabWidth -= 1;
    for (let i = 0; i < this._tabContext.numTabItems; i++) {
      let tabItem = this._tabContext.getTabItemAt(i);
      if (tabItem == null) continue;
      let hidden =
        this._removeTabsForNavigatorView &&
        (tabItem.id === RoomSettingsCtrl.TAB_ACCESS_RIGHTS || tabItem.id === RoomSettingsCtrl.TAB_ROOM_RIGHTS);
      tabItem.width = hidden ? 0 : tabWidth;
    }
  }
  setCheckBoxSelected(checkBox, selected) {
    if (checkBox != null) {
      if (selected) {
        checkBox.select();
      } else {
        checkBox.unselect();
      }
    }
  }
};

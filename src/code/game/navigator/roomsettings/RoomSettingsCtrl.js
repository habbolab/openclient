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
  onFlatControllers(e, t) {
    if (!(!this.isAcceptFlatControllerUpdate(e) || this._originalData == null)) {
      for (let r of t) this._originalData.setFlatController(r.userId, r);
      this.checkFlatControllerRefresh();
    }
  }
  onFlatControllerAdded(e, flatControllerData) {
    if (!(!this.isAcceptFlatControllerUpdate(e) || this._originalData == null)) {
      this._originalData.setFlatController(flatControllerData.userId, flatControllerData);
      this.checkFlatControllerRefresh();
    }
  }
  onFlatControllerRemoved(e, t) {
    if (!(!this.isAcceptFlatControllerUpdate(e) || this._originalData == null)) {
      this._originalData.setFlatController(t, null);
      this.checkFlatControllerRefresh();
    }
  }
  onBannedUsersFromRoom(e, t) {
    if (!(!this.isAcceptBannedUsersFromRoomUpdate(e) || this._originalData == null)) {
      for (let r of t) this._originalData.setBannedUser(r.userId, r);
      this.checkBannedUsersFromRoomRefresh();
    }
  }
  onUserUnbannedFromRoom(e, t) {
    if (!(!this.isAcceptBannedUsersFromRoomUpdate(e) || this._originalData == null)) {
      this._originalData.setBannedUser(t, null);
      this.checkBannedUsersFromRoomRefresh();
    }
  }
  onFriendListUpdate() {
    this.checkFlatControllerRefresh();
  }
  onRoomSettingsSaveError(e, t, r) {
    if (!(e !== this._flatId || this._savedFlatId < 1)) {
      this._savedFlatId = 0;
      if (t === RoomSettingsSaveErrorMessageParser.ERROR_INVALID_NAME) {
        this.switchToTab(RoomSettingsCtrl.TAB_BASIC);
        this._nameInput?.displayError("${navigator.roomsettings.roomnameismandatory}");
      } else {
        if (t === RoomSettingsSaveErrorMessageParser.ERROR_UNACCEPTABLE_NAME) {
          this.switchToTab(RoomSettingsCtrl.TAB_BASIC);
          this._nameInput?.displayError("${navigator.roomsettings.unacceptablewords}");
        } else {
          if (t === RoomSettingsSaveErrorMessageParser.ERROR_UNACCEPTABLE_DESCRIPTION) {
            this.switchToTab(RoomSettingsCtrl.TAB_BASIC);
            this._descInput?.displayError("${navigator.roomsettings.unacceptablewords}");
          } else {
            if (t === RoomSettingsSaveErrorMessageParser.ERROR_INVALID_TAG) {
              this.switchToTab(RoomSettingsCtrl.TAB_BASIC);
              this.setTagError(this._tag1Input, r, "${navigator.roomsettings.unacceptablewords}");
              this.setTagError(this._tag2Input, r, "${navigator.roomsettings.unacceptablewords}");
            } else {
              if (t === RoomSettingsSaveErrorMessageParser.ERROR_NON_USER_CHOOSABLE_TAG) {
                this.switchToTab(RoomSettingsCtrl.TAB_BASIC);
                this.setTagError(this._tag1Input, r, "${navigator.roomsettings.nonuserchoosabletag}");
                this.setTagError(this._tag2Input, r, "${navigator.roomsettings.nonuserchoosabletag}");
              } else {
                if (t === RoomSettingsSaveErrorMessageParser.ERROR_INVALID_PASSWORD) {
                  this.switchToTab(RoomSettingsCtrl.TAB_ACCESS_RIGHTS);
                  this._passwordInput?.displayError("${navigator.roomsettings.passwordismandatory}");
                } else {
                  if (t === RoomSettingsSaveErrorMessageParser.ERROR_TOO_MANY_CHARACTERS_IN_TAG) {
                    this.switchToTab(RoomSettingsCtrl.TAB_BASIC);
                    this.setTagError(this._tag1Input, r, "${navigator.roomsettings.toomanycharacters}");
                    this.setTagError(this._tag2Input, r, "${navigator.roomsettings.toomanycharacters}");
                  } else {
                    if (t === RoomSettingsSaveErrorMessageParser.ERROR_CUSTOM_MESSAGE) {
                      if (!this.handleCustomRoomSettingSaveError(r)) {
                        this.switchToTab(RoomSettingsCtrl.TAB_BASIC);
                        this._nameInput?.displayError(`Update failed: error ${t}`);
                      }
                    } else {
                      this.switchToTab(RoomSettingsCtrl.TAB_BASIC);
                      this._nameInput?.displayError(`Update failed: error ${t}`);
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
  linkReceived(e) {
    if (!(e.split("/").length < 2)) {
      if (this._window != null) {
        this._window.dispose();
        this._window = null;
      }
    }
  }
  isAcceptFlatControllerUpdate(e) {
    return e === this._flatId && this._originalData != null;
  }
  isAcceptBannedUsersFromRoomUpdate(e) {
    return e === this._flatId && this._originalData != null;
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
  isContentVisible(e) {
    return this._currentTab === e;
  }
  setTagError(textFieldManager, t, r) {
    if (textFieldManager != null && t === textFieldManager.getText().toLowerCase()) {
      textFieldManager.displayError(r);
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
    for (let c of [1, 2, 3, 4, 5]) this._window.findChildByName(`tab_${c}`).procedure = this.onTab;
    this._window.findChildByName("builders_faq_button").procedure = this.onBuildersClubFaqButtonClick;
    this.showDeleteButton();
    let childByName = this._window.findChildByName("doormode_password");
    childByName?.addEventListener(WindowEvent.WINDOW_EVENT_SELECT, this.onDoorModePasswordSelect);
    childByName?.addEventListener(WindowEvent.WINDOW_EVENT_UNSELECT, this.onDoorModePasswordUnselect);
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
    let t = [
      this._nameInput,
      this._descInput,
      this._tag1Input,
      this._tag2Input,
      this._passwordInput,
      this._passwordConfirmInput,
      this._idleSleepTimeoutInput,
      this._idleAutokickTimeoutInput,
    ];
    for (let c of t) c?.input?.addEventListener(WindowEvent.WINDOW_EVENT_UNFOCUSED, this.onUnfocus);
    let r = [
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
    for (let c of r) {
      c?.addEventListener(WindowEvent.WINDOW_EVENT_SELECTED, this.onUnfocus);
      c?.addEventListener(WindowEvent.WINDOW_EVENT_UNSELECTED, this.onUnfocus);
    }
    let a = [this._doNotLeaveOnDoorTileCheckBox, this._idleSleepCheckBox, this._idleAutokickCheckBox];
    for (let c of a) {
      c?.addEventListener(WindowEvent.WINDOW_EVENT_SELECTED, this.onRoomBehaviorSettingsChanged);
      c?.addEventListener(WindowEvent.WINDOW_EVENT_UNSELECTED, this.onRoomBehaviorSettingsChanged);
    }
    let childByName2 = this._window.findChildByName("doormode_friends_label");
    if (childByName2 != null) {
      let c = "roomsettings.access_rights.friends";
      let text = this._navigator.getText(c);
      childByName2.caption = text === c ? "Friends Only" : text;
    }
    for (let c of ["doormode_open", "doormode_doorbell", "doormode_password", "doormode_invisible", "doormode_friends"])
      this._window.findChildByName(c)?.addEventListener(WindowEvent.WINDOW_EVENT_SELECTED, this.onUnfocus);
    for (let c of [
      "moderation_mute_none",
      "moderation_mute_rights",
      "moderation_kick_none",
      "moderation_kick_rights",
      "moderation_kick_all",
      "moderation_ban_none",
      "moderation_ban_rights",
    ])
      this._window.findChildByName(c)?.addEventListener(WindowEvent.WINDOW_EVENT_SELECT, this.onUnfocus);
    this.changePasswordField(false);
    let childByName3 = this._window.findChildByName("remove_link");
    let d = this._window.findChildByName("remove_icon");
    if (childByName3 != null && d != null) {
      d.x = childByName3.x - 15;
    }
    this._window.findChildByName("tradesettings_label").visible = true;
    this._window.findChildByName("tradesettings").visible = true;
    this._window.findChildByName("moderation_unban_btn")?.addEventListener(WindowMouseEvent.CLICK, this.onUnbanClick);
    this._window.center();
    this.switchToTab(RoomSettingsCtrl.TAB_BASIC);
  }
  getTabContainer(e) {
    return this._window?.findChildByName(`tab_container_${e}`);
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
  getThicknessSelectionIndex(e) {
    switch (e) {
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
    let childByName = this._window.findChildByName("doormode");
    if (this._navigator?.data.enteredGuestRoom != null) {
      switch (
        ((this._window.findChildByName("doormode_override_info").visible =
          originalData.hiddenByBc && !this._navigator.sessionData.hasSecurity(SecurityLevelEnum.EMPLOYEE)),
        originalData.doorMode)
      ) {
        case RoomSettingsData.DOORMODE_CLOSED:
          childByName?.setSelected(this._window.findChildByName("doormode_doorbell"));
          break;
        case RoomSettingsData.DOORMODE_PASSWORD:
          childByName?.setSelected(this._window.findChildByName("doormode_password"));
          break;
        case RoomSettingsData.DOORMODE_INVISIBLE:
          childByName?.setSelected(this._window.findChildByName("doormode_invisible"));
          break;
        case RoomSettingsData.DOORMODE_FRIENDS_ONLY:
          childByName?.setSelected(this._window.findChildByName("doormode_friends"));
          break;
        default:
          childByName?.setSelected(this._window.findChildByName("doormode_open"));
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
    let t = this._groupId > 0;
    this.roomModerationMuteSettings = t
      ? [
          RoomModerationSettings.MODERATION_LEVEL_NONE,
          RoomModerationSettings.MODERATION_LEVEL_USER_WITH_RIGHTS,
          RoomModerationSettings.MODERATION_LEVEL_GROUP_ADMINS,
          RoomModerationSettings.MODERATION_LEVEL_GROUP_ADMINS_AND_RIGHTS,
        ]
      : [RoomModerationSettings.MODERATION_LEVEL_NONE, RoomModerationSettings.MODERATION_LEVEL_USER_WITH_RIGHTS];
    this.roomModerationBanSettings = t
      ? [
          RoomModerationSettings.MODERATION_LEVEL_NONE,
          RoomModerationSettings.MODERATION_LEVEL_USER_WITH_RIGHTS,
          RoomModerationSettings.MODERATION_LEVEL_GROUP_ADMINS,
          RoomModerationSettings.MODERATION_LEVEL_GROUP_ADMINS_AND_RIGHTS,
        ]
      : [RoomModerationSettings.MODERATION_LEVEL_NONE, RoomModerationSettings.MODERATION_LEVEL_USER_WITH_RIGHTS];
    this.roomModerationKickSettings = t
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
    let childByName = this._window?.findChildByName("moderation_mute_dropdown");
    childByName?.populate(this.localizeItems(this.roomModerationMuteSettings));
    if (childByName != null) {
      childByName.selection = this.normalizeSelection(
        this.roomModerationMuteSettings,
        roomSettingsData.roomModerationSettings?.whoCanMute ?? 0,
      );
    }
    let childByName2 = this._window?.findChildByName("moderation_ban_dropdown");
    childByName2?.populate(this.localizeItems(this.roomModerationBanSettings));
    if (childByName2 != null) {
      childByName2.selection = this.normalizeSelection(
        this.roomModerationBanSettings,
        roomSettingsData.roomModerationSettings?.whoCanBan ?? 0,
      );
    }
    let childByName3 = this._window?.findChildByName("moderation_kick_dropdown");
    childByName3?.populate(this.localizeItems(this.roomModerationKickSettings));
    if (childByName3 != null) {
      childByName3.selection = this.normalizeSelection(
        this.roomModerationKickSettings,
        roomSettingsData.roomModerationSettings?.whoCanKick ?? 0,
      );
    }
    for (let o of [childByName, childByName2, childByName3]) {
      o?.addEventListener(WindowEvent.WINDOW_EVENT_SELECTED, this.onUnfocus);
      o?.addEventListener(WindowEvent.WINDOW_EVENT_UNSELECTED, this.onUnfocus);
    }
  }
  normalizeSelection(e, t) {
    for (let i = 0; i < e.length; i++) if (e[i] === t) return i;
    return RoomModerationSettings.MODERATION_LEVEL_NONE;
  }
  localizeItems(e) {
    let t = [];
    for (let r of e)
      switch (r) {
        case RoomModerationSettings.MODERATION_LEVEL_NONE:
          t.push("${navigator.roomsettings.moderation.none}");
          break;
        case RoomModerationSettings.MODERATION_LEVEL_ALL:
          t.push("${navigator.roomsettings.moderation.all}");
          break;
        case RoomModerationSettings.MODERATION_LEVEL_USER_WITH_RIGHTS:
          t.push("${navigator.roomsettings.moderation.rights}");
          break;
        case RoomModerationSettings.MODERATION_LEVEL_GROUP_ADMINS:
          t.push("${navigator.roomsettings.moderation.group_admins}");
          break;
        case RoomModerationSettings.MODERATION_LEVEL_GROUP_ADMINS_AND_RIGHTS:
          t.push("${navigator.roomsettings.moderation.group_admins_and_rights}");
          break;
      }
    return t;
  }
  VIPFeaturesAllowed() {
    return this._navigator?.sessionData.hasVip ?? false;
  }
  static get useHashTags() {
    return true;
  }
  static setTag(textFieldManager, t) {
    textFieldManager?.setText(t == null ? "" : (RoomSettingsCtrl.useHashTags ? "#" : "") + t);
  }
  refreshMaxVisitors(roomSettingsData) {
    let t = [];
    let r = -1;
    let a = 0;
    let s = this.VIPFeaturesAllowed()
      ? RoomSettingsCtrl.HC_MAXIMUM_ROOM_VISITORS
      : RoomSettingsCtrl.MAXIMUM_ROOM_VISITORS;
    for (let i = 10; i <= s; i += 5) {
      t.push(`${i}`);
      if (i === roomSettingsData.maximumVisitors) {
        r = a;
      }
      a++;
    }
    if (roomSettingsData.maximumVisitors > s) {
      t.push(`${s}`);
      r = a;
    }
    let childByName = this._window?.findChildByName("maxvisitors");
    childByName?.populate(t);
    if (childByName != null) {
      childByName.selection = r > -1 ? r : 0;
    }
  }
  setCategorySelection(e) {
    let childByName = this._window?.findChildByName("categories");
    let r = [];
    let a = 0;
    let s = 0;
    for (let o of this._navigator?.data.allCategories ?? [])
      if ((o.visible || e === o.nodeId) && !o.automatic) {
        r.push(o.visibleName);
        if (e === o.nodeId) {
          a = s;
        }
        s++;
      }
    childByName?.populate(r);
    if (childByName != null) {
      childByName.selection = a;
    }
  }
  setTradeModeSelection(e) {
    let childByName = this._window?.findChildByName("tradesettings");
    childByName?.populate([
      "${navigator.roomsettings.trade_not_allowed}",
      "${navigator.roomsettings.trade_not_with_Controller}",
      "${navigator.roomsettings.trade_allowed}",
    ]);
    if (childByName != null) {
      childByName.selection = e;
    }
  }
  getFlatCategoryByIndex(e, t) {
    let r = 0;
    for (let a of this._navigator?.data.allCategories ?? [])
      if ((a.visible || e === a.nodeId) && !a.automatic) {
        if (t === r) return a;
        r++;
      }
    return null;
  }
  onClose = __name((e) => {
    this.close();
  }, "onClose");
  onUnfocus = __name((e) => {
    if (!this._populating) {
      this.save();
    }
  }, "onUnfocus");
  onRoomBehaviorSettingsChanged = __name((e) => {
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
      let text2 = this._passwordConfirmInput?.getText() ?? "";
      if (text !== text2) {
        this._passwordInput?.clearErrors();
        this.switchToTab(RoomSettingsCtrl.TAB_ACCESS_RIGHTS);
        this._passwordConfirmInput?.displayError("${navigator.roomsettings.invalidconfirm}");
        return;
      }
      if (text !== "") {
        saveableRoomSettingsData.password = text;
      }
    }
    let childByName = this._window.findChildByName("categories");
    let flatCategoryByIndex = this.getFlatCategoryByIndex(this._originalData.categoryId, childByName?.selection ?? 0);
    saveableRoomSettingsData.categoryId = flatCategoryByIndex?.nodeId ?? this._originalData.categoryId;
    let childByName2 = this._window.findChildByName("tradesettings");
    saveableRoomSettingsData.tradeMode = childByName2?.selection ?? this._originalData.tradeMode;
    let childByName3 = this._window.findChildByName("maxvisitors");
    let c = childByName3?.enumerateSelection() ?? [];
    saveableRoomSettingsData.maximumVisitors = Number(
      c[childByName3?.selection ?? 0] ?? this._originalData.maximumVisitors,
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
      let f = 0;
      let l = 0;
      if (
        this._idleSleepCheckBox?.isSelected &&
        ((f = this.parsePositiveTimeout(this._idleSleepTimeoutInput)), !this.isIdleSleepTimeoutValid(f))
      ) {
        this.switchToTab(RoomSettingsCtrl.TAB_CLUB_AND_CHAT);
        this._idleSleepTimeoutInput?.displayError("${navigator.roomsettings.idle_sleep_timeout.invalid}");
        return;
      }
      if (
        this._idleAutokickCheckBox?.isSelected &&
        ((l = this.parsePositiveTimeout(this._idleAutokickTimeoutInput)), !this.isIdleAutokickTimeoutValid(l))
      ) {
        this.switchToTab(RoomSettingsCtrl.TAB_CLUB_AND_CHAT);
        this.displayIdleAutokickTimeoutError();
        return;
      }
      if (
        (this._idleSleepCheckBox?.isSelected ?? false) &&
        (this._idleAutokickCheckBox?.isSelected ?? false) &&
        !this.isIdleAutokickOffsetValid(f, l)
      ) {
        this.switchToTab(RoomSettingsCtrl.TAB_CLUB_AND_CHAT);
        this.displayIdleAutokickTimeoutError();
        return;
      }
      saveableRoomSettingsData.leaveOnDoorTileEnabled = !(this._doNotLeaveOnDoorTileCheckBox?.isSelected ?? false);
      saveableRoomSettingsData.idleSleepEnabled = this._idleSleepCheckBox?.isSelected ?? false;
      saveableRoomSettingsData.idleSleepTimeoutSeconds = saveableRoomSettingsData.idleSleepEnabled ? f : 0;
      saveableRoomSettingsData.idleAutokickEnabled = this._idleAutokickCheckBox?.isSelected ?? false;
      saveableRoomSettingsData.idleAutokickTimeoutSeconds = saveableRoomSettingsData.idleAutokickEnabled ? l : 0;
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
    let e = this.VIPFeaturesAllowed();
    if (e) {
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
      e,
    );
    this.refreshTimeoutFieldState(
      this._idleAutokickCheckBox,
      this._idleAutokickText,
      this._idleAutokickTimeoutInput,
      this._idleAutokickTimeoutLabel,
      e,
    );
  }
  refreshTimeoutFieldState(unknownICoreWindowComponents2, t, textFieldManager, a, s) {
    if (s) {
      this.enableWindow(unknownICoreWindowComponents2);
      this.enableWindow(t);
    } else {
      this.disableWindow(unknownICoreWindowComponents2);
      this.disableWindow(t);
    }
    if (s && (unknownICoreWindowComponents2?.isSelected ?? false)) {
      this.enableWindow(textFieldManager?.input ?? null);
      this.enableWindow(a);
    } else {
      textFieldManager?.clearErrors();
      this.disableWindow(textFieldManager?.input ?? null);
      this.disableWindow(a);
    }
  }
  isRoomBehaviorSettingsReadyForSave() {
    if (!this.VIPFeaturesAllowed()) return true;
    let e = this._idleSleepCheckBox?.isSelected ? this.parsePositiveTimeout(this._idleSleepTimeoutInput) : 0;
    if ((this._idleSleepCheckBox?.isSelected ?? false) && !this.isIdleSleepTimeoutValid(e)) return false;
    let t = this._idleAutokickCheckBox?.isSelected ? this.parsePositiveTimeout(this._idleAutokickTimeoutInput) : 0;
    return !(
      ((this._idleAutokickCheckBox?.isSelected ?? false) && !this.isIdleAutokickTimeoutValid(t)) ||
      ((this._idleSleepCheckBox?.isSelected ?? false) &&
        (this._idleAutokickCheckBox?.isSelected ?? false) &&
        !this.isIdleAutokickOffsetValid(e, t))
    );
  }
  parsePositiveTimeout(textFieldManager) {
    let t = NavigatorUtil.trim(textFieldManager?.getText() ?? "") ?? "";
    let r = /^\d+$/;
    if (t.length < 1 || !r.test(t)) return -1;
    let a = Number(t);
    return a > 0 ? a : -1;
  }
  isIdleSleepTimeoutValid(e) {
    return e >= RoomSettingsCtrl.MIN_IDLE_SLEEP_TIMEOUT_SECONDS && e <= RoomSettingsCtrl.MAX_IDLE_SLEEP_TIMEOUT_SECONDS;
  }
  isIdleAutokickTimeoutValid(e) {
    return (
      e >= RoomSettingsCtrl.MIN_IDLE_AUTOKICK_TIMEOUT_SECONDS && e <= RoomSettingsCtrl.MAX_IDLE_AUTOKICK_TIMEOUT_SECONDS
    );
  }
  isIdleAutokickOffsetValid(e, t) {
    return t >= e + RoomSettingsCtrl.MIN_AUTOKICK_SLEEP_GAP_SECONDS;
  }
  displayIdleAutokickTimeoutError() {
    let e = "${navigator.roomsettings.idle_autokick_timeout.invalid}";
    let t = this._idleSleepCheckBox?.isSelected ? this.parsePositiveTimeout(this._idleSleepTimeoutInput) : 0;
    let r = this._idleAutokickCheckBox?.isSelected ? this.parsePositiveTimeout(this._idleAutokickTimeoutInput) : 0;
    if (
      (this._idleSleepCheckBox?.isSelected ?? false) &&
      (this._idleAutokickCheckBox?.isSelected ?? false) &&
      this.isIdleSleepTimeoutValid(t) &&
      this.isIdleAutokickTimeoutValid(r) &&
      !this.isIdleAutokickOffsetValid(t, r)
    ) {
      e = "${navigator.roomsettings.idle_autokick_timeout.offset.invalid}";
    }
    this._idleAutokickTimeoutInput?.displayError(e);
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
  addTag(textFieldManager, t) {
    let text = textFieldManager?.getText() ?? "";
    if (text === "") return;
    let a = text;
    if (RoomSettingsCtrl.useHashTags && a.charAt(0) === "#") {
      a = a.substring(1);
    }
    t.push(a);
  }
  setModeratorSettings(saveableRoomSettingsData) {
    let childByName = this._window?.findChildByName("moderation_mute_dropdown");
    saveableRoomSettingsData.whoCanMute =
      this.roomModerationMuteSettings[childByName?.selection ?? 0] ?? RoomModerationSettings.MODERATION_LEVEL_NONE;
    let childByName2 = this._window?.findChildByName("moderation_ban_dropdown");
    saveableRoomSettingsData.whoCanBan =
      this.roomModerationBanSettings[childByName2?.selection ?? 0] ?? RoomModerationSettings.MODERATION_LEVEL_NONE;
    let childByName3 = this._window?.findChildByName("moderation_kick_dropdown");
    saveableRoomSettingsData.whoCanKick =
      this.roomModerationKickSettings[childByName3?.selection ?? 0] ?? RoomModerationSettings.MODERATION_LEVEL_NONE;
  }
  onDeleteButtonClick = __name((e, t) => {
    if (!(e.type !== WindowMouseEvent.CLICK || this._navigator == null)) {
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
  onBuildersClubFaqButtonClick = __name((e, t) => {
    if (e.type === WindowMouseEvent.CLICK) {
      this._navigator?.windowManager.context?.createLinkEvent("habbopages/builders-club/faq");
    }
  }, "onBuildersClubFaqButtonClick");
  onAlertClose = __name((e, t) => {
    e.dispose();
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
  onDoorModePasswordSelect = __name((e) => {
    this.changePasswordField(true);
  }, "onDoorModePasswordSelect");
  onDoorModePasswordUnselect = __name((e) => {
    this.changePasswordField(false);
  }, "onDoorModePasswordUnselect");
  changePasswordField(e) {
    let passwordContainer = this.getPasswordContainer();
    if (passwordContainer != null) {
      passwordContainer.visible = e;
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
    let e;
    if (this._originalData.controllersById == null) {
      this._originalData.controllersById = new Map();
      this._navigator.send(new GetFlatControllersMessageComposer(this._originalData.roomId));
      e = [];
    } else {
      e = this._originalData.controllerList;
    }
    let t = (this._window.findChildByName("filter_users_input")?.text ?? "").toLowerCase();
    let friendsWithNoRights = this.getFriendsWithNoRights();
    this._usersWithRightsListCtrl.refresh(
      this._window.findChildByName("users_with_rights_item_list"),
      e,
      t,
      this._originalData.highlightedUserId,
    );
    this._friendsListCtrl.refresh(
      this._window.findChildByName("friends_item_list"),
      friendsWithNoRights,
      t,
      this._originalData.highlightedUserId,
    );
    this._navigator.registerParameter(
      "navigator.flatctrls.userswithrights",
      "displayed",
      `${this._usersWithRightsListCtrl.userCount}`,
    );
    this._navigator.registerParameter("navigator.flatctrls.friends", "displayed", `${this._friendsListCtrl.userCount}`);
    this._navigator.registerParameter("navigator.flatctrls.userswithrights", "total", `${e.length}`);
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
    let e;
    if (this._originalData.bannedUsersById == null) {
      this._navigator.send(new GetBannedUsersFromRoomMessageComposer(this._originalData.roomId));
      e = [];
    } else {
      e = this._originalData.bannedUsersList;
    }
    this._bannedUsersListCtrl.refresh(this._window.findChildByName("moderation_banned_users"), e, "", 0);
  }
  getFriendsWithNoRights() {
    let controllersById = this._originalData?.controllersById ?? null;
    let t = [];
    if (controllersById == null) return t;
    for (let r of this._navigator?.data.friendList.list ?? [])
      if (controllersById.get(r.userId) == null) {
        t.push(r);
      }
    return t;
  }
  onRemoveAllFlatCtrlsClick = __name((e) => {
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
  onTab = __name((e, t) => {
    if (e.type === WindowMouseEvent.CLICK) {
      this._currentTab = t.id;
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
  onUserFilterChange = __name((e) => {
    this.refreshFlatControllers();
  }, "onUserFilterChange");
  onUnbanClick = __name((e) => {
    if (this._window == null || this._navigator == null || this._bannedUsersListCtrl.selectedRow < 0) return;
    let s =
      this._window
        .findChildByName("moderation_banned_users")
        ?.getListItemAt(this._bannedUsersListCtrl.selectedRow)
        ?.findChildByName("user_info_region")?.id ?? 0;
    if (s > 0) {
      this._navigator.send(new UnbanUserFromRoomMessageComposer(s, this._flatId));
    }
  }, "onUnbanClick");
  getHelpPageWithTab(e) {
    return e === RoomSettingsCtrl.TAB_CLUB_AND_CHAT ? "chat/options" : "";
  }
  onWalkThroughMouseOver = __name((e) => {
    this._navigator?.tracking.trackEventLogOncePerSession(
      "InterfaceExplorer",
      "hover",
      "room.settings.walkthrough.seen",
    );
  }, "onWalkThroughMouseOver");
  onFloodFilterMouseOver = __name((e) => {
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
    let childByName = this._window.findChildByName("remove_link_region");
    let childByName2 = this._window.findChildByName("remove_link");
    let childByName3 = this._window.findChildByName("remove_icon");
    if (this._navigator.sessionData.isAccountSafetyLocked()) {
      childByName?.disable();
      if (childByName2 != null) {
        childByName2.blend = 0.5;
      }
      if (childByName3 != null) {
        childByName3.blend = 0.5;
      }
    } else {
      childByName?.enable();
      if (childByName2 != null) {
        childByName2.blend = 1;
      }
      if (childByName3 != null) {
        childByName3.blend = 1;
      }
    }
  }
  refreshNavigatorTabs() {
    if (
      this._window != null &&
      ((this._tabContext = this._window.findChildByName("tab_context")), this._tabContext != null)
    ) {
      for (let i = 0; i < this._tabContext.numTabItems; i++) {
        let t = this._tabContext.getTabItemAt(i);
        if (t == null) continue;
        let r =
          this._removeTabsForNavigatorView &&
          (t.id === RoomSettingsCtrl.TAB_ACCESS_RIGHTS || t.id === RoomSettingsCtrl.TAB_ROOM_RIGHTS);
        t.visible = !r;
      }
      this._tabContext.selector?.setSelected(this._window.findChildByName(`tab_${this._currentTab}`));
    }
  }
  resizeTabs() {
    if (this._window == null || this._tabContext == null) return;
    let e = 0;
    for (let i = 0; i < this._tabContext.numTabItems; i++)
      if (this._tabContext.getTabItemAt(i)?.visible) {
        e++;
      }
    if (e < 1) return;
    let t = Math.floor(this._window.width / e);
    t -= 1;
    for (let i = 0; i < this._tabContext.numTabItems; i++) {
      let a = this._tabContext.getTabItemAt(i);
      if (a == null) continue;
      let s =
        this._removeTabsForNavigatorView &&
        (a.id === RoomSettingsCtrl.TAB_ACCESS_RIGHTS || a.id === RoomSettingsCtrl.TAB_ROOM_RIGHTS);
      a.width = s ? 0 : t;
    }
  }
  setCheckBoxSelected(e, t) {
    if (e != null) {
      if (t) {
        e.select();
      } else {
        e.unselect();
      }
    }
  }
};

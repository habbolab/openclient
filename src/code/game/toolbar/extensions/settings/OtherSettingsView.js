var OtherSettingsView = class {
  static {
    __name(this, "OtherSettingsView");
  }
  _window = null;
  _toolbar;
  _r45bfdf35620222 = null;
  _onlineIndicatorDropMenu = null;
  constructor(toolbar) {
    this._toolbar = toolbar;
    this.createWindow();
  }
  get window() {
    if (this._window == null) throw new Error("Other settings window is not available.");
    return this._window;
  }
  dispose() {
    if (this._window != null) {
      if (this._onlineIndicatorDropMenu != null) {
        this._onlineIndicatorDropMenu.removeEventListener(
          WindowEvent.WINDOW_EVENT_SELECTED,
          this.onOnlineIndicatorPreferenceChanged,
        );
        this._onlineIndicatorDropMenu = null;
      }
      this._r47f914644414cc();
      this._window.removeEventListener(WindowEvent.WINDOW_EVENT_DESTROYED, this._r47f914644414cc);
      this._r45bfdf35620222?.removeEventListener(WindowEvent.WINDOW_EVENT_SELECTED, this._rfdf8ff00187444);
      this._r45bfdf35620222 = null;
      this._window.dispose();
      this._window = null;
    }
  }
  createWindow() {
    if (this._toolbar == null) return;
    let menuOtherSettingsXml = this._toolbar.assets.getAssetByName("me_menu_other_settings_xml");
    this._window = this._toolbar.windowManager.buildFromXML(menuOtherSettingsXml?.content);
    if (this._window == null) throw new Error("Failed to construct other settings window from XML.");
    this._window.procedure = this.onButtonClicked;
    this._window.findChildByName("ignore_room_invites_checkbox").isSelected =
      this._toolbar.messenger?.getRoomInvitesIgnored() ?? false;
    let collapseAvatarActionsCheckbox = this._window.findChildByName("collapse_avatar_actions_checkbox");
    if (collapseAvatarActionsCheckbox != null) {
      collapseAvatarActionsCheckbox.isSelected = avatarContextMenuSettings.collapsed;
    }
    let collapseAvatarActionsLabel = this._window.findChildByName("collapse_avatar_actions_label");
    if (collapseAvatarActionsLabel != null) {
      collapseAvatarActionsLabel.caption = this.localize(
        "memenu.settings.other.avatar.clickthrough",
        "Click through avatars",
      );
    }
    this._onlineIndicatorDropMenu = this._window.findChildByName("online_indicator_preference");
    if (this._onlineIndicatorDropMenu != null) {
      this._onlineIndicatorDropMenu.populate([
        this._toolbar.localization?.getLocalization("memenu.settings.other.friend.online.notification.0", "Everyone") ??
          "Everyone",
        this._toolbar.localization?.getLocalization(
          "memenu.settings.other.friend.online.notification.1",
          "Users in my relationship status",
        ) ?? "Users in my relationship status",
        this._toolbar.localization?.getLocalization("memenu.settings.other.friend.online.notification.2", "Nobody") ??
          "Nobody",
      ]);
      this._onlineIndicatorDropMenu.selection =
        this._toolbar.messenger?.getOnlineIndicatorSetting() ?? OnlineIndicatorPreferenceEnum.EVERYONE;
      this._onlineIndicatorDropMenu.addEventListener(
        WindowEvent.WINDOW_EVENT_SELECTED,
        this.onOnlineIndicatorPreferenceChanged,
      );
    }
    this._r45bfdf35620222 = this._window.findChildByName("keyboard_layout");
    this._r45bfdf35620222.populate(
      ["qwerty", "azerty", "qwertz"].map((layout) =>
        this.localize("memenu.settings.other.keyboard_layout." + layout, layout.toUpperCase()),
      ),
    );
    this._r45bfdf35620222.selection = this._toolbar.sessionDataManager?.keyboardLayout ?? 0;
    this._r45bfdf35620222.addEventListener(WindowEvent.WINDOW_EVENT_SELECTED, this._rfdf8ff00187444);
    this._window.addEventListener(WindowEvent.WINDOW_EVENT_DESTROYED, this._r47f914644414cc);
    this._toolbar.roomEngine?.events.addEventListener?.(RoomEngineEvent._r9d043af42ab042, this._r954a8bc142b5f1);
    this._r954a8bc142b5f1();
    let disableRoomCameraFollow = this._window.findChildByName("disable_room_camera_follow");
    let boolean = this._toolbar.getBoolean("room.camera.follow_user");
    if (disableRoomCameraFollow != null) {
      disableRoomCameraFollow.visible = boolean;
    }
    if (boolean) {
      this._window.findChildByName("disable_room_camera_follow_checkbox").isSelected =
        this._toolbar.sessionDataManager?.isRoomCameraFollowDisabled ?? false;
    }
    let smsVerificationEnabled = this._toolbar.getBoolean("sms.identity.verification.enabled");
    let phoneVerified =
      this._toolbar.getInteger("phone.verification.status", PhoneNumberVerificationStatusEnum.NON_EXISTING) ===
      PhoneNumberVerificationStatusEnum.VERIFIED;
    let phoneCollectionNeverAgain =
      this._toolbar.getInteger("phone.collection.status", PhoneNumberCollectStateEnum.NON_EXISTING) ===
      PhoneNumberCollectStateEnum.NEVER_AGAIN;
    let smsVerificationButtonEnabled = this._toolbar.getBoolean("sms.identity.verification.button.enabled");
    let phoneCollectionNonExisting =
      this._toolbar.getInteger("phone.collection.status", PhoneNumberCollectStateEnum.NON_EXISTING) ===
      PhoneNumberCollectStateEnum.NON_EXISTING;
    let showResetButton =
      smsVerificationEnabled &&
      !phoneVerified &&
      (phoneCollectionNeverAgain || (smsVerificationButtonEnabled && phoneCollectionNonExisting));
    let resetButton = this._window.findChildByName("btn_reset_phone_number_collection");
    if (resetButton != null) {
      resetButton.visible = showResetButton;
    }
    this.updateSettingsLayout();
  }
  _rfdf8ff00187444 = __name(() => {
    let selection = this._r45bfdf35620222?.selection ?? -1;
    if (!(selection < 0 || this._toolbar?.sessionDataManager == null)) {
      this._toolbar.sessionDataManager.keyboardLayout = selection;
      this._toolbar.connection?.send(new SetKeyboardLayoutMessageComposer(selection));
    }
  }, "_rfdf8ff00187444");
  _r47f914644414cc = __name(() => {
    this._toolbar?.roomEngine?.events.removeEventListener?.(RoomEngineEvent._r9d043af42ab042, this._r954a8bc142b5f1);
  }, "_r47f914644414cc");
  _r954a8bc142b5f1 = __name(() => {
    let disableRoomCameraFollow = this._window?.findChildByName("disable_room_camera_follow");
    let roomCameraFollowCheckbox = this._window?.findChildByName("disable_room_camera_follow_checkbox");
    if (roomCameraFollowCheckbox != null) {
      roomCameraFollowCheckbox.isSelected = this._toolbar?.sessionDataManager?.isRoomCameraFollowDisabled ?? false;
    }
    if (disableRoomCameraFollow != null) {
      WindowUtils.disableSection(disableRoomCameraFollow, this._toolbar?.roomEngine?._rcd3705bdcee63e ?? false);
    }
  }, "_r954a8bc142b5f1");
  updateSettingsLayout() {
    if (this._window == null) return;
    let otherSettingsOptions = this._window.findChildByName("other_settings_options");
    let backButton = this._window.findChildByName("back_btn");
    if (otherSettingsOptions == null || backButton == null) return;
    let buttonY = otherSettingsOptions.bottom + 12;
    this._window.height = buttonY + backButton.height + 12;
    backButton.y = buttonY;
  }
  localize(key, defaultValue) {
    return this._toolbar?.localization?.getLocalization(key, defaultValue) ?? defaultValue;
  }
  onOnlineIndicatorPreferenceChanged = __name((event) => {
    let selection = this._onlineIndicatorDropMenu?.selection ?? -1;
    if (!(selection < OnlineIndicatorPreferenceEnum.EVERYONE)) {
      this._toolbar?.messenger?.setOnlineIndicatorPreference(selection);
      this._toolbar?.connection?.send(new SetOnlineIndicatorPreferenceMessageComposer(selection));
    }
  }, "onOnlineIndicatorPreferenceChanged");
  onButtonClicked = __name((event, target) => {
    if (!(event.type !== WindowMouseEvent.CLICK || this._toolbar == null || this._window == null))
      switch (target.name) {
        case "back_btn":
          this.dispose();
          break;
        case "ignore_room_invites_checkbox":
          if (this._toolbar.messenger != null) {
            let isSelected = this._window.findChildByName("ignore_room_invites_checkbox")?.isSelected ?? false;
            this._toolbar.messenger.getUnseenMiniMailMessageCount(isSelected);
            this._toolbar.connection?.send(
              new SetIgnoreRoomInvitesMessageComposer(this._toolbar.messenger.getRoomInvitesIgnored()),
            );
          }
          break;
        case "collapse_avatar_actions_checkbox":
          avatarContextMenuSettings.collapsed = this._window.findChildByName(target.name)?.isSelected ?? false;
          break;
        case "disable_room_camera_follow_checkbox": {
          if (this._toolbar.roomEngine?._rcd3705bdcee63e) {
            this._r954a8bc142b5f1();
            return;
          }
          let isSelected = this._window.findChildByName("disable_room_camera_follow_checkbox")?.isSelected ?? false;
          this._toolbar.connection?.send(new SetRoomCameraPreferencesMessageComposer(isSelected));
          this._toolbar.sessionDataManager?.setRoomCameraFollowDisabled(isSelected);
          break;
        }
        case "btn_reset_phone_number_collection":
          this._window.findChildByName("btn_reset_phone_number_collection").visible = false;
          this.updateSettingsLayout();
          this._toolbar.connection?.send(new ResetPhoneNumberStateMessageComposer());
          break;
      }
  }, "onButtonClicked");
};

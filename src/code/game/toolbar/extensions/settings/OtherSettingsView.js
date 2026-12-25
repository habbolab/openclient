var OtherSettingsView = class OtherSettingsView {
  static {
    __name(this, "OtherSettingsView");
  }
  static WIRED_SAFETY_IGNORE_PROPERTY = "wired.ui.safety.ignore.enabled";
  _wiredUiSafetyWarningView = null;
  _window = null;
  _toolbar;
  _keyboardLayout = null;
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
      this.onWindowDestroyed();
      this._window.removeEventListener(WindowEvent.WINDOW_EVENT_DESTROYED, this.onWindowDestroyed);
      this._keyboardLayout?.removeEventListener(WindowEvent.WINDOW_EVENT_SELECTED, this.onKeyboardLayoutSelected);
      this._keyboardLayout = null;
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
    let collapseAvatarActionsCheckbox = OtherSettingsView.WIRED_SAFETY_IGNORE_PROPERTY;
    this.ignoreWiredUiWarning.visible =
      this._toolbar.roomEvents != null &&
      (this._toolbar.propertyExists(collapseAvatarActionsCheckbox)
        ? this._toolbar.getBoolean(collapseAvatarActionsCheckbox)
        : true);
    this.ignoreWiredUiWarningCheckbox.isSelected =
      ((this._toolbar.sessionDataManager?.uiFlags ?? 0) & UiFlagsEnum.WIRED_UI_WARNING_IGNORED) !== 0;
    let collapseAvatarActionsLabel = this._window.findChildByName("collapse_avatar_actions_checkbox");
    if (collapseAvatarActionsLabel != null) {
      collapseAvatarActionsLabel.isSelected = avatarContextMenuSettings.collapsed;
    }
    let disableRoomCameraFollow = this._window.findChildByName("collapse_avatar_actions_label");
    if (disableRoomCameraFollow != null) {
      disableRoomCameraFollow.caption = this.localize(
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
    this._keyboardLayout = this._window.findChildByName("keyboard_layout");
    this._keyboardLayout.populate(
      ["qwerty", "azerty", "qwertz"].map((layout) =>
        this.localize("memenu.settings.other.keyboard_layout." + layout, layout.toUpperCase()),
      ),
    );
    this._keyboardLayout.selection = this._toolbar.sessionDataManager?.keyboardLayout ?? 0;
    this._keyboardLayout.addEventListener(WindowEvent.WINDOW_EVENT_SELECTED, this.onKeyboardLayoutSelected);
    this._window.addEventListener(WindowEvent.WINDOW_EVENT_DESTROYED, this.onWindowDestroyed);
    this._toolbar.roomEngine?.events.addEventListener?.(
      RoomEngineEvent.CINEMATIC_CAMERA_CONTROL,
      this.updateRoomCameraFollowSetting,
    );
    this.updateRoomCameraFollowSetting();
    let boolean = this._window.findChildByName("disable_room_camera_follow");
    let smsVerificationEnabled = this._toolbar.getBoolean("room.camera.follow_user");
    if (boolean != null) {
      boolean.visible = smsVerificationEnabled;
    }
    if (smsVerificationEnabled) {
      this._window.findChildByName("disable_room_camera_follow_checkbox").isSelected =
        this._toolbar.sessionDataManager?.isRoomCameraFollowDisabled ?? false;
    }
    let phoneVerified = this._toolbar.getBoolean("sms.identity.verification.enabled");
    let phoneCollectionNeverAgain =
      this._toolbar.getInteger("phone.verification.status", PhoneNumberVerificationStatusEnum.NON_EXISTING) ===
      PhoneNumberVerificationStatusEnum.VERIFIED;
    let smsVerificationButtonEnabled =
      this._toolbar.getInteger("phone.collection.status", PhoneNumberCollectStateEnum.NON_EXISTING) ===
      PhoneNumberCollectStateEnum.NEVER_AGAIN;
    let phoneCollectionNonExisting = this._toolbar.getBoolean("sms.identity.verification.button.enabled");
    let showResetButton =
      this._toolbar.getInteger("phone.collection.status", PhoneNumberCollectStateEnum.NON_EXISTING) ===
      PhoneNumberCollectStateEnum.NON_EXISTING;
    let resetButton =
      phoneVerified &&
      !phoneCollectionNeverAgain &&
      (smsVerificationButtonEnabled || (phoneCollectionNonExisting && showResetButton));
    let resetPhoneNumberCollection = this._window.findChildByName("btn_reset_phone_number_collection");
    if (resetPhoneNumberCollection != null) {
      resetPhoneNumberCollection.visible = resetButton;
    }
    this.updateSettingsLayout();
  }
  onKeyboardLayoutSelected = __name(() => {
    let selection = this._keyboardLayout?.selection ?? -1;
    if (!(selection < 0 || this._toolbar?.sessionDataManager == null)) {
      this._toolbar.sessionDataManager.keyboardLayout = selection;
      this._toolbar.connection?.send(new SetKeyboardLayoutMessageComposer(selection));
    }
  }, "onKeyboardLayoutSelected");
  onWiredWarningConfirmed = __name(() => {
    this._toolbar.sessionDataManager.setWiredUIWarningIgnored(true);
    this.ignoreWiredUiWarningCheckbox.isSelected = true;
    this._wiredUiSafetyWarningView = null;
  }, "onWiredWarningConfirmed");
  onWindowDestroyed = __name(() => {
    this._wiredUiSafetyWarningView?.dispose();
    this._wiredUiSafetyWarningView = null;
    this._toolbar?.roomEngine?.events.removeEventListener?.(
      RoomEngineEvent.CINEMATIC_CAMERA_CONTROL,
      this.updateRoomCameraFollowSetting,
    );
  }, "onWindowDestroyed");
  updateRoomCameraFollowSetting = __name(() => {
    let event = this._window?.findChildByName("disable_room_camera_follow");
    let selection = this._window?.findChildByName("disable_room_camera_follow_checkbox");
    if (selection != null) {
      selection.isSelected = this._toolbar?.sessionDataManager?.isRoomCameraFollowDisabled ?? false;
    }
    if (event != null) {
      WindowUtils.disableSection(event, this._toolbar?.roomEngine?.isCinematicCameraActive ?? false);
    }
  }, "updateRoomCameraFollowSetting");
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
    let target = this._onlineIndicatorDropMenu?.selection ?? -1;
    if (!(target < OnlineIndicatorPreferenceEnum.EVERYONE)) {
      this._toolbar?.messenger?.setOnlineIndicatorPreference(target);
      this._toolbar?.connection?.send(new SetOnlineIndicatorPreferenceMessageComposer(target));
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
        case "ignore_wired_ui_warning_checkbox":
          if (this.ignoreWiredUiWarningCheckbox.isSelected) {
            this.ignoreWiredUiWarningCheckbox.isSelected = false;
            this._wiredUiSafetyWarningView = this._toolbar.roomEvents.createSafetyWarningView(
              this.onWiredWarningConfirmed,
            );
          } else {
            this._toolbar.sessionDataManager.setWiredUIWarningIgnored(false);
          }
          break;
        case "collapse_avatar_actions_checkbox":
          avatarContextMenuSettings.collapsed = this._window.findChildByName(target.name)?.isSelected ?? false;
          break;
        case "disable_room_camera_follow_checkbox": {
          if (this._toolbar.roomEngine?.isCinematicCameraActive) {
            this.updateRoomCameraFollowSetting();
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
  get ignoreWiredUiWarning() {
    return this.window.findChildByName("ignore_wired_ui_warning");
  }
  get ignoreWiredUiWarningCheckbox() {
    return this.window.findChildByName("ignore_wired_ui_warning_checkbox");
  }
};

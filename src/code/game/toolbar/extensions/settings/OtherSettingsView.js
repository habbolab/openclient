var OtherSettingsView = class {
  static {
    __name(this, "OtherSettingsView");
  }
  _window = null;
  _toolbar;
  _onlineIndicatorDropMenu = null;
  constructor(e) {
    this._toolbar = e;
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
      this._window.dispose();
      this._window = null;
    }
  }
  createWindow() {
    if (this._toolbar == null) return;
    let e = this._toolbar.assets.getAssetByName("me_menu_other_settings_xml");
    this._window = this._toolbar.windowManager.buildFromXML(e?.content);
    if (this._window == null) throw new Error("Failed to construct other settings window from XML.");
    this._window.procedure = this.onButtonClicked;
    this._window.findChildByName("ignore_room_invites_checkbox").isSelected =
      this._toolbar.messenger?.getRoomInvitesIgnored() ?? false;
    this._window.findChildByName("disable_wired_whisper_checkbox").isSelected =
      this._toolbar.roomEvents?.wiredWhisperDisabled ?? false;
    let t = this._window.findChildByName("collapse_avatar_actions_checkbox");
    if (t != null) {
      t.isSelected = avatarContextMenuSettings.collapsed;
    }
    let r = this._window.findChildByName("collapse_avatar_actions_label");
    if (r != null) {
      r.caption = this.localize("memenu.settings.other.avatar.clickthrough", "Click through avatars");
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
    let a = this._window.findChildByName("disable_room_camera_follow");
    let s = this._toolbar.getBoolean("room.camera.follow_user");
    if (a != null) {
      a.visible = s;
    }
    if (s) {
      this._window.findChildByName("disable_room_camera_follow_checkbox").isSelected =
        this._toolbar.sessionDataManager?.isRoomCameraFollowDisabled ?? false;
    }
    let o = this._toolbar.getBoolean("sms.identity.verification.enabled");
    let d =
      this._toolbar.getInteger("phone.verification.status", PhoneNumberVerificationStatusEnum.NON_EXISTING) ===
      PhoneNumberVerificationStatusEnum.VERIFIED;
    let c =
      this._toolbar.getInteger("phone.collection.status", PhoneNumberCollectStateEnum.NON_EXISTING) ===
      PhoneNumberCollectStateEnum.NEVER_AGAIN;
    let f = this._toolbar.getBoolean("sms.identity.verification.button.enabled");
    let l =
      this._toolbar.getInteger("phone.collection.status", PhoneNumberCollectStateEnum.NON_EXISTING) ===
      PhoneNumberCollectStateEnum.NON_EXISTING;
    let b = o && !d && (c || (f && l));
    let _ = this._window.findChildByName("btn_reset_phone_number_collection");
    if (_ != null) {
      _.visible = b;
    }
    this.updateSettingsLayout();
  }
  updateSettingsLayout() {
    if (this._window == null) return;
    let e = this._window.findChildByName("other_settings_options");
    let t = this._window.findChildByName("back_btn");
    if (e == null || t == null) return;
    let r = e.bottom + 12;
    this._window.height = r + t.height + 12;
    t.y = r;
  }
  localize(e, t) {
    return this._toolbar?.localization?.getLocalization(e, t) ?? t;
  }
  onOnlineIndicatorPreferenceChanged = __name((e) => {
    let t = this._onlineIndicatorDropMenu?.selection ?? -1;
    if (!(t < OnlineIndicatorPreferenceEnum.EVERYONE)) {
      this._toolbar?.messenger?.setOnlineIndicatorPreference(t);
      this._toolbar?.connection?.send(new SetOnlineIndicatorPreferenceMessageComposer(t));
    }
  }, "onOnlineIndicatorPreferenceChanged");
  onButtonClicked = __name((e, t) => {
    if (!(e.type !== WindowMouseEvent.CLICK || this._toolbar == null || this._window == null))
      switch (t.name) {
        case "back_btn":
          this.dispose();
          break;
        case "ignore_room_invites_checkbox":
          if (this._toolbar.messenger != null) {
            let r = this._window.findChildByName("ignore_room_invites_checkbox")?.isSelected ?? false;
            this._toolbar.messenger.getUnseenMiniMailMessageCount(r);
            this._toolbar.connection?.send(
              new SetIgnoreRoomInvitesMessageComposer(this._toolbar.messenger.getRoomInvitesIgnored()),
            );
          }
          break;
        case "disable_wired_whisper_checkbox":
          if (this._toolbar.roomEvents != null) {
            this._toolbar.roomEvents.wiredWhisperDisabled =
              this._window.findChildByName("disable_wired_whisper_checkbox")?.isSelected ?? false;
          }
          break;
        case "collapse_avatar_actions_checkbox":
          avatarContextMenuSettings.collapsed = this._window.findChildByName(t.name)?.isSelected ?? false;
          break;
        case "disable_room_camera_follow_checkbox": {
          let r = this._window.findChildByName("disable_room_camera_follow_checkbox")?.isSelected ?? false;
          this._toolbar.connection?.send(new SetRoomCameraPreferencesMessageComposer(r));
          this._toolbar.sessionDataManager?.setRoomCameraFollowDisabled(r);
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

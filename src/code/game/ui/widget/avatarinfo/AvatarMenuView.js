var AvatarMenuView = class AvatarMenuView extends AvatarContextInfoButtonView {
  static {
    __name(this, "AvatarMenuView");
  }
  static MODE_ACTIONS = 1;
  static MODE_MODERATE = 2;
  static MODE_BAN = 4;
  static MODE_MUTE = 5;
  static MODE_RELATIONSHIP = 6;
  static MODE_AMBASSADOR = 7;
  static lastViewMode = AvatarMenuView.MODE_ACTIONS;
  _data = null;
  _mode = AvatarMenuView.MODE_ACTIONS;
  _modeSwitched = false;
  constructor(e) {
    super(e);
    this._fadeAfterDelay = false;
  }
  dispose() {
    if (this._window != null) {
      this._window.removeEventListener(WindowMouseEvent.OVER, this.onMouseHoverEvent);
      this._window.removeEventListener(WindowMouseEvent.OUT, this.onMouseHoverEvent);
    }
    this._data = null;
    super.dispose();
  }
  static setup(e, t, r, a, s, o = false) {
    e._data = o instanceof AvatarInfoData ? o : null;
    e._mode = AvatarMenuView.MODE_ACTIONS;
    AvatarContextInfoButtonView.setup(e, t, r, a, s, false, false, e._data?.isBlocked ?? false);
  }
  updateButtons() {
    let e = this.widget;
    if (this._window == null || this._data == null) return;
    let t = this._window.findChildByName("buttons");
    if (t == null) return;
    t.procedure = this.buttonEventProcBound;
    t.autoArrangeItems = false;
    for (let a = 0; a < t.numListItems; a++) {
      let s = t.getListItemAt(a);
      if (s != null) {
        s.visible = false;
      }
    }
    let r = this._data.isBlocked;
    if (this._mode === AvatarMenuView.MODE_ACTIONS) {
      this.showButton("open_profile", r);
      this.showButton("moderate", this.moderateMenuHasContent());
      this.showButton("friend", this._data.canBeAskedAsFriend && !r);
      this.showButton("ignore", !this._data.isIgnored && !r);
      this.showButton("unignore", this._data.isIgnored && !r);
      this.showButton("report", e?.configuration?.getBoolean("infostand.report.show") === true && !r);
      e?.localization?.registerParameter("infostand.button.respect", "count", this._data.respectLeft.toString());
      this.showButton("respect", this._data.respectLeft > 0 && !r);
      this.showButton("replenish_respect", this._data.respectLeft <= 0 && this._data.respectReplenishesLeft > 0 && !r);
      let a = e?.handler?.container?.sessionDataManager?.isAccountSafetyLocked?.() ?? false;
      this.showButton("trade", this.citizenshipTalentTrackEnabled || (!a && this._data.canTrade && !r));
      let s = t.getListItemByName("trade")?.getChildByName("button");
      if (s != null) {
        let o = "";
        switch (this._data.canTradeReason) {
          case RoomWidgetUserInfoUpdateEvent.TRADE_REASON_SHUTDOWN:
            o = "${infostand.button.trade.tooltip.shutdown}";
            break;
          case RoomWidgetUserInfoUpdateEvent.TRADE_REASON_NO_TRADINGROOM:
            o = "${infostand.button.trade.tooltip.tradingroom}";
            break;
        }
        s.toolTipCaption = o;
      }
      this.showButton("whisper", !r);
      if (
        e?.configuration?.getBoolean("handitem.give.enabled") === true &&
        !(e?.handler?.roomEngine?.activeRoomHasHanditemControlBlocked ?? false)
      ) {
        let o = e?.handler?.container?.roomSession?.ownUserRoomId ?? 0;
        let d = e?.handler?.roomSession?.roomId ?? 0;
        let f =
          e?.handler?.roomEngine
            ?.getRoomObject(d, o, RoomObjectCategoryEnum.OBJECT_CATEGORY_USER)
            ?.getModel()
            ?.getNumber(RoomObjectVariableEnum.AVATAR_CARRY_OBJECT) ?? 0;
        if (f > 0 && f < 999999) {
          this.showButton("pass_handitem");
        }
      }
      this.showButton(
        "relationship",
        e?.configuration?.getBoolean("relationship.status.enabled") === true && this._data.isFriend && !r,
      );
      this.showButton("ambassador", this.ambassadorMenuHasContent());
      this.showButton("wired_inspect", e?.handler?.container?.userDefinedRoomEvents?.showInspectButton() ?? false);
    }
    if (this._mode === AvatarMenuView.MODE_MODERATE) {
      this.showButton("invite_to_group", this._rcece0eed624b3b());
      this.showButton("kick", this._data.canBeKicked);
      this.showButton("ban_with_duration", this._data.canBeBanned);
      this.showButton("mute", this._data.canBeMuted);
      this.showButton("give_rights", this.isShowGiveRights());
      this.showButton("remove_rights", this.isShowRemoveRights());
      this.showButton("actions");
    }
    if (this._mode === AvatarMenuView.MODE_BAN) {
      this.showButton("ban_hour");
      this.showButton("ban_day");
      this.showButton("perm_ban");
      this.showButton("actions");
    }
    if (this._mode === AvatarMenuView.MODE_MUTE) {
      this.showButton("mute_2min");
      this.showButton("mute_5min");
      this.showButton("mute_10min");
      this.showButton("actions");
    }
    if (this._mode === AvatarMenuView.MODE_RELATIONSHIP) {
      this.showButtonGrid("relationship_grid");
      this.showButton("no_relationship");
      this.showButton("actions");
    }
    if (this._mode === AvatarMenuView.MODE_AMBASSADOR) {
      this.showButton("ambassador_kick");
      this.showButton("ambassador_alert");
      this.showButton("ambassador_mute_15min");
      this.showButton("ambassador_mute_60min");
      this.showButton("ambassador_mute_18hour");
      this.showButton("ambassador_mute_36hour");
      this.showButton("ambassador_mute_72hour");
      this.showButton("ambassador_unmute");
      this.showButton("actions");
    }
    t.autoArrangeItems = true;
    t.visible = true;
    AvatarMenuView.lastViewMode = this._mode;
    this._modeSwitched = false;
  }
  updateWindow() {
    let e = this.widget;
    if (e == null || e.assets == null || e.windowManager == null) return;
    if (this.isMinimized) {
      this.activeView = this.getMinimizedView();
      return;
    }
    if (this._window == null) {
      let s = e.assets.getAssetByName("avatar_menu_widget")?.content ?? null;
      this._window = s != null ? e.windowManager.buildFromXML(s, 0) : null;
      if (this._window == null) return;
      this._window.addEventListener(WindowMouseEvent.OVER, this.onMouseHoverEvent);
      this._window.addEventListener(WindowMouseEvent.OUT, this.onMouseHoverEvent);
      this._window.findChildByName("minimize")?.addEventListener(WindowMouseEvent.CLICK, this.onMinimize);
      this._window.findChildByName("minimize")?.addEventListener(WindowMouseEvent.OVER, this.onMinimizeHover);
      this._window.findChildByName("minimize")?.addEventListener(WindowMouseEvent.OUT, this.onMinimizeHover);
    }
    this._buttons = this._window.findChildByName("buttons");
    if (this._buttons != null) {
      this._buttons.procedure = this.buttonEventProcBound;
    }
    let t = this._window.findChildByName("profile_link");
    if (t != null) {
      t.procedure = this.buttonEventProcBound;
    }
    let r = this._window.findChildByName("name");
    if (r != null) {
      if (this._data?.isBlocked) {
        r.italic = true;
        r.caption = "${infostand.blocked_user}";
      } else {
        r.italic = false;
        r.caption = this._userName;
      }
    }
    this._window.visible = false;
    this.activeView = this._window;
    this.updateButtons();
    this.updateRelationshipStatus();
    let a = this._window.findChildByName("relationship_grid");
    if (a != null)
      for (let s = 0; s < a.numGridItems; s++) {
        let d = a.getGridItemAt(s)?.findChildByName("button");
        if (d != null) {
          d.procedure = this.buttonEventProcBound;
        }
      }
  }
  buttonEventProc(e, t) {
    if (this.disposed || this._window?.disposed !== false || this._data == null) return;
    let r = false;
    let a = null;
    if (e.type === WindowMouseEvent.CLICK) {
      let s = null;
      if (t.name === "button")
        switch (((r = true), t.parent?.name)) {
          case "whisper":
            s = RoomWidgetUserActionMessage.WHISPER_USER;
            break;
          case "friend":
            this._data.canBeAskedAsFriend = false;
            s = RoomWidgetUserActionMessage.SEND_FRIEND_REQUEST;
            break;
          case "invite_to_group":
            this._data.canBeAskedAsFriend = false;
            s = RoomWidgetUserActionMessage._r97897820fef649;
            break;
          case "respect":
            this._data.respectLeft -= 1;
            this.widget?.localization?.registerParameter(
              "infostand.button.respect",
              "count",
              this._data.respectLeft.toString(),
            );
            this.showButton("respect", this._data.respectLeft > 0);
            s = RoomWidgetUserActionMessage.RESPECT_USER;
            if (this._data.respectLeft > 0) {
              r = false;
            }
            break;
          case "replenish_respect":
            s = RoomWidgetUserActionMessage.REPLENISH_RESPECT;
            break;
          case "wired_inspect":
            s = RoomWidgetUserActionMessage.WIRED_INSPECT;
            break;
          case "open_profile":
            s = RoomWidgetUserActionMessage.OPEN_PROFILE;
            break;
          case "ignore":
            t.parent.visible = false;
            if (this._window.findChildByName("unignore")) {
              this._window.findChildByName("unignore").visible = true;
            }
            this._data.isIgnored = true;
            s = RoomWidgetUserActionMessage.IGNORE_USER;
            break;
          case "unignore":
            t.parent.visible = false;
            if (this._window.findChildByName("ignore")) {
              this._window.findChildByName("ignore").visible = true;
            }
            this._data.isIgnored = false;
            s = RoomWidgetUserActionMessage.UNIGNORE_USER;
            break;
          case "kick":
            s = RoomWidgetUserActionMessage.KICK_USER;
            break;
          case "ban_hour":
            s = RoomWidgetUserActionMessage.BAN_USER_HOUR;
            break;
          case "ban_day":
            s = RoomWidgetUserActionMessage.BAN_USER_DAY;
            break;
          case "perm_ban":
            s = RoomWidgetUserActionMessage.BAN_USER_PERM;
            break;
          case "mute_2min":
            s = RoomWidgetUserActionMessage.MUTE_USER_2MIN;
            break;
          case "mute_5min":
            s = RoomWidgetUserActionMessage.MUTE_USER_5MIN;
            break;
          case "mute_10min":
            s = RoomWidgetUserActionMessage.MUTE_USER_10MIN;
            break;
          case "ban_with_duration":
            this._mode = AvatarMenuView.MODE_BAN;
            this._modeSwitched = true;
            r = false;
            break;
          case "mute":
            this._mode = AvatarMenuView.MODE_MUTE;
            this._modeSwitched = true;
            r = false;
            break;
          case "give_rights":
            t.parent.visible = false;
            if (this._window.findChildByName("remove_rights")) {
              this._window.findChildByName("remove_rights").visible = true;
            }
            this._data.myRoomControllerLevel = RoomControllerLevelEnum.ROOM_CONTROLLER;
            s = RoomWidgetUserActionMessage.GIVE_RIGHTS;
            break;
          case "remove_rights":
            t.parent.visible = false;
            if (this._window.findChildByName("give_rights")) {
              this._window.findChildByName("give_rights").visible = true;
            }
            this._data.myRoomControllerLevel = RoomControllerLevelEnum.NOT_CONTROLLER;
            s = RoomWidgetUserActionMessage.TAKE_RIGHTS;
            break;
          case "trade":
            s = RoomWidgetUserActionMessage.START_TRADING;
            break;
          case "moderate":
            this._mode = AvatarMenuView.MODE_MODERATE;
            this._modeSwitched = true;
            r = false;
            break;
          case "report":
            s = RoomWidgetUserActionMessage.REPORT_CFH_OTHER;
            break;
          case "actions":
            this._mode = AvatarMenuView.MODE_ACTIONS;
            this._modeSwitched = true;
            r = false;
            break;
          case "relationship":
            this._mode = AvatarMenuView.MODE_RELATIONSHIP;
            this._modeSwitched = true;
            r = false;
            break;
          case "pass_handitem":
            s = RoomWidgetUserActionMessage.PASS_CARRY_ITEM;
            break;
          case "relationship_heart":
            this.setRelationship(RelationshipStatusEnum.HEART);
            break;
          case "relationship_smile":
            this.setRelationship(RelationshipStatusEnum.SMILE);
            break;
          case "relationship_bobba":
            this.setRelationship(RelationshipStatusEnum.BOBBA);
            break;
          case "no_relationship":
            this.setRelationship(RelationshipStatusEnum.NONE);
            break;
          case "ambassador":
            this._mode = AvatarMenuView.MODE_AMBASSADOR;
            this._modeSwitched = true;
            r = false;
            break;
          case "ambassador_alert":
            s = RoomWidgetUserActionMessage.AMBASSADOR_ALERT_USER;
            break;
          case "ambassador_kick":
            s = RoomWidgetUserActionMessage.AMBASSADOR_KICK_USER;
            break;
          case "ambassador_mute_2min":
            s = RoomWidgetUserActionMessage.AMBASSADOR_MUTE_USER_2MIN;
            break;
          case "ambassador_mute_10min":
            s = RoomWidgetUserActionMessage.AMBASSADOR_MUTE_USER_10MIN;
            break;
          case "ambassador_mute_15min":
            s = RoomWidgetUserActionMessage.AMBASSADOR_MUTE_USER_15MIN;
            break;
          case "ambassador_mute_60min":
            s = RoomWidgetUserActionMessage.AMBASSADOR_MUTE_USER_60MIN;
            break;
          case "ambassador_mute_18hour":
            s = RoomWidgetUserActionMessage.AMBASSADOR_MUTE_USER_18HOUR;
            break;
          case "ambassador_mute_36hour":
            s = RoomWidgetUserActionMessage.AMBASSADOR_MUTE_USER_36HOUR;
            break;
          case "ambassador_mute_72hour":
            s = RoomWidgetUserActionMessage.AMBASSADOR_MUTE_USER_72HOUR;
            break;
          case "ambassador_unmute":
            s = RoomWidgetUserActionMessage.AMBASSADOR_UNMUTE_USER;
            break;
        }
      if (t.name === "profile_link") {
        r = true;
        a = new RoomWidgetOpenProfileMessage(
          RoomWidgetOpenProfileMessage.OPEN_USER_PROFILE,
          this._userId,
          "avatarContextMenu",
        );
      }
      if (s != null) {
        a = new RoomWidgetUserActionMessage(s, this._userId);
        this.widget?.handler?.container?.habboTracking?.trackEventLog("InfoStand", "click", s);
      }
      if (a != null) {
        this._widget?.messageListener?.processWidgetMessage(a);
      }
      this.updateButtons();
    } else if (e.type === WindowMouseEvent.OVER) {
      if (t.name === "button")
        switch (t.parent?.name) {
          case "kick":
            this.widget?.handler?.container?.habboTracking?.trackEventLogOncePerSession(
              "InterfaceExplorer",
              "hover",
              "avatar.kick.hover",
            );
            break;
          case "perm_ban":
          case "ban_hour":
          case "ban_day":
          case "ban_with_duration":
            this.widget?.handler?.container?.habboTracking?.trackEventLogOncePerSession(
              "InterfaceExplorer",
              "hover",
              "avatar.ban.hover",
            );
            break;
          case "mute":
          case "mute_2min":
          case "mute_5min":
          case "mute_10min":
            this.widget?.handler?.container?.habboTracking?.trackEventLogOncePerSession(
              "InterfaceExplorer",
              "hover",
              "avatar.mute.hover",
            );
            break;
          case "unignore":
          case "ignore":
            this.widget?.handler?.container?.habboTracking?.trackEventLogOncePerSession(
              "InterfaceExplorer",
              "hover",
              "avatar.ignore.hover",
            );
            break;
        }
    } else super.buttonEventProc(e, t);
    if (r) {
      this._widget?.removeView(this, false);
    }
  }
  ambassadorMenuHasContent() {
    return this._data?.isAmbassador ?? false;
  }
  moderateMenuHasContent() {
    return (
      this._rcece0eed624b3b() ||
      (this._data?.canBeKicked ?? false) ||
      (this._data?.canBeBanned ?? false) ||
      (this._data?.canBeMuted ?? false) ||
      this.isShowGiveRights() ||
      this.isShowRemoveRights()
    );
  }
  _rcece0eed624b3b() {
    return this._data?.isBlocked === false && this.widget?.handler?._rbaf5374a35a1ec(this.userId) === true;
  }
  isShowGiveRights() {
    return (
      (this._data?.amIOwner ?? false) &&
      (this._data?.targetRoomControllerLevel ?? 0) < RoomControllerLevelEnum.ROOM_CONTROLLER
    );
  }
  isShowRemoveRights() {
    return (
      (this._data?.amIOwner ?? false) &&
      (this._data?.targetRoomControllerLevel ?? 0) === RoomControllerLevelEnum.ROOM_CONTROLLER
    );
  }
  get citizenshipTalentTrackEnabled() {
    return this.widget?.configuration?.getBoolean("talent.track.citizenship.enabled") ?? false;
  }
  setRelationship(e) {
    this._widget?.friendList?.setRelationshipStatus(this._userId, e);
  }
  get widget() {
    return this._widget;
  }
};

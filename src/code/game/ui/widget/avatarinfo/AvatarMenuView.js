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
  constructor(avatarInfoWidget) {
    super(avatarInfoWidget);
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
  static setup(avatarMenuView, userId, userName, roomIndex, userType, avatarInfoData = false) {
    avatarMenuView._data = avatarInfoData instanceof AvatarInfoData ? avatarInfoData : null;
    avatarMenuView._mode = AvatarMenuView.MODE_ACTIONS;
    AvatarContextInfoButtonView.setup(
      avatarMenuView,
      userId,
      userName,
      roomIndex,
      userType,
      false,
      false,
      avatarMenuView._data?.isBlocked ?? false,
    );
  }
  updateButtons() {
    let widget = this.widget;
    if (this._window == null || this._data == null) return;
    let childByName = this._window.findChildByName("buttons");
    if (childByName == null) return;
    childByName.procedure = this.buttonEventProcBound;
    childByName.autoArrangeItems = false;
    for (let i = 0; i < childByName.numListItems; i++) {
      let listItem = childByName.getListItemAt(i);
      if (listItem != null) {
        listItem.visible = false;
      }
    }
    let isBlocked = this._data.isBlocked;
    if (this._mode === AvatarMenuView.MODE_ACTIONS) {
      this.showButton("open_profile", isBlocked);
      this.showButton("moderate", this.moderateMenuHasContent());
      this.showButton("friend", this._data.canBeAskedAsFriend && !isBlocked);
      this.showButton("ignore", !this._data.isIgnored && !isBlocked);
      this.showButton("unignore", this._data.isIgnored && !isBlocked);
      this.showButton("report", widget?.configuration?.getBoolean("infostand.report.show") === true && !isBlocked);
      widget?.localization?.registerParameter("infostand.button.respect", "count", this._data.respectLeft.toString());
      this.showButton("respect", this._data.respectLeft > 0 && !isBlocked);
      this.showButton(
        "replenish_respect",
        this._data.respectLeft <= 0 && this._data.respectReplenishesLeft > 0 && !isBlocked,
      );
      let isAccountSafetyLocked = widget?.handler?.container?.sessionDataManager?.isAccountSafetyLocked?.() ?? false;
      this.showButton(
        "trade",
        this.citizenshipTalentTrackEnabled || (!isAccountSafetyLocked && this._data.canTrade && !isBlocked),
      );
      let childByName2 = childByName.getListItemByName("trade")?.getChildByName("button");
      if (childByName2 != null) {
        let tradeTooltip = "";
        switch (this._data.canTradeReason) {
          case RoomWidgetUserInfoUpdateEvent.TRADE_REASON_SHUTDOWN:
            tradeTooltip = "${infostand.button.trade.tooltip.shutdown}";
            break;
          case RoomWidgetUserInfoUpdateEvent.TRADE_REASON_NO_TRADINGROOM:
            tradeTooltip = "${infostand.button.trade.tooltip.tradingroom}";
            break;
        }
        childByName2.toolTipCaption = tradeTooltip;
      }
      this.showButton("whisper", !isBlocked);
      if (
        widget?.configuration?.getBoolean("handitem.give.enabled") === true &&
        !(widget?.handler?.roomEngine?.activeRoomHasHanditemControlBlocked ?? false)
      ) {
        let ownUserRoomId = widget?.handler?.container?.roomSession?.ownUserRoomId ?? 0;
        let roomId = widget?.handler?.roomSession?.roomId ?? 0;
        let number =
          widget?.handler?.roomEngine
            ?.getRoomObject(roomId, ownUserRoomId, RoomObjectCategoryEnum.OBJECT_CATEGORY_USER)
            ?.getModel()
            ?.getNumber(RoomObjectVariableEnum.AVATAR_CARRY_OBJECT) ?? 0;
        if (number > 0 && number < 999999) {
          this.showButton("pass_handitem");
        }
      }
      this.showButton(
        "relationship",
        widget?.configuration?.getBoolean("relationship.status.enabled") === true && this._data.isFriend && !isBlocked,
      );
      this.showButton("ambassador", this.ambassadorMenuHasContent());
      this.showButton("wired_inspect", widget?.handler?.container?.userDefinedRoomEvents?.showInspectButton() ?? false);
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
    childByName.autoArrangeItems = true;
    childByName.visible = true;
    AvatarMenuView.lastViewMode = this._mode;
    this._modeSwitched = false;
  }
  updateWindow() {
    let widget = this.widget;
    if (widget == null || widget.assets == null || widget.windowManager == null) return;
    if (this.isMinimized) {
      this.activeView = this.getMinimizedView();
      return;
    }
    if (this._window == null) {
      let content = widget.assets.getAssetByName("avatar_menu_widget")?.content ?? null;
      this._window = content != null ? widget.windowManager.buildFromXML(content, 0) : null;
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
    let childByName = this._window.findChildByName("profile_link");
    if (childByName != null) {
      childByName.procedure = this.buttonEventProcBound;
    }
    let childByName2 = this._window.findChildByName("name");
    if (childByName2 != null) {
      if (this._data?.isBlocked) {
        childByName2.italic = true;
        childByName2.caption = "${infostand.blocked_user}";
      } else {
        childByName2.italic = false;
        childByName2.caption = this._userName;
      }
    }
    this._window.visible = false;
    this.activeView = this._window;
    this.updateButtons();
    this.updateRelationshipStatus();
    let childByName3 = this._window.findChildByName("relationship_grid");
    if (childByName3 != null)
      for (let i = 0; i < childByName3.numGridItems; i++) {
        let childByName = childByName3.getGridItemAt(i)?.findChildByName("button");
        if (childByName != null) {
          childByName.procedure = this.buttonEventProcBound;
        }
      }
  }
  buttonEventProc(windowEvent, windowModel) {
    if (this.disposed || this._window?.disposed !== false || this._data == null) return;
    let shouldRemoveView = false;
    let widgetMessage = null;
    if (windowEvent.type === WindowMouseEvent.CLICK) {
      let actionType = null;
      if (windowModel.name === "button")
        switch (((shouldRemoveView = true), windowModel.parent?.name)) {
          case "whisper":
            actionType = RoomWidgetUserActionMessage.WHISPER_USER;
            break;
          case "friend":
            this._data.canBeAskedAsFriend = false;
            actionType = RoomWidgetUserActionMessage.SEND_FRIEND_REQUEST;
            break;
          case "invite_to_group":
            this._data.canBeAskedAsFriend = false;
            actionType = RoomWidgetUserActionMessage._r97897820fef649;
            break;
          case "respect":
            this._data.respectLeft -= 1;
            this.widget?.localization?.registerParameter(
              "infostand.button.respect",
              "count",
              this._data.respectLeft.toString(),
            );
            this.showButton("respect", this._data.respectLeft > 0);
            actionType = RoomWidgetUserActionMessage.RESPECT_USER;
            if (this._data.respectLeft > 0) {
              shouldRemoveView = false;
            }
            break;
          case "replenish_respect":
            actionType = RoomWidgetUserActionMessage.REPLENISH_RESPECT;
            break;
          case "wired_inspect":
            actionType = RoomWidgetUserActionMessage.WIRED_INSPECT;
            break;
          case "open_profile":
            actionType = RoomWidgetUserActionMessage.OPEN_PROFILE;
            break;
          case "ignore":
            windowModel.parent.visible = false;
            if (this._window.findChildByName("unignore")) {
              this._window.findChildByName("unignore").visible = true;
            }
            this._data.isIgnored = true;
            actionType = RoomWidgetUserActionMessage.IGNORE_USER;
            break;
          case "unignore":
            windowModel.parent.visible = false;
            if (this._window.findChildByName("ignore")) {
              this._window.findChildByName("ignore").visible = true;
            }
            this._data.isIgnored = false;
            actionType = RoomWidgetUserActionMessage.UNIGNORE_USER;
            break;
          case "kick":
            actionType = RoomWidgetUserActionMessage.KICK_USER;
            break;
          case "ban_hour":
            actionType = RoomWidgetUserActionMessage.BAN_USER_HOUR;
            break;
          case "ban_day":
            actionType = RoomWidgetUserActionMessage.BAN_USER_DAY;
            break;
          case "perm_ban":
            actionType = RoomWidgetUserActionMessage.BAN_USER_PERM;
            break;
          case "mute_2min":
            actionType = RoomWidgetUserActionMessage.MUTE_USER_2MIN;
            break;
          case "mute_5min":
            actionType = RoomWidgetUserActionMessage.MUTE_USER_5MIN;
            break;
          case "mute_10min":
            actionType = RoomWidgetUserActionMessage.MUTE_USER_10MIN;
            break;
          case "ban_with_duration":
            this._mode = AvatarMenuView.MODE_BAN;
            this._modeSwitched = true;
            shouldRemoveView = false;
            break;
          case "mute":
            this._mode = AvatarMenuView.MODE_MUTE;
            this._modeSwitched = true;
            shouldRemoveView = false;
            break;
          case "give_rights":
            windowModel.parent.visible = false;
            if (this._window.findChildByName("remove_rights")) {
              this._window.findChildByName("remove_rights").visible = true;
            }
            this._data.myRoomControllerLevel = RoomControllerLevelEnum.ROOM_CONTROLLER;
            actionType = RoomWidgetUserActionMessage.GIVE_RIGHTS;
            break;
          case "remove_rights":
            windowModel.parent.visible = false;
            if (this._window.findChildByName("give_rights")) {
              this._window.findChildByName("give_rights").visible = true;
            }
            this._data.myRoomControllerLevel = RoomControllerLevelEnum.NOT_CONTROLLER;
            actionType = RoomWidgetUserActionMessage.TAKE_RIGHTS;
            break;
          case "trade":
            actionType = RoomWidgetUserActionMessage.START_TRADING;
            break;
          case "moderate":
            this._mode = AvatarMenuView.MODE_MODERATE;
            this._modeSwitched = true;
            shouldRemoveView = false;
            break;
          case "report":
            actionType = RoomWidgetUserActionMessage.REPORT_CFH_OTHER;
            break;
          case "actions":
            this._mode = AvatarMenuView.MODE_ACTIONS;
            this._modeSwitched = true;
            shouldRemoveView = false;
            break;
          case "relationship":
            this._mode = AvatarMenuView.MODE_RELATIONSHIP;
            this._modeSwitched = true;
            shouldRemoveView = false;
            break;
          case "pass_handitem":
            actionType = RoomWidgetUserActionMessage.PASS_CARRY_ITEM;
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
            shouldRemoveView = false;
            break;
          case "ambassador_alert":
            actionType = RoomWidgetUserActionMessage.AMBASSADOR_ALERT_USER;
            break;
          case "ambassador_kick":
            actionType = RoomWidgetUserActionMessage.AMBASSADOR_KICK_USER;
            break;
          case "ambassador_mute_2min":
            actionType = RoomWidgetUserActionMessage.AMBASSADOR_MUTE_USER_2MIN;
            break;
          case "ambassador_mute_10min":
            actionType = RoomWidgetUserActionMessage.AMBASSADOR_MUTE_USER_10MIN;
            break;
          case "ambassador_mute_15min":
            actionType = RoomWidgetUserActionMessage.AMBASSADOR_MUTE_USER_15MIN;
            break;
          case "ambassador_mute_60min":
            actionType = RoomWidgetUserActionMessage.AMBASSADOR_MUTE_USER_60MIN;
            break;
          case "ambassador_mute_18hour":
            actionType = RoomWidgetUserActionMessage.AMBASSADOR_MUTE_USER_18HOUR;
            break;
          case "ambassador_mute_36hour":
            actionType = RoomWidgetUserActionMessage.AMBASSADOR_MUTE_USER_36HOUR;
            break;
          case "ambassador_mute_72hour":
            actionType = RoomWidgetUserActionMessage.AMBASSADOR_MUTE_USER_72HOUR;
            break;
          case "ambassador_unmute":
            actionType = RoomWidgetUserActionMessage.AMBASSADOR_UNMUTE_USER;
            break;
        }
      if (windowModel.name === "profile_link") {
        shouldRemoveView = true;
        widgetMessage = new RoomWidgetOpenProfileMessage(
          RoomWidgetOpenProfileMessage.OPEN_USER_PROFILE,
          this._userId,
          "avatarContextMenu",
        );
      }
      if (actionType != null) {
        widgetMessage = new RoomWidgetUserActionMessage(actionType, this._userId);
        this.widget?.handler?.container?.habboTracking?.trackEventLog("InfoStand", "click", actionType);
      }
      if (widgetMessage != null) {
        this._widget?.messageListener?.processWidgetMessage(widgetMessage);
      }
      this.updateButtons();
    } else if (windowEvent.type === WindowMouseEvent.OVER) {
      if (windowModel.name === "button")
        switch (windowModel.parent?.name) {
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
    } else super.buttonEventProc(windowEvent, windowModel);
    if (shouldRemoveView) {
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
  setRelationship(relationshipStatus) {
    this._widget?.friendList?.setRelationshipStatus(this._userId, relationshipStatus);
  }
  get widget() {
    return this._widget;
  }
};

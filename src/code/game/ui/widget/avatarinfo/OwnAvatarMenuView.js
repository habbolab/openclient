var OwnAvatarMenuView = class OwnAvatarMenuView extends AvatarContextInfoButtonView {
  static {
    __name(this, "OwnAvatarMenuView");
  }
  static MODE_NORMAL = 0;
  static MODE_CLUB_DANCES = 1;
  static MODE_NAME_CHANGE = 2;
  static MODE_EXPRESSIONS = 3;
  static MODE_SIGNS = 4;
  static MODE_CHANGE_LOOKS = 5;
  static EXPRESSION_67_ENABLED_KEY = "avatar.expression.67.enabled";
  static _newUserMenuShown = false;
  _data = null;
  _mode = OwnAvatarMenuView.MODE_NORMAL;
  gridEventProcBound = __name((windowEvent, windowModel) => {
    this.gridEventProc(windowEvent, windowModel);
  }, "gridEventProcBound");
  constructor(avatarInfoWidget) {
    super(avatarInfoWidget);
    this._fadeAfterDelay = false;
  }
  dispose() {
    this._data = null;
    super.dispose();
  }
  static setup(ownAvatarMenuView, userId, userName, roomIndex, userType, avatarInfoData = false) {
    let widget = ownAvatarMenuView.widget;
    if (!(ownAvatarMenuView == null || widget == null)) {
      ownAvatarMenuView._data = avatarInfoData instanceof AvatarInfoData ? avatarInfoData : null;
      if (
        !OwnAvatarMenuView._newUserMenuShown &&
        (widget.configuration?.getInteger("new.identity", 0) ?? 0) > 0 &&
        (widget.configuration?.getBoolean("new.user.reception.enabled") ?? false)
      ) {
        ownAvatarMenuView._mode = OwnAvatarMenuView.MODE_NORMAL;
        OwnAvatarMenuView._newUserMenuShown = true;
      } else {
        if (widget.isAvatarDancing && widget.hasClub && !widget.hasEffectOn) {
          ownAvatarMenuView._mode = OwnAvatarMenuView.MODE_CLUB_DANCES;
        } else {
          if ((ownAvatarMenuView._data?.allowNameChange ?? false) && widget.useMinimizedOwnAvatarMenu) {
            ownAvatarMenuView._mode = OwnAvatarMenuView.MODE_NAME_CHANGE;
          } else {
            ownAvatarMenuView._mode = OwnAvatarMenuView.MODE_NORMAL;
          }
        }
      }
      AvatarContextInfoButtonView.setup(ownAvatarMenuView, userId, userName, roomIndex, userType, false);
    }
  }
  updateWindow() {
    let widget = this.widget;
    if (widget == null || widget.assets == null || widget.windowManager == null) return;
    if (this.isMinimized) {
      this.activeView = this.getMinimizedView();
      return;
    }
    if (this._window == null) {
      let content = widget.assets.getAssetByName("own_avatar_menu")?.content ?? null;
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
    let childByName = this._window.findChildByName("signs_grid");
    if (childByName != null)
      for (let i = 0; i < childByName.numGridItems; i++) {
        let childByName2 = childByName.getGridItemAt(i)?.findChildByName("button");
        if (childByName2 != null) {
          childByName2.procedure = this.gridEventProcBound;
        }
      }
    let childByName2 = this._window.findChildByName("profile_link");
    if (childByName2 != null) {
      childByName2.procedure = this.buttonEventProcBound;
      childByName2.toolTipCaption =
        widget.localization?.getLocalization("infostand.profile.link.tooltip", "Click to view profile") ??
        "Click to view profile";
      childByName2.toolTipDelay = 100;
    }
    this._window.findChildByName("name").caption = this._userName;
    this._window.visible = false;
    this.activeView = this._window;
    this.updateButtons();
  }
  updateButtons() {
    let widget = this.widget;
    if (this._window == null || this._data == null || this._buttons == null || widget == null) return;
    this._buttons.autoArrangeItems = false;
    for (let i = 0; i < this._buttons.numListItems; i++) {
      let listItem = this._buttons.getListItemAt(i);
      if (listItem != null) {
        listItem.visible = false;
      }
    }
    let isCurrentUserRiding = widget.isCurrentUserRiding;
    switch (this._mode) {
      case OwnAvatarMenuView.MODE_NORMAL:
        this.showButton("change_name", this._data.allowNameChange);
        this.showButton(
          "decorate",
          this.decorateModeSupported() &&
            (this._data.myRoomControllerLevel >= RoomControllerLevelEnum.ROOM_CONTROLLER || this._data.amIOwner),
        );
        this.showButton("change_looks");
        this.showButton("dance_menu", widget.hasClub && !isCurrentUserRiding, !widget.hasEffectOn);
        this.showButton(
          "dance",
          !widget.hasClub && !widget.isAvatarDancing && !isCurrentUserRiding,
          !widget.hasEffectOn,
        );
        this.showButton("dance_stop", !widget.hasClub && widget.isAvatarDancing && !isCurrentUserRiding);
        if (!this._widget?.windowManager?.getBoolean?.("memenu.effects.widget.disabled")) {
          this.showButton("effects", !isCurrentUserRiding);
        }
        this.showButton(
          "handitem",
          this._data.carryItemType > 0 &&
            this._data.carryItemType < 999999 &&
            (widget.configuration?.getBoolean("handitem.drop.enabled") ?? false) &&
            !(widget.handler?.roomEngine?.activeRoomHasHanditemControlBlocked ?? false),
        );
        let boolean = widget.configuration?.getBoolean("avatar.expressions_menu.enabled") ?? false;
        this.showButton(boolean ? "expressions" : "wave");
        let boolean2 = widget.configuration?.getBoolean("avatar.signs.enabled") ?? false;
        this.showButton("signs", boolean2);
        this.showButton(
          "wired_inspect",
          widget.handler?.container?.userDefinedRoomEvents?.showInspectButton() ?? false,
        );
        break;
      case OwnAvatarMenuView.MODE_CLUB_DANCES:
        this.showButton("dance_stop", true, widget.isAvatarDancing);
        this.showButton("dance_1");
        this.showButton("dance_2");
        this.showButton("dance_3");
        this.showButton("dance_4");
        this.showButton("back");
        break;
      case OwnAvatarMenuView.MODE_NAME_CHANGE:
        this.showButton("change_name");
        this.showButton("more");
        break;
      case OwnAvatarMenuView.MODE_CHANGE_LOOKS:
        this.showButton("change_looks");
        this.showButton("more");
        break;
      case OwnAvatarMenuView.MODE_EXPRESSIONS:
        this.showButton("wave", true, !widget.isSwimming);
        this.showButton("laugh", true, !widget.hasEffectOn && !widget.isSwimming && widget.hasVip, !widget.hasVip);
        this.showButton("blow", true, !widget.hasEffectOn && !widget.isSwimming && widget.hasVip, !widget.hasVip);
        this.showButton(
          "67",
          widget.configuration?.getBoolean(OwnAvatarMenuView.EXPRESSION_67_ENABLED_KEY) ?? false,
          !widget.hasEffectOn && !widget.isSwimming && widget.hasVip,
          !widget.hasVip,
        );
        this.showButton("idle", true);
        if (
          (widget.configuration?.getBoolean("avatar.sitting.enabled") ?? false) &&
          !widget.isSwimming &&
          !isCurrentUserRiding
        ) {
          this.showButton("sit", widget.ownAvatarPosture === AvatarAction.POSTURE_STAND);
          this.showButton("stand", widget.canStandUp);
        }
        false;
        this.showButton("back");
        break;
      case OwnAvatarMenuView.MODE_SIGNS:
        this.showButtonGrid("signs_grid");
        this.showButton("back");
        break;
    }
    this._buttons.autoArrangeItems = true;
    this._buttons.visible = true;
  }
  gridEventProc(windowEvent, windowModel) {
    if (this.disposed || this._window?.disposed !== false) return;
    let closeView = false;
    if (windowEvent.type === WindowMouseEvent.CLICK) {
      if (windowModel.name === "button") {
        closeView = true;
        let name = windowModel.parent?.name ?? "";
        let underscoreIndex = name.lastIndexOf("_");
        let prefix = underscoreIndex >= 0 ? name.slice(0, underscoreIndex) : "";
        let signId = underscoreIndex >= 0 ? Number.parseInt(name.slice(underscoreIndex + 1), 10) : 0;
        if (prefix === "sign") {
          this.widget?.sendSignRequest(signId);
          this.widget?.handler?.container?.habboTracking?.trackEventLog("OwnAvatarMenu", "click", "sign", "", signId);
        }
      }
    } else super.buttonEventProc(windowEvent, windowModel);
    if (closeView) {
      this._widget?.removeView(this, false);
    }
  }
  buttonEventProc(windowEvent, windowModel) {
    if (this.disposed || this._window?.disposed !== false) return;
    let closeView = false;
    let message = null;
    if (windowEvent.type === WindowMouseEvent.CLICK) {
      if (windowModel.name === "button") {
        if ((windowModel.getChildByName("icon_vip")?.visible ?? false) && !this.widget?.hasVip) {
          this._widget?.catalog?.openClubCenter();
          return;
        }
        switch (((closeView = true), windowModel.parent?.name)) {
          case "change_name":
            message = new RoomWidgetUserActionMessage(RoomWidgetUserActionMessage.START_NAME_CHANGE);
            break;
          case "decorate":
            if (this.decorateModeSupported() && this.widget != null) {
              this.widget.isUserDecorating = true;
            }
            break;
          case "change_looks":
            this.widget?.openAvatarEditor();
            this.widget?.handler?.container?.habboTracking?.trackEventLog("OwnAvatarMenu", "click", "clothes");
            break;
          case "expressions":
            closeView = false;
            this.changeMode(OwnAvatarMenuView.MODE_EXPRESSIONS);
            break;
          case "sit":
            message = new RoomWidgetChangePostureMessage(RoomWidgetChangePostureMessage.POSTURE_SIT);
            this.widget?.handler?.container?.habboTracking?.trackEventLog("OwnAvatarMenu", "click", "sit");
            break;
          case "stand":
            message = new RoomWidgetChangePostureMessage(RoomWidgetChangePostureMessage.POSTURE_STAND);
            this.widget?.handler?.container?.habboTracking?.trackEventLog("OwnAvatarMenu", "click", "stand");
            break;
          case "wave":
            message = new RoomWidgetAvatarExpressionMessage(AvatarExpressionEnum.WAVE);
            this.widget?.handler?.container?.habboTracking?.trackEventLog("OwnAvatarMenu", "click", "wave");
            break;
          case "blow":
            message = new RoomWidgetAvatarExpressionMessage(AvatarExpressionEnum.BLOW);
            this.widget?.handler?.container?.habboTracking?.trackEventLog("OwnAvatarMenu", "click", "blow");
            break;
          case "67":
            if (this.widget?.configuration?.getBoolean(OwnAvatarMenuView.EXPRESSION_67_ENABLED_KEY) ?? false) {
              message = new RoomWidgetAvatarExpressionMessage(AvatarExpressionEnum.EXPRESSION_67);
              this.widget?.handler?.container?.habboTracking?.trackEventLog("OwnAvatarMenu", "click", "67");
            }
            break;
          case "jump":
            false;
            break;
          case "laugh":
            message = new RoomWidgetAvatarExpressionMessage(AvatarExpressionEnum.LAUGH);
            this.widget?.handler?.container?.habboTracking?.trackEventLog("OwnAvatarMenu", "click", "laugh");
            break;
          case "idle":
            message = new RoomWidgetAvatarExpressionMessage(AvatarExpressionEnum.IDLE);
            this.widget?.handler?.container?.habboTracking?.trackEventLog("OwnAvatarMenu", "click", "idle");
            break;
          case "dance_menu":
            closeView = false;
            this.changeMode(OwnAvatarMenuView.MODE_CLUB_DANCES);
            break;
          case "dance":
            message = new RoomWidgetDanceMessage(1);
            this.widget?.handler?.container?.habboTracking?.trackEventLog("OwnAvatarMenu", "click", "dance_start");
            break;
          case "dance_stop":
            message = new RoomWidgetDanceMessage(0);
            this.widget?.handler?.container?.habboTracking?.trackEventLog("OwnAvatarMenu", "click", "dance_stop");
            break;
          case "dance_1":
          case "dance_2":
          case "dance_3":
          case "dance_4":
            message = new RoomWidgetDanceMessage(Number.parseInt((windowModel.parent?.name ?? "").slice(-1), 10));
            this.widget?.handler?.container?.habboTracking?.trackEventLog("OwnAvatarMenu", "click", "dance_start");
            break;
          case "effects":
            message = new RoomWidgetRequestWidgetMessage(RoomWidgetRequestWidgetMessage.REQUEST_EFFECTS);
            this.widget?.handler?.container?.habboTracking?.trackEventLog("OwnAvatarMenu", "click", "effects");
            break;
          case "signs":
            closeView = false;
            this.changeMode(OwnAvatarMenuView.MODE_SIGNS);
            break;
          case "back":
            closeView = false;
            this.changeMode(OwnAvatarMenuView.MODE_NORMAL);
            break;
          case "more":
            closeView = false;
            if (this.widget != null) {
              this.widget.useMinimizedOwnAvatarMenu = false;
            }
            this.changeMode(OwnAvatarMenuView.MODE_NORMAL);
            break;
          case "handitem":
            message = new RoomWidgetUserActionMessage(RoomWidgetUserActionMessage.DROP_CARRY_ITEM, this._userId);
            break;
          case "wired_inspect":
            message = new RoomWidgetUserActionMessage(RoomWidgetUserActionMessage.WIRED_INSPECT, this._userId);
            break;
        }
      }
      if (windowModel.name === "profile_link") {
        closeView = true;
        message = new RoomWidgetOpenProfileMessage(
          RoomWidgetOpenProfileMessage.OPEN_USER_PROFILE,
          this.userId,
          "ownAvatarContextMenu",
        );
      }
      if (message != null) {
        this._widget?.messageListener?.processWidgetMessage(message);
      }
    } else super.buttonEventProc(windowEvent, windowModel);
    if (closeView && !this._disposed) {
      this._widget?.removeView(this, false);
    }
  }
  changeMode(mode) {
    this._mode = mode;
    this.updateButtons();
  }
  decorateModeSupported() {
    return this.widget?.hasClub ?? false;
  }
  get widget() {
    return this._widget;
  }
};

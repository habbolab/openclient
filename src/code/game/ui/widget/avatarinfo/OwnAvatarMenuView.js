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
  gridEventProcBound = __name((e, t) => {
    this.gridEventProc(e, t);
  }, "gridEventProcBound");
  constructor(e) {
    super(e);
    this._fadeAfterDelay = false;
  }
  dispose() {
    this._data = null;
    super.dispose();
  }
  static setup(e, t, r, a, s, o = false) {
    let d = e.widget;
    if (!(e == null || d == null)) {
      e._data = o instanceof AvatarInfoData ? o : null;
      if (
        !OwnAvatarMenuView._newUserMenuShown &&
        (d.configuration?.getInteger("new.identity", 0) ?? 0) > 0 &&
        (d.configuration?.getBoolean("new.user.reception.enabled") ?? false)
      ) {
        e._mode = OwnAvatarMenuView.MODE_NORMAL;
        OwnAvatarMenuView._newUserMenuShown = true;
      } else {
        if (d.isAvatarDancing && d.hasClub && !d.hasEffectOn) {
          e._mode = OwnAvatarMenuView.MODE_CLUB_DANCES;
        } else {
          if ((e._data?.allowNameChange ?? false) && d.useMinimizedOwnAvatarMenu) {
            e._mode = OwnAvatarMenuView.MODE_NAME_CHANGE;
          } else {
            e._mode = OwnAvatarMenuView.MODE_NORMAL;
          }
        }
      }
      AvatarContextInfoButtonView.setup(e, t, r, a, s, false);
    }
  }
  updateWindow() {
    let e = this.widget;
    if (e == null || e.assets == null || e.windowManager == null) return;
    if (this.isMinimized) {
      this.activeView = this.getMinimizedView();
      return;
    }
    if (this._window == null) {
      let a = e.assets.getAssetByName("own_avatar_menu")?.content ?? null;
      this._window = a != null ? e.windowManager.buildFromXML(a, 0) : null;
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
    let t = this._window.findChildByName("signs_grid");
    if (t != null)
      for (let a = 0; a < t.numGridItems; a++) {
        let o = t.getGridItemAt(a)?.findChildByName("button");
        if (o != null) {
          o.procedure = this.gridEventProcBound;
        }
      }
    let r = this._window.findChildByName("profile_link");
    if (r != null) {
      r.procedure = this.buttonEventProcBound;
      r.toolTipCaption =
        e.localization?.getLocalization("infostand.profile.link.tooltip", "Click to view profile") ??
        "Click to view profile";
      r.toolTipDelay = 100;
    }
    this._window.findChildByName("name").caption = this._userName;
    this._window.visible = false;
    this.activeView = this._window;
    this.updateButtons();
  }
  updateButtons() {
    let e = this.widget;
    if (this._window == null || this._data == null || this._buttons == null || e == null) return;
    this._buttons.autoArrangeItems = false;
    for (let r = 0; r < this._buttons.numListItems; r++) {
      let a = this._buttons.getListItemAt(r);
      if (a != null) {
        a.visible = false;
      }
    }
    let t = e.isCurrentUserRiding;
    switch (this._mode) {
      case OwnAvatarMenuView.MODE_NORMAL:
        this.showButton("change_name", this._data.allowNameChange);
        this.showButton(
          "decorate",
          this.decorateModeSupported() &&
            (this._data.myRoomControllerLevel >= RoomControllerLevelEnum.ROOM_CONTROLLER || this._data.amIOwner),
        );
        this.showButton("change_looks");
        this.showButton("dance_menu", e.hasClub && !t, !e.hasEffectOn);
        this.showButton("dance", !e.hasClub && !e.isAvatarDancing && !t, !e.hasEffectOn);
        this.showButton("dance_stop", !e.hasClub && e.isAvatarDancing && !t);
        if (!this._widget?.windowManager?.getBoolean?.("memenu.effects.widget.disabled")) {
          this.showButton("effects", !t);
        }
        this.showButton(
          "handitem",
          this._data.carryItemType > 0 &&
            this._data.carryItemType < 999999 &&
            (e.configuration?.getBoolean("handitem.drop.enabled") ?? false) &&
            !(e.handler?.roomEngine?.activeRoomHasHanditemControlBlocked ?? false),
        );
        let r = e.configuration?.getBoolean("avatar.expressions_menu.enabled") ?? false;
        this.showButton(r ? "expressions" : "wave");
        let a = e.configuration?.getBoolean("avatar.signs.enabled") ?? false;
        this.showButton("signs", a);
        this.showButton("wired_inspect", e.handler?.container?.userDefinedRoomEvents?.showInspectButton() ?? false);
        break;
      case OwnAvatarMenuView.MODE_CLUB_DANCES:
        this.showButton("dance_stop", true, e.isAvatarDancing);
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
        this.showButton("wave", true, !e.isSwimming);
        this.showButton("laugh", true, !e.hasEffectOn && !e.isSwimming && e.hasVip, !e.hasVip);
        this.showButton("blow", true, !e.hasEffectOn && !e.isSwimming && e.hasVip, !e.hasVip);
        this.showButton(
          "67",
          e.configuration?.getBoolean(OwnAvatarMenuView.EXPRESSION_67_ENABLED_KEY) ?? false,
          !e.hasEffectOn && !e.isSwimming && e.hasVip,
          !e.hasVip,
        );
        this.showButton("idle", true);
        if ((e.configuration?.getBoolean("avatar.sitting.enabled") ?? false) && !e.isSwimming && !t) {
          this.showButton("sit", e.ownAvatarPosture === AvatarAction.POSTURE_STAND);
          this.showButton("stand", e.canStandUp);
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
  gridEventProc(e, t) {
    if (this.disposed || this._window?.disposed !== false) return;
    let r = false;
    if (e.type === WindowMouseEvent.CLICK) {
      if (t.name === "button") {
        r = true;
        let a = t.parent?.name ?? "";
        let s = a.lastIndexOf("_");
        let o = s >= 0 ? a.slice(0, s) : "";
        let d = s >= 0 ? Number.parseInt(a.slice(s + 1), 10) : 0;
        if (o === "sign") {
          this.widget?.sendSignRequest(d);
          this.widget?.handler?.container?.habboTracking?.trackEventLog("OwnAvatarMenu", "click", "sign", "", d);
        }
      }
    } else super.buttonEventProc(e, t);
    if (r) {
      this._widget?.removeView(this, false);
    }
  }
  buttonEventProc(e, t) {
    if (this.disposed || this._window?.disposed !== false) return;
    let r = false;
    let a = null;
    if (e.type === WindowMouseEvent.CLICK) {
      if (t.name === "button") {
        if ((t.getChildByName("icon_vip")?.visible ?? false) && !this.widget?.hasVip) {
          this._widget?.catalog?.openClubCenter();
          return;
        }
        switch (((r = true), t.parent?.name)) {
          case "change_name":
            a = new RoomWidgetUserActionMessage(RoomWidgetUserActionMessage.START_NAME_CHANGE);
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
            r = false;
            this.changeMode(OwnAvatarMenuView.MODE_EXPRESSIONS);
            break;
          case "sit":
            a = new RoomWidgetChangePostureMessage(RoomWidgetChangePostureMessage.POSTURE_SIT);
            this.widget?.handler?.container?.habboTracking?.trackEventLog("OwnAvatarMenu", "click", "sit");
            break;
          case "stand":
            a = new RoomWidgetChangePostureMessage(RoomWidgetChangePostureMessage.POSTURE_STAND);
            this.widget?.handler?.container?.habboTracking?.trackEventLog("OwnAvatarMenu", "click", "stand");
            break;
          case "wave":
            a = new RoomWidgetAvatarExpressionMessage(AvatarExpressionEnum.WAVE);
            this.widget?.handler?.container?.habboTracking?.trackEventLog("OwnAvatarMenu", "click", "wave");
            break;
          case "blow":
            a = new RoomWidgetAvatarExpressionMessage(AvatarExpressionEnum.BLOW);
            this.widget?.handler?.container?.habboTracking?.trackEventLog("OwnAvatarMenu", "click", "blow");
            break;
          case "67":
            if (this.widget?.configuration?.getBoolean(OwnAvatarMenuView.EXPRESSION_67_ENABLED_KEY) ?? false) {
              a = new RoomWidgetAvatarExpressionMessage(AvatarExpressionEnum.EXPRESSION_67);
              this.widget?.handler?.container?.habboTracking?.trackEventLog("OwnAvatarMenu", "click", "67");
            }
            break;
          case "jump":
            false;
            break;
          case "laugh":
            a = new RoomWidgetAvatarExpressionMessage(AvatarExpressionEnum.LAUGH);
            this.widget?.handler?.container?.habboTracking?.trackEventLog("OwnAvatarMenu", "click", "laugh");
            break;
          case "idle":
            a = new RoomWidgetAvatarExpressionMessage(AvatarExpressionEnum.IDLE);
            this.widget?.handler?.container?.habboTracking?.trackEventLog("OwnAvatarMenu", "click", "idle");
            break;
          case "dance_menu":
            r = false;
            this.changeMode(OwnAvatarMenuView.MODE_CLUB_DANCES);
            break;
          case "dance":
            a = new RoomWidgetDanceMessage(1);
            this.widget?.handler?.container?.habboTracking?.trackEventLog("OwnAvatarMenu", "click", "dance_start");
            break;
          case "dance_stop":
            a = new RoomWidgetDanceMessage(0);
            this.widget?.handler?.container?.habboTracking?.trackEventLog("OwnAvatarMenu", "click", "dance_stop");
            break;
          case "dance_1":
          case "dance_2":
          case "dance_3":
          case "dance_4":
            a = new RoomWidgetDanceMessage(Number.parseInt((t.parent?.name ?? "").slice(-1), 10));
            this.widget?.handler?.container?.habboTracking?.trackEventLog("OwnAvatarMenu", "click", "dance_start");
            break;
          case "effects":
            a = new RoomWidgetRequestWidgetMessage(RoomWidgetRequestWidgetMessage.REQUEST_EFFECTS);
            this.widget?.handler?.container?.habboTracking?.trackEventLog("OwnAvatarMenu", "click", "effects");
            break;
          case "signs":
            r = false;
            this.changeMode(OwnAvatarMenuView.MODE_SIGNS);
            break;
          case "back":
            r = false;
            this.changeMode(OwnAvatarMenuView.MODE_NORMAL);
            break;
          case "more":
            r = false;
            if (this.widget != null) {
              this.widget.useMinimizedOwnAvatarMenu = false;
            }
            this.changeMode(OwnAvatarMenuView.MODE_NORMAL);
            break;
          case "handitem":
            a = new RoomWidgetUserActionMessage(RoomWidgetUserActionMessage.DROP_CARRY_ITEM, this._userId);
            break;
          case "wired_inspect":
            a = new RoomWidgetUserActionMessage(RoomWidgetUserActionMessage.WIRED_INSPECT, this._userId);
            break;
        }
      }
      if (t.name === "profile_link") {
        r = true;
        a = new RoomWidgetOpenProfileMessage(
          RoomWidgetOpenProfileMessage.OPEN_USER_PROFILE,
          this.userId,
          "ownAvatarContextMenu",
        );
      }
      if (a != null) {
        this._widget?.messageListener?.processWidgetMessage(a);
      }
    } else super.buttonEventProc(e, t);
    if (r && !this._disposed) {
      this._widget?.removeView(this, false);
    }
  }
  changeMode(e) {
    this._mode = e;
    this.updateButtons();
  }
  decorateModeSupported() {
    return this.widget?.hasClub ?? false;
  }
  get widget() {
    return this._widget;
  }
};

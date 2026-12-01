var PetMenuView = class PetMenuView extends AvatarContextInfoButtonView {
  static {
    __name(this, "PetMenuView");
  }
  static MODE_NORMAL = 0;
  static MODE_SADDLED_UP = 1;
  static MODE_RIDING = 2;
  static MODE_MONSTER_PLANT = 3;
  _data = null;
  _mode = PetMenuView.MODE_NORMAL;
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
    e._data = o instanceof PetInfoData ? o : null;
    let d = e.widget?.hasFreeSaddle ?? false;
    let c = e.widget?.isRiding ?? false;
    if (e.widget?.isMonsterPlant()) {
      e._mode = PetMenuView.MODE_MONSTER_PLANT;
    } else {
      if (d && !c) {
        e._mode = PetMenuView.MODE_SADDLED_UP;
      } else {
        if (c) {
          e._mode = PetMenuView.MODE_RIDING;
        } else {
          e._mode = PetMenuView.MODE_NORMAL;
        }
      }
    }
    AvatarContextInfoButtonView.setup(e, t, r, a, s, false);
  }
  updateButtons() {
    let e = this.widget;
    let t = this._data;
    if (this._window == null || t == null) return;
    let r = this._window.findChildByName("buttons");
    if (r == null) return;
    r.procedure = this.buttonEventProcBound;
    r.autoArrangeItems = false;
    for (let o = 0; o < r.numListItems; o++) {
      let d = r.getListItemAt(o);
      if (d != null) {
        d.visible = false;
      }
    }
    let a = e?.handler?.roomSession ?? null;
    let s = e?.handler?.container?.sessionDataManager ?? null;
    switch (
      (((a?.isRoomOwner ?? false) ||
        (s?.isAnyRoomController ?? false) ||
        (a?.roomControllerLevel ?? 0) >= RoomControllerLevelEnum.ROOM_CONTROLLER) &&
        this.showButton("pick_up"),
      this._mode)
    ) {
      case PetMenuView.MODE_NORMAL:
        this.showButton("respect", t.petRespectLeft > 0);
        break;
      case PetMenuView.MODE_SADDLED_UP:
        if (e?.configuration?.getBoolean("sharedhorseriding.enabled")) {
          this.showButton("mount");
        }
        this.showButton("respect", t.petRespectLeft > 0);
        break;
      case PetMenuView.MODE_RIDING:
        if (e?.configuration?.getBoolean("sharedhorseriding.enabled")) {
          this.showButton("dismount");
        }
        this.showButton("respect", t.petRespectLeft > 0);
        break;
      case PetMenuView.MODE_MONSTER_PLANT:
        if (!t.canRevive) {
          this.showButton("respect", false);
          let o = t.energy;
          let d = t.energyMax;
          this.showButton("treat", true, d > 0 ? o / d < 0.98 : false);
        }
        break;
    }
    e?.localization?.registerParameter("infostand.button.petrespect", "count", t.petRespectLeft.toString());
    if (e?.configuration?.getBoolean("handitem.give.pet.enabled")) {
      let o = e.handler;
      let d = o?.container ?? null;
      let c = o?.roomSession?.roomId ?? 0;
      let f = d?.roomSession?.ownUserRoomId ?? 0;
      let l = d?.roomEngine?.getRoomObject(c, f, RoomObjectCategoryEnum.OBJECT_CATEGORY_USER);
      if (l != null) {
        let b = l.getModel();
        if (b != null) {
          let _ = b.getNumber(RoomObjectVariableEnum.AVATAR_CARRY_OBJECT);
          if (_ > 0 && _ < 999999) {
            this.showButton("pass_handitem");
          }
        }
      }
    }
    this.showButton("wired_inspect", e?.handler?.container?.userDefinedRoomEvents?.showInspectButton() ?? false);
    r.autoArrangeItems = true;
    r.visible = true;
  }
  updateWindow() {
    let e = this.widget;
    if (e?.assets == null || e.windowManager == null) return;
    if (this.isMinimized) {
      this.activeView = this.getMinimizedView();
      return;
    }
    if (this._window == null) {
      let r = e.assets.getAssetByName("pet_menu")?.content ?? null;
      this._window = r != null ? e.windowManager.buildFromXML(r, 0) : null;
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
    let t = this._window;
    t.findChildByName("name").caption = this._userName;
    t.visible = false;
    this.activeView = t;
    this.updateButtons();
  }
  buttonEventProc(e, t) {
    if (this.disposed || this._window?.disposed !== false) return;
    let r = false;
    let a = null;
    if (e.type === WindowMouseEvent.CLICK) {
      if (t.name === "button")
        switch (((r = true), t.parent?.name)) {
          case "mount":
            a = new RoomWidgetUserActionMessage(RoomWidgetUserActionMessage.MOUNT_PET, this.userId);
            break;
          case "dismount":
            a = new RoomWidgetUserActionMessage(RoomWidgetUserActionMessage.DISMOUNT_PET, this.userId);
            break;
          case "respect":
            if (this._data != null) {
              this._data.petRespectLeft -= 1;
              this.updateButtons();
            }
            a = new RoomWidgetUserActionMessage(RoomWidgetUserActionMessage.RESPECT_PET, this.userId);
            break;
          case "treat":
            a = new RoomWidgetUserActionMessage(RoomWidgetUserActionMessage.TREAT_PET, this.userId);
            break;
          case "pass_handitem":
            a = new RoomWidgetUserActionMessage(RoomWidgetUserActionMessage.GIVE_CARRY_ITEM_TO_PET, this.userId);
            break;
          case "pick_up":
            a = new RoomWidgetUserActionMessage(RoomWidgetUserActionMessage.PICK_UP_PET, this.userId);
            break;
          case "wired_inspect":
            a = new RoomWidgetUserActionMessage(RoomWidgetUserActionMessage.WIRED_INSPECT_PET, this.userId);
            break;
        }
      if (t.name === "profile_link") {
        a = new RoomWidgetOpenProfileMessage(
          RoomWidgetOpenProfileMessage.OPEN_USER_PROFILE,
          this.userId,
          "petContextMenu",
        );
      }
      if (a != null) {
        this._widget?.messageListener?.processWidgetMessage(a);
      }
      this.updateButtons();
    } else super.buttonEventProc(e, t);
    if (r) {
      this._widget?.removeView(this, false);
    }
  }
  get widget() {
    return this._widget;
  }
};

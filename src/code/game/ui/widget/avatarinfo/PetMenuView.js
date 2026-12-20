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
  static setup(petMenuView, userId, userName, roomIndex, userType, petInfoData = false) {
    petMenuView._data = petInfoData instanceof PetInfoData ? petInfoData : null;
    let hasFreeSaddle = petMenuView.widget?.hasFreeSaddle ?? false;
    let isRiding = petMenuView.widget?.isRiding ?? false;
    if (petMenuView.widget?.isMonsterPlant()) {
      petMenuView._mode = PetMenuView.MODE_MONSTER_PLANT;
    } else {
      if (hasFreeSaddle && !isRiding) {
        petMenuView._mode = PetMenuView.MODE_SADDLED_UP;
      } else {
        if (isRiding) {
          petMenuView._mode = PetMenuView.MODE_RIDING;
        } else {
          petMenuView._mode = PetMenuView.MODE_NORMAL;
        }
      }
    }
    AvatarContextInfoButtonView.setup(petMenuView, userId, userName, roomIndex, userType, false);
  }
  updateButtons() {
    let widget = this.widget;
    let data = this._data;
    if (this._window == null || data == null) return;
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
    let roomSession = widget?.handler?.roomSession ?? null;
    let sessionDataManager = widget?.handler?.container?.sessionDataManager ?? null;
    switch (
      (((roomSession?.isRoomOwner ?? false) ||
        (sessionDataManager?.isAnyRoomController ?? false) ||
        (roomSession?.roomControllerLevel ?? 0) >= RoomControllerLevelEnum.ROOM_CONTROLLER) &&
        this.showButton("pick_up"),
      this._mode)
    ) {
      case PetMenuView.MODE_NORMAL:
        this.showButton("respect", data.petRespectLeft > 0);
        break;
      case PetMenuView.MODE_SADDLED_UP:
        if (widget?.configuration?.getBoolean("sharedhorseriding.enabled")) {
          this.showButton("mount");
        }
        this.showButton("respect", data.petRespectLeft > 0);
        break;
      case PetMenuView.MODE_RIDING:
        if (widget?.configuration?.getBoolean("sharedhorseriding.enabled")) {
          this.showButton("dismount");
        }
        this.showButton("respect", data.petRespectLeft > 0);
        break;
      case PetMenuView.MODE_MONSTER_PLANT:
        if (!data.canRevive) {
          this.showButton("respect", false);
          let energy = data.energy;
          let energyMax = data.energyMax;
          this.showButton("treat", true, energyMax > 0 ? energy / energyMax < 0.98 : false);
        }
        break;
    }
    widget?.localization?.registerParameter("infostand.button.petrespect", "count", data.petRespectLeft.toString());
    if (widget?.configuration?.getBoolean("handitem.give.pet.enabled")) {
      let handler = widget.handler;
      let container = handler?.container ?? null;
      let roomId = handler?.roomSession?.roomId ?? 0;
      let ownUserRoomId = container?.roomSession?.ownUserRoomId ?? 0;
      let roomObject = container?.roomEngine?.getRoomObject(
        roomId,
        ownUserRoomId,
        RoomObjectCategoryEnum.OBJECT_CATEGORY_USER,
      );
      if (roomObject != null) {
        let model = roomObject.getModel();
        if (model != null) {
          let number = model.getNumber(RoomObjectVariableEnum.AVATAR_CARRY_OBJECT);
          if (number > 0 && number < 999999) {
            this.showButton("pass_handitem");
          }
        }
      }
    }
    this.showButton("wired_inspect", widget?.handler?.container?.userDefinedRoomEvents?.showInspectButton() ?? false);
    childByName.autoArrangeItems = true;
    childByName.visible = true;
  }
  updateWindow() {
    let widget = this.widget;
    if (widget?.assets == null || widget.windowManager == null) return;
    if (this.isMinimized) {
      this.activeView = this.getMinimizedView();
      return;
    }
    if (this._window == null) {
      let content = widget.assets.getAssetByName("pet_menu")?.content ?? null;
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
    let window = this._window;
    window.findChildByName("name").caption = this._userName;
    window.visible = false;
    this.activeView = window;
    this.updateButtons();
  }
  buttonEventProc(windowEvent, windowModel) {
    if (this.disposed || this._window?.disposed !== false) return;
    let closeView = false;
    let message = null;
    if (windowEvent.type === WindowMouseEvent.CLICK) {
      if (windowModel.name === "button")
        switch (((closeView = true), windowModel.parent?.name)) {
          case "mount":
            message = new RoomWidgetUserActionMessage(RoomWidgetUserActionMessage.MOUNT_PET, this.userId);
            break;
          case "dismount":
            message = new RoomWidgetUserActionMessage(RoomWidgetUserActionMessage.DISMOUNT_PET, this.userId);
            break;
          case "respect":
            if (this._data != null) {
              this._data.petRespectLeft -= 1;
              this.updateButtons();
            }
            message = new RoomWidgetUserActionMessage(RoomWidgetUserActionMessage.RESPECT_PET, this.userId);
            break;
          case "treat":
            message = new RoomWidgetUserActionMessage(RoomWidgetUserActionMessage.TREAT_PET, this.userId);
            break;
          case "pass_handitem":
            message = new RoomWidgetUserActionMessage(RoomWidgetUserActionMessage.GIVE_CARRY_ITEM_TO_PET, this.userId);
            break;
          case "pick_up":
            message = new RoomWidgetUserActionMessage(RoomWidgetUserActionMessage.PICK_UP_PET, this.userId);
            break;
          case "wired_inspect":
            message = new RoomWidgetUserActionMessage(RoomWidgetUserActionMessage.WIRED_INSPECT_PET, this.userId);
            break;
        }
      if (windowModel.name === "profile_link") {
        message = new RoomWidgetOpenProfileMessage(
          RoomWidgetOpenProfileMessage.OPEN_USER_PROFILE,
          this.userId,
          "petContextMenu",
        );
      }
      if (message != null) {
        this._widget?.messageListener?.processWidgetMessage(message);
      }
      this.updateButtons();
    } else super.buttonEventProc(windowEvent, windowModel);
    if (closeView) {
      this._widget?.removeView(this, false);
    }
  }
  get widget() {
    return this._widget;
  }
};

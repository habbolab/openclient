var FurnitureLogic = class FurnitureLogic extends MovingObjectLogic {
  static {
    __name(this, "FurnitureLogic");
  }
  static BOUNCE_STEPS = 8;
  static BOUNCE_STEP_HEIGHT = 1 / 16;
  _mouseOver = false;
  _sizeX = 0;
  _sizeY = 0;
  _sizeZ = 0;
  _centerX = 0;
  _centerY = 0;
  _centerZ = 0;
  _locationInitialized = false;
  _bounceStep = 0;
  _storedRotateMessage = null;
  _bounceOffset = new Vector3d();
  _directions = [];
  _roomData = null;
  _wiredEffectState = null;
  getEventTypes() {
    let e = [
      RoomObjectRoomAdEvent.ROOM_AD_TOOLTIP_SHOW,
      RoomObjectRoomAdEvent.ROOM_AD_TOOLTIP_HIDE,
      RoomObjectRoomAdEvent.ROOM_AD_FURNI_DOUBLE_CLICK,
      RoomObjectStateChangeEvent.ROOM_OBJECT_STATE_CHANGE,
      RoomObjectMouseEvent.ROOM_OBJECT_MOUSE_CLICK,
      RoomObjectRoomAdEvent.ROOM_AD_FURNI_CLICK,
      RoomObjectMouseEvent.ROOM_OBJECT_MOUSE_DOWN,
    ];
    if (this.widget != null) {
      e.push(RoomObjectWidgetRequestEvent.OPEN_WIDGET, RoomObjectWidgetRequestEvent.CLOSE_WIDGET);
    }
    if (this.contextMenu != null) {
      e.push(
        RoomObjectWidgetRequestEvent.OPEN_FURNI_CONTEXT_MENU,
        RoomObjectWidgetRequestEvent.CLOSE_FURNI_CONTEXT_MENU,
      );
    }
    return this.getAllEventTypes(super.getEventTypes(), e);
  }
  dispose() {
    this._wiredEffectState?.dispose();
    this._wiredEffectState = null;
    super.dispose();
    this._storedRotateMessage = null;
    this._directions = [];
    this._roomData = null;
  }
  transferStateFrom(roomObjectEventHandler) {
    super.transferStateFrom(roomObjectEventHandler);
    !(!(roomObjectEventHandler instanceof FurnitureLogic) || roomObjectEventHandler === this) &&
      (this._wiredEffectState?.dispose(),
      (this._wiredEffectState = roomObjectEventHandler._wiredEffectState),
      (roomObjectEventHandler._wiredEffectState = null));
  }
  set roomData(roomData) {
    this._roomData = roomData;
  }
  get roomData() {
    return this._roomData;
  }
  get variableFxLogicManager() {
    return this._roomData == null ? null : this._roomData.variableFxLogicManager;
  }
  set object(roomObjectController) {
    super.object = roomObjectController;
    if (
      roomObjectController != null &&
      roomObjectController.getLocation() != null &&
      roomObjectController.getLocation().length > 0
    ) {
      this._locationInitialized = true;
    }
  }
  get object() {
    return super.object;
  }
  initialize(e) {
    if (e == null) return;
    this._sizeX = 0;
    this._sizeY = 0;
    this._sizeZ = 0;
    this._directions = [];
    let t = e.child("model").child("dimensions");
    if (t.length() === 0) return;
    let [r] = t.toArray();
    if (r == null || !(r instanceof Object) || !("attribute" in r)) return;
    let a = r;
    this._sizeX = Number(a.attribute("x") ?? 0);
    this._sizeY = Number(a.attribute("y") ?? 0);
    this._sizeZ = Number(a.attribute("z") ?? 0);
    this._centerX = this._sizeX / 2;
    this._centerY = this._sizeY / 2;
    let s = String(a.attribute("centerZ"));
    this._centerZ = s.length > 0 ? Number(s) : this._sizeZ / 2;
    let o = ["id"];
    let d = e.child("model").child("directions").child("direction");
    for (let b of d.toArray())
      if (!(!(b instanceof Object) || !("attribute" in b))) {
        if (XMLValidator.checkRequiredAttributes(b, o)) {
          this._directions.push(Number.parseInt(String(b.attribute("id")), 10));
        }
      }
    this._directions.sort((b, _) => b - _);
    let modelController = this.object?.getModelController();
    if (this.object == null || modelController == null) return;
    let f = e.child("customvars").child("variable");
    let l = [];
    for (let b of f.toArray())
      if (b instanceof Object && "attribute" in b) {
        l.push(String(b.attribute("name")));
      }
    modelController.setStringArray(RoomObjectVariableEnum.FURNITURE_CUSTOM_VARIABLES, l, true);
    modelController.setNumber(RoomObjectVariableEnum.FURNITURE_SIZE_X, this._sizeX, true);
    modelController.setNumber(RoomObjectVariableEnum.FURNITURE_SIZE_Y, this._sizeY, true);
    if (!modelController.hasNumber(RoomObjectVariableEnum.FURNITURE_SIZE_Z)) {
      modelController.setNumber(RoomObjectVariableEnum.FURNITURE_SIZE_Z, this._sizeZ);
    }
    modelController.setNumber(RoomObjectVariableEnum.FURNITURE_CENTER_X, this._centerX, true);
    modelController.setNumber(RoomObjectVariableEnum.FURNITURE_CENTER_Y, this._centerY, true);
    modelController.setNumber(RoomObjectVariableEnum.FURNITURE_CENTER_Z, this._centerZ, true);
    modelController.setNumberArray(RoomObjectVariableEnum.FURNITURE_ALLOWED_DIRECTIONS, this._directions, true);
    modelController.setNumber(RoomObjectVariableEnum.FURNITURE_ALPHA_MULTIPLIER, 1);
  }
  getAdClickUrl(roomObjectModelController) {
    return roomObjectModelController.getString(RoomObjectVariableEnum.FURNITURE_AD_URL);
  }
  handleAdClick(e, t, r) {
    if (this.eventDispatcher != null && this.object != null) {
      this.eventDispatcher?.dispatchEvent?.(
        new RoomObjectRoomAdEvent(RoomObjectRoomAdEvent.ROOM_AD_FURNI_CLICK, this.object),
      );
    }
  }
  mouseEvent(roomSpriteMouseEvent, roomGeometry) {
    if (roomSpriteMouseEvent == null || roomGeometry == null || this.object == null) return;
    let model = this.object.getModel();
    if (model == null) return;
    let adClickUrl = this.getAdClickUrl(model);
    let s = null;
    switch (roomSpriteMouseEvent.type) {
      case FlashMouseEvent.MOUSE_MOVE:
        if (this.eventDispatcher != null) {
          s = new RoomObjectMouseEvent(
            RoomObjectMouseEvent.ROOM_OBJECT_MOUSE_MOVE,
            this.object,
            roomSpriteMouseEvent.eventId,
            roomSpriteMouseEvent.altKey,
            roomSpriteMouseEvent.ctrlKey,
            roomSpriteMouseEvent.shiftKey,
            roomSpriteMouseEvent.buttonDown,
          );
          s.localX = roomSpriteMouseEvent.localX;
          s.localY = roomSpriteMouseEvent.localY;
          s.spriteOffsetX = roomSpriteMouseEvent.spriteOffsetX;
          s.spriteOffsetY = roomSpriteMouseEvent.spriteOffsetY;
          this.eventDispatcher?.dispatchEvent?.(s);
        }
        break;
      case FlashMouseEvent.ROLL_OVER:
        this.setVariableFxHolderHovered(true);
        if (!this._mouseOver) {
          if (this.eventDispatcher != null && adClickUrl != null && adClickUrl.indexOf("http") === 0) {
            this.eventDispatcher?.dispatchEvent?.(
              new RoomObjectRoomAdEvent(RoomObjectRoomAdEvent.ROOM_AD_TOOLTIP_SHOW, this.object),
            );
          }
          if (this.eventDispatcher != null) {
            s = new RoomObjectMouseEvent(
              RoomObjectMouseEvent.ROOM_OBJECT_MOUSE_ENTER,
              this.object,
              roomSpriteMouseEvent.eventId,
              roomSpriteMouseEvent.altKey,
              roomSpriteMouseEvent.ctrlKey,
              roomSpriteMouseEvent.shiftKey,
              roomSpriteMouseEvent.buttonDown,
            );
            s.localX = roomSpriteMouseEvent.localX;
            s.localY = roomSpriteMouseEvent.localY;
            s.spriteOffsetX = roomSpriteMouseEvent.spriteOffsetX;
            s.spriteOffsetY = roomSpriteMouseEvent.spriteOffsetY;
            this.eventDispatcher?.dispatchEvent?.(s);
          }
          this._mouseOver = true;
        }
        break;
      case FlashMouseEvent.ROLL_OUT:
        this.setVariableFxHolderHovered(false);
        if (this._mouseOver) {
          if (this.eventDispatcher != null && adClickUrl != null && adClickUrl.indexOf("http") === 0) {
            this.eventDispatcher?.dispatchEvent?.(
              new RoomObjectRoomAdEvent(RoomObjectRoomAdEvent.ROOM_AD_TOOLTIP_HIDE, this.object),
            );
          }
          if (this.eventDispatcher != null) {
            s = new RoomObjectMouseEvent(
              RoomObjectMouseEvent.ROOM_OBJECT_MOUSE_LEAVE,
              this.object,
              roomSpriteMouseEvent.eventId,
              roomSpriteMouseEvent.altKey,
              roomSpriteMouseEvent.ctrlKey,
              roomSpriteMouseEvent.shiftKey,
              roomSpriteMouseEvent.buttonDown,
            );
            s.localX = roomSpriteMouseEvent.localX;
            s.localY = roomSpriteMouseEvent.localY;
            s.spriteOffsetX = roomSpriteMouseEvent.spriteOffsetX;
            s.spriteOffsetY = roomSpriteMouseEvent.spriteOffsetY;
            this.eventDispatcher?.dispatchEvent?.(s);
          }
          this._mouseOver = false;
        }
        break;
      case FlashMouseEvent.DOUBLE_CLICK:
        this.useObject();
        break;
      case FlashMouseEvent.CLICK:
        if (this.eventDispatcher != null) {
          s = new RoomObjectMouseEvent(
            RoomObjectMouseEvent.ROOM_OBJECT_MOUSE_CLICK,
            this.object,
            roomSpriteMouseEvent.eventId,
            roomSpriteMouseEvent.altKey,
            roomSpriteMouseEvent.ctrlKey,
            roomSpriteMouseEvent.shiftKey,
            roomSpriteMouseEvent.buttonDown,
          );
          s.localX = roomSpriteMouseEvent.localX;
          s.localY = roomSpriteMouseEvent.localY;
          s.spriteOffsetX = roomSpriteMouseEvent.spriteOffsetX;
          s.spriteOffsetY = roomSpriteMouseEvent.spriteOffsetY;
          this.eventDispatcher?.dispatchEvent?.(s);
        }
        if (this.eventDispatcher != null && adClickUrl != null && adClickUrl.indexOf("http") === 0) {
          this.eventDispatcher?.dispatchEvent?.(
            new RoomObjectRoomAdEvent(RoomObjectRoomAdEvent.ROOM_AD_TOOLTIP_HIDE, this.object),
          );
        }
        if (this.eventDispatcher != null && adClickUrl != null) {
          this.handleAdClick(this.object.getId(), this.object.getType(), adClickUrl);
        }
        if (this.eventDispatcher != null && this.contextMenu != null) {
          this.eventDispatcher?.dispatchEvent?.(
            new RoomObjectWidgetRequestEvent(RoomObjectWidgetRequestEvent.OPEN_FURNI_CONTEXT_MENU, this.object),
          );
        }
        break;
      case FlashMouseEvent.MOUSE_DOWN:
        if (this.eventDispatcher != null) {
          this.eventDispatcher?.dispatchEvent?.(
            new RoomObjectMouseEvent(
              RoomObjectMouseEvent.ROOM_OBJECT_MOUSE_DOWN,
              this.object,
              roomSpriteMouseEvent.eventId,
              roomSpriteMouseEvent.altKey,
              roomSpriteMouseEvent.ctrlKey,
              roomSpriteMouseEvent.shiftKey,
              roomSpriteMouseEvent.buttonDown,
            ),
          );
        }
        break;
    }
  }
  useObject() {
    if (this.object == null) return;
    let model = this.object.getModel();
    if (model != null) {
      let adClickUrl = this.getAdClickUrl(model);
      if (this.eventDispatcher != null && adClickUrl != null && adClickUrl.length > 0) {
        this.eventDispatcher?.dispatchEvent?.(
          new RoomObjectRoomAdEvent(RoomObjectRoomAdEvent.ROOM_AD_FURNI_DOUBLE_CLICK, this.object, void 0, adClickUrl),
        );
      }
    }
    if (this.eventDispatcher != null) {
      if (this.widget != null) {
        this.eventDispatcher?.dispatchEvent?.(
          new RoomObjectWidgetRequestEvent(RoomObjectWidgetRequestEvent.OPEN_WIDGET, this.object),
        );
      }
      this.eventDispatcher?.dispatchEvent?.(
        new RoomObjectStateChangeEvent(RoomObjectStateChangeEvent.ROOM_OBJECT_STATE_CHANGE, this.object),
      );
    }
  }
  processUpdateMessage(roomObjectUpdateMessage) {
    if (roomObjectUpdateMessage instanceof RoomObjectFurnitureTransparencyUpdateMessage) {
      this.getWiredEffectState().setTransparency(
        roomObjectUpdateMessage.transparency,
        roomObjectUpdateMessage.allowClickThrough,
        roomObjectUpdateMessage.easingMode,
        roomObjectUpdateMessage.initialize,
        this.getWiredEffectUpdateTime(),
        this.object.getModelController(),
      );
      return;
    }
    if (roomObjectUpdateMessage instanceof RoomObjectFurnitureHighlightUpdateMessage) {
      this.getWiredEffectState().setHighlight(
        roomObjectUpdateMessage.highlightType,
        roomObjectUpdateMessage.strength,
        roomObjectUpdateMessage.color,
        roomObjectUpdateMessage.animationMode,
        roomObjectUpdateMessage.easingMode,
        roomObjectUpdateMessage.initialize,
        this.getWiredEffectUpdateTime(),
        this.object.getModelController(),
      );
      return;
    }
    if (this.processVariableFxStatusMessage(roomObjectUpdateMessage)) return;
    let t = roomObjectUpdateMessage instanceof RoomObjectDataUpdateMessage ? roomObjectUpdateMessage : null;
    if (t != null) {
      this.applyDataUpdateMessage(t);
      return;
    }
    let r = roomObjectUpdateMessage instanceof RoomObjectHeightUpdateMessage ? roomObjectUpdateMessage : null;
    if (r != null) {
      this.handleHeightUpdateMessage(r);
      return;
    }
    let a = roomObjectUpdateMessage instanceof RoomObjectItemDataUpdateMessage ? roomObjectUpdateMessage : null;
    if (a != null) {
      this.handleItemDataUpdateMessage(a);
      return;
    }
    if (roomObjectUpdateMessage?.dir != null && roomObjectUpdateMessage.loc != null && this.object != null) {
      if (roomObjectUpdateMessage instanceof RoomObjectMoveUpdateMessage) {
        if (roomObjectUpdateMessage.dir != null) {
          this.object.setDirection(roomObjectUpdateMessage.dir);
        }
      } else {
        let direction = this.object.getDirection();
        let location = this.object.getLocation();
        if (
          direction != null &&
          location != null &&
          direction.x !== roomObjectUpdateMessage.dir.x &&
          this._locationInitialized &&
          location.x === roomObjectUpdateMessage.loc.x &&
          location.y === roomObjectUpdateMessage.loc.y &&
          location.z === roomObjectUpdateMessage.loc.z
        ) {
          this._bounceStep = 1;
          this._storedRotateMessage = new RoomObjectUpdateMessage(
            roomObjectUpdateMessage.loc,
            roomObjectUpdateMessage.dir,
          );
          roomObjectUpdateMessage = null;
        }
      }
      this._locationInitialized = true;
    }
    let s = roomObjectUpdateMessage instanceof RoomObjectSelectedMessage ? roomObjectUpdateMessage : null;
    if (this.contextMenu != null && s != null && this.eventDispatcher != null && this.object != null) {
      let o = s.selected
        ? RoomObjectWidgetRequestEvent.OPEN_FURNI_CONTEXT_MENU
        : RoomObjectWidgetRequestEvent.CLOSE_FURNI_CONTEXT_MENU;
      this.eventDispatcher?.dispatchEvent?.(new RoomObjectWidgetRequestEvent(o, this.object));
    }
    super.processUpdateMessage(roomObjectUpdateMessage);
  }
  getLocationOffset() {
    return this._bounceStep > 0
      ? ((this._bounceOffset.x = 0),
        (this._bounceOffset.y = 0),
        this._bounceStep <= FurnitureLogic.BOUNCE_STEPS / 2
          ? (this._bounceOffset.z = FurnitureLogic.BOUNCE_STEP_HEIGHT * this._bounceStep)
          : this._bounceStep <= FurnitureLogic.BOUNCE_STEPS &&
            (this._storedRotateMessage != null &&
              (super.processUpdateMessage(this._storedRotateMessage), (this._storedRotateMessage = null)),
            (this._bounceOffset.z =
              FurnitureLogic.BOUNCE_STEP_HEIGHT * (FurnitureLogic.BOUNCE_STEPS - this._bounceStep))),
        this._bounceOffset)
      : null;
  }
  update(e) {
    super.update(e);
    this._wiredEffectState?.update(e, this.object.getModelController());
    if (this._bounceStep > 0) {
      this._bounceStep++;
      if (this._bounceStep > FurnitureLogic.BOUNCE_STEPS) {
        this._bounceStep = 0;
      }
    }
  }
  tearDown() {
    if (
      this.widget != null &&
      this.object?.getModelController().getNumber(RoomObjectVariableEnum.FURNITURE_REAL_ROOM_OBJECT) === 1 &&
      this.eventDispatcher != null &&
      this.object != null
    ) {
      this.eventDispatcher?.dispatchEvent?.(
        new RoomObjectWidgetRequestEvent(RoomObjectWidgetRequestEvent.CLOSE_WIDGET, this.object),
      );
    }
    super.tearDown();
  }
  getWiredEffectState() {
    if (this._wiredEffectState == null) {
      this._wiredEffectState = new WiredFurnitureEffectState();
    }
    return this._wiredEffectState;
  }
  getWiredEffectUpdateTime() {
    return this.lastUpdateTime > 0 ? this.lastUpdateTime : getTimer();
  }
  applyDataUpdateMessage(e) {
    let object = this.object;
    let modelController = object?.getModelController();
    object?.setState(e.state, 0);
    if (modelController != null) {
      e.data?.writeRoomObjectModel(modelController);
      if (!Number.isNaN(e.extra)) {
        modelController.setString(RoomObjectVariableEnum.FURNITURE_EXTRAS, String(e.extra));
        modelController.setNumber(RoomObjectVariableEnum.FURNITURE_EXTRA, e.extra);
      }
      modelController.setNumber(RoomObjectVariableEnum.FURNITURE_STATE_UPDATE_TIME, this.lastUpdateTime);
    }
  }
  handleHeightUpdateMessage(roomObjectHeightUpdateMessage) {
    this.object
      ?.getModelController()
      ?.setNumber(RoomObjectVariableEnum.FURNITURE_SIZE_Z, roomObjectHeightUpdateMessage.height);
  }
  handleItemDataUpdateMessage(roomObjectItemDataUpdateMessage) {
    this.object
      ?.getModelController()
      ?.setString(RoomObjectVariableEnum.FURNITURE_ITEMDATA, roomObjectItemDataUpdateMessage.itemData);
  }
};

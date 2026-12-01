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
  transferStateFrom(e) {
    super.transferStateFrom(e);
    !(!(e instanceof FurnitureLogic) || e === this) &&
      (this._wiredEffectState?.dispose(), (this._wiredEffectState = e._wiredEffectState), (e._wiredEffectState = null));
  }
  set roomData(e) {
    this._roomData = e;
  }
  get roomData() {
    return this._roomData;
  }
  get variableFxLogicManager() {
    return this._roomData == null ? null : this._roomData.variableFxLogicManager;
  }
  set object(e) {
    super.object = e;
    if (e != null && e.getLocation() != null && e.getLocation().length > 0) {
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
    let c = this.object?.getModelController();
    if (this.object == null || c == null) return;
    let f = e.child("customvars").child("variable");
    let l = [];
    for (let b of f.toArray())
      if (b instanceof Object && "attribute" in b) {
        l.push(String(b.attribute("name")));
      }
    c.setStringArray(RoomObjectVariableEnum.FURNITURE_CUSTOM_VARIABLES, l, true);
    c.setNumber(RoomObjectVariableEnum.FURNITURE_SIZE_X, this._sizeX, true);
    c.setNumber(RoomObjectVariableEnum.FURNITURE_SIZE_Y, this._sizeY, true);
    if (!c.hasNumber(RoomObjectVariableEnum.FURNITURE_SIZE_Z)) {
      c.setNumber(RoomObjectVariableEnum.FURNITURE_SIZE_Z, this._sizeZ);
    }
    c.setNumber(RoomObjectVariableEnum.FURNITURE_CENTER_X, this._centerX, true);
    c.setNumber(RoomObjectVariableEnum.FURNITURE_CENTER_Y, this._centerY, true);
    c.setNumber(RoomObjectVariableEnum.FURNITURE_CENTER_Z, this._centerZ, true);
    c.setNumberArray(RoomObjectVariableEnum.FURNITURE_ALLOWED_DIRECTIONS, this._directions, true);
    c.setNumber(RoomObjectVariableEnum.FURNITURE_ALPHA_MULTIPLIER, 1);
  }
  getAdClickUrl(e) {
    return e.getString(RoomObjectVariableEnum.FURNITURE_AD_URL);
  }
  handleAdClick(e, t, r) {
    if (this.eventDispatcher != null && this.object != null) {
      this.eventDispatcher?.dispatchEvent?.(
        new RoomObjectRoomAdEvent(RoomObjectRoomAdEvent.ROOM_AD_FURNI_CLICK, this.object),
      );
    }
  }
  mouseEvent(e, t) {
    if (e == null || t == null || this.object == null) return;
    let r = this.object.getModel();
    if (r == null) return;
    let a = this.getAdClickUrl(r);
    let s = null;
    switch (e.type) {
      case FlashMouseEvent.MOUSE_MOVE:
        if (this.eventDispatcher != null) {
          s = new RoomObjectMouseEvent(
            RoomObjectMouseEvent.ROOM_OBJECT_MOUSE_MOVE,
            this.object,
            e.eventId,
            e.altKey,
            e.ctrlKey,
            e.shiftKey,
            e.buttonDown,
          );
          s.localX = e.localX;
          s.localY = e.localY;
          s.spriteOffsetX = e.spriteOffsetX;
          s.spriteOffsetY = e.spriteOffsetY;
          this.eventDispatcher?.dispatchEvent?.(s);
        }
        break;
      case FlashMouseEvent.ROLL_OVER:
        this.setVariableFxHolderHovered(true);
        if (!this._mouseOver) {
          if (this.eventDispatcher != null && a != null && a.indexOf("http") === 0) {
            this.eventDispatcher?.dispatchEvent?.(
              new RoomObjectRoomAdEvent(RoomObjectRoomAdEvent.ROOM_AD_TOOLTIP_SHOW, this.object),
            );
          }
          if (this.eventDispatcher != null) {
            s = new RoomObjectMouseEvent(
              RoomObjectMouseEvent.ROOM_OBJECT_MOUSE_ENTER,
              this.object,
              e.eventId,
              e.altKey,
              e.ctrlKey,
              e.shiftKey,
              e.buttonDown,
            );
            s.localX = e.localX;
            s.localY = e.localY;
            s.spriteOffsetX = e.spriteOffsetX;
            s.spriteOffsetY = e.spriteOffsetY;
            this.eventDispatcher?.dispatchEvent?.(s);
          }
          this._mouseOver = true;
        }
        break;
      case FlashMouseEvent.ROLL_OUT:
        this.setVariableFxHolderHovered(false);
        if (this._mouseOver) {
          if (this.eventDispatcher != null && a != null && a.indexOf("http") === 0) {
            this.eventDispatcher?.dispatchEvent?.(
              new RoomObjectRoomAdEvent(RoomObjectRoomAdEvent.ROOM_AD_TOOLTIP_HIDE, this.object),
            );
          }
          if (this.eventDispatcher != null) {
            s = new RoomObjectMouseEvent(
              RoomObjectMouseEvent.ROOM_OBJECT_MOUSE_LEAVE,
              this.object,
              e.eventId,
              e.altKey,
              e.ctrlKey,
              e.shiftKey,
              e.buttonDown,
            );
            s.localX = e.localX;
            s.localY = e.localY;
            s.spriteOffsetX = e.spriteOffsetX;
            s.spriteOffsetY = e.spriteOffsetY;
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
            e.eventId,
            e.altKey,
            e.ctrlKey,
            e.shiftKey,
            e.buttonDown,
          );
          s.localX = e.localX;
          s.localY = e.localY;
          s.spriteOffsetX = e.spriteOffsetX;
          s.spriteOffsetY = e.spriteOffsetY;
          this.eventDispatcher?.dispatchEvent?.(s);
        }
        if (this.eventDispatcher != null && a != null && a.indexOf("http") === 0) {
          this.eventDispatcher?.dispatchEvent?.(
            new RoomObjectRoomAdEvent(RoomObjectRoomAdEvent.ROOM_AD_TOOLTIP_HIDE, this.object),
          );
        }
        if (this.eventDispatcher != null && a != null) {
          this.handleAdClick(this.object.getId(), this.object.getType(), a);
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
              e.eventId,
              e.altKey,
              e.ctrlKey,
              e.shiftKey,
              e.buttonDown,
            ),
          );
        }
        break;
    }
  }
  useObject() {
    if (this.object == null) return;
    let e = this.object.getModel();
    if (e != null) {
      let t = this.getAdClickUrl(e);
      if (this.eventDispatcher != null && t != null && t.length > 0) {
        this.eventDispatcher?.dispatchEvent?.(
          new RoomObjectRoomAdEvent(RoomObjectRoomAdEvent.ROOM_AD_FURNI_DOUBLE_CLICK, this.object, void 0, t),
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
  processUpdateMessage(e) {
    if (e instanceof RoomObjectFurnitureTransparencyUpdateMessage) {
      this.getWiredEffectState().setTransparency(
        e.transparency,
        e.allowClickThrough,
        e.easingMode,
        e.initialize,
        this.getWiredEffectUpdateTime(),
        this.object.getModelController(),
      );
      return;
    }
    if (e instanceof RoomObjectFurnitureHighlightUpdateMessage) {
      this.getWiredEffectState().setHighlight(
        e.highlightType,
        e.strength,
        e.color,
        e.animationMode,
        e.easingMode,
        e.initialize,
        this.getWiredEffectUpdateTime(),
        this.object.getModelController(),
      );
      return;
    }
    if (this.processVariableFxStatusMessage(e)) return;
    let t = e instanceof RoomObjectDataUpdateMessage ? e : null;
    if (t != null) {
      this.applyDataUpdateMessage(t);
      return;
    }
    let r = e instanceof RoomObjectHeightUpdateMessage ? e : null;
    if (r != null) {
      this.handleHeightUpdateMessage(r);
      return;
    }
    let a = e instanceof RoomObjectItemDataUpdateMessage ? e : null;
    if (a != null) {
      this.handleItemDataUpdateMessage(a);
      return;
    }
    if (e?.dir != null && e.loc != null && this.object != null) {
      if (e instanceof RoomObjectMoveUpdateMessage) {
        if (e.dir != null) {
          this.object.setDirection(e.dir);
        }
      } else {
        let o = this.object.getDirection();
        let d = this.object.getLocation();
        if (
          o != null &&
          d != null &&
          o.x !== e.dir.x &&
          this._locationInitialized &&
          d.x === e.loc.x &&
          d.y === e.loc.y &&
          d.z === e.loc.z
        ) {
          this._bounceStep = 1;
          this._storedRotateMessage = new RoomObjectUpdateMessage(e.loc, e.dir);
          e = null;
        }
      }
      this._locationInitialized = true;
    }
    let s = e instanceof RoomObjectSelectedMessage ? e : null;
    if (this.contextMenu != null && s != null && this.eventDispatcher != null && this.object != null) {
      let o = s.selected
        ? RoomObjectWidgetRequestEvent.OPEN_FURNI_CONTEXT_MENU
        : RoomObjectWidgetRequestEvent.CLOSE_FURNI_CONTEXT_MENU;
      this.eventDispatcher?.dispatchEvent?.(new RoomObjectWidgetRequestEvent(o, this.object));
    }
    super.processUpdateMessage(e);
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
    let t = this.object;
    let r = t?.getModelController();
    t?.setState(e.state, 0);
    if (r != null) {
      e.data?.writeRoomObjectModel(r);
      if (!Number.isNaN(e.extra)) {
        r.setString(RoomObjectVariableEnum.FURNITURE_EXTRAS, String(e.extra));
        r.setNumber(RoomObjectVariableEnum.FURNITURE_EXTRA, e.extra);
      }
      r.setNumber(RoomObjectVariableEnum.FURNITURE_STATE_UPDATE_TIME, this.lastUpdateTime);
    }
  }
  handleHeightUpdateMessage(e) {
    this.object?.getModelController()?.setNumber(RoomObjectVariableEnum.FURNITURE_SIZE_Z, e.height);
  }
  handleItemDataUpdateMessage(e) {
    this.object?.getModelController()?.setString(RoomObjectVariableEnum.FURNITURE_ITEMDATA, e.itemData);
  }
};

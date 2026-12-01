var PetLogic = class PetLogic extends MovingObjectLogic {
  static {
    __name(this, "PetLogic");
  }
  _talkingEndTimestamp = 0;
  _gestureEndTimestamp = 0;
  _petExpressionEndTimestamp = 0;
  _selected = false;
  _reportedLocation = null;
  _roomData = null;
  _wiredEffectState = null;
  _debugMode = false;
  _debugPostureIndex = 0;
  _debugGestureIndex = 0;
  _headDirectionDelta = 0;
  _debugDirectionIndex = 0;
  _directions = [];
  getEventTypes() {
    return this.getAllEventTypes(super.getEventTypes(), [
      RoomObjectMouseEvent.ROOM_OBJECT_MOUSE_CLICK,
      RoomObjectMouseEvent.ROOM_OBJECT_MOUSE_ENTER,
      RoomObjectMouseEvent.ROOM_OBJECT_MOUSE_LEAVE,
      RoomObjectMoveEvent.POSITION_CHANGED,
    ]);
  }
  dispose() {
    this._wiredEffectState?.dispose();
    this._wiredEffectState = null;
    if (this._selected && this.object != null && this.eventDispatcher != null) {
      this.eventDispatcher.dispatchEvent?.(new RoomObjectMoveEvent(RoomObjectMoveEvent.OBJECT_REMOVED, this.object));
    }
    this._directions = [];
    super.dispose();
    this._reportedLocation = null;
    this._roomData = null;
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
  initialize(e) {
    super.initialize(e);
    this._directions = [];
    if (e == null || this.object == null) return;
    let t = ["id"];
    let r = e.child("model").child("directions").child("direction");
    for (let a of r.toArray())
      if (!(!(a instanceof Object) || !XMLValidator.checkRequiredAttributes(a, t))) {
        this._directions.push(Number.parseInt(String(a.attribute("id")), 10));
      }
    this._directions.sort((a, s) => a - s);
    this.object
      .getModelController()
      .setNumberArray(RoomObjectVariableEnum.PET_ALLOWED_DIRECTIONS, this._directions, true);
  }
  processUpdateMessage(e) {
    if (e == null || this.object == null) return;
    let t = this.object.getModelController();
    if (!this._debugMode) {
      super.processUpdateMessage(e);
      if (e instanceof RoomObjectFurnitureTransparencyUpdateMessage) {
        this.getWiredEffectState().setTransparency(
          e.transparency,
          e.allowClickThrough,
          e.easingMode,
          e.initialize,
          this.getWiredEffectUpdateTime(),
          t,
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
          t,
        );
        return;
      }
      if (this.processVariableFxStatusMessage(e)) return;
      if (e instanceof RoomObjectAvatarPostureUpdateMessage) {
        t.setString(RoomObjectVariableEnum.AVATAR_POSTURE, e.postureType);
        return;
      }
      if (e instanceof RoomObjectAvatarUpdateMessage) {
        t.setNumber(RoomObjectVariableEnum.HEAD_DIRECTION, e.dirHead);
        return;
      }
      if (e instanceof RoomObjectAvatarDirectionUpdateMessage) {
        t.setNumber(RoomObjectVariableEnum.HEAD_DIRECTION, e.dirHead);
        return;
      }
      if (e instanceof RoomObjectAvatarChatUpdateMessage) {
        t.setNumber(RoomObjectVariableEnum.AVATAR_TALK, 1);
        this._talkingEndTimestamp = getTimer() + e.numberOfWords * 1e3;
        return;
      }
      if (e instanceof RoomObjectAvatarPetGestureUpdateMessage) {
        t.setString(RoomObjectVariableEnum.AVATAR_GESTURE, e.gesture);
        this._gestureEndTimestamp = getTimer() + 3e3;
        return;
      }
      if (e instanceof RoomObjectAvatarSleepUpdateMessage) {
        t.setNumber(RoomObjectVariableEnum.AVATAR_SLEEP, Number(e.isSleeping));
        return;
      }
    }
    if (e instanceof RoomObjectAvatarSelectedMessage) {
      this._selected = e.selected;
      this._reportedLocation = null;
      return;
    }
    if (e instanceof RoomObjectAvatarExperienceUpdateMessage) {
      t.setNumber(RoomObjectVariableEnum.AVATAR_EXPERIENCE_TIMESTAMP, getTimer());
      t.setNumber(RoomObjectVariableEnum.AVATAR_GAINED_EXPERIENCE, e.gainedExperience);
      return;
    }
    if (e instanceof RoomObjectAvatarFigureUpdateMessage) {
      let r = new PetFigureData(e.figure);
      t.setString(RoomObjectVariableEnum.AVATAR_FIGURE, e.figure);
      t.setString(RoomObjectVariableEnum.PET_RACE, e.race ?? "");
      t.setNumber(RoomObjectVariableEnum.PET_PALETTE_INDEX, r.paletteId);
      t.setNumber(RoomObjectVariableEnum.PET_COLOR, r.color);
      t.setNumber(RoomObjectVariableEnum.PET_TYPE, r.typeId);
      t.setNumberArray(RoomObjectVariableEnum.PET_CUSTOM_LAYER_IDS, r.customLayerIds);
      t.setNumberArray(RoomObjectVariableEnum.PET_CUSTOM_PART_IDS, r.customPartIds);
      t.setNumberArray(RoomObjectVariableEnum.PET_CUSTOM_PALETTE_IDS, r.customPaletteIds);
      t.setNumber(RoomObjectVariableEnum.PET_IS_RIDING, e.isRiding ? 1 : 0);
    }
  }
  mouseEvent(e, t) {
    if (this.object == null) return;
    let r = this.object.getModelController();
    let a = null;
    switch (e.type) {
      case FlashMouseEvent.CLICK:
        a = RoomObjectMouseEvent.ROOM_OBJECT_MOUSE_CLICK;
        if (this._debugMode) {
          this.debugMouseEvent(e);
        }
        break;
      case FlashMouseEvent.ROLL_OVER:
        this.setVariableFxHolderHovered(true);
        a = RoomObjectMouseEvent.ROOM_OBJECT_MOUSE_ENTER;
        break;
      case FlashMouseEvent.ROLL_OUT:
        this.setVariableFxHolderHovered(false);
        a = RoomObjectMouseEvent.ROOM_OBJECT_MOUSE_LEAVE;
        break;
      case FlashMouseEvent.DOUBLE_CLICK:
        break;
      case FlashMouseEvent.MOUSE_DOWN:
        if (!this._debugMode) {
          if (
            r.getNumber(RoomObjectVariableEnum.PET_TYPE) === PetTypeEnum.MONSTERPLANT &&
            this.eventDispatcher != null
          ) {
            this.eventDispatcher.dispatchEvent?.(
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
        }
        break;
    }
    if (a != null && this.eventDispatcher != null) {
      this.eventDispatcher.dispatchEvent?.(
        new RoomObjectMouseEvent(a, this.object, e.eventId, e.altKey, e.ctrlKey, e.shiftKey, e.buttonDown),
      );
    }
  }
  update(e) {
    super.update(e);
    this._wiredEffectState?.update(e, this.object.getModelController());
    if (this._selected && this.object != null && this.eventDispatcher != null) {
      let r = this.object.getLocation();
      if (
        r != null &&
        (this._reportedLocation == null ||
          this._reportedLocation.x !== r.x ||
          this._reportedLocation.y !== r.y ||
          this._reportedLocation.z !== r.z)
      ) {
        if (this._reportedLocation == null) {
          this._reportedLocation = new Vector3d();
        }
        this._reportedLocation.assign(r);
        this.eventDispatcher.dispatchEvent?.(
          new RoomObjectMoveEvent(RoomObjectMoveEvent.POSITION_CHANGED, this.object),
        );
      }
    }
    let t = this.object?.getModelController();
    if (t != null) {
      this.updateActions(e, t);
    }
  }
  debugMouseEvent(e) {
    if (this.object == null) return;
    let t = this.object.getModelController();
    let r;
    if (!e.altKey && !e.ctrlKey) {
      r = this._directions[this._debugDirectionIndex] ?? 0;
      this.object.setDirection(new Vector3d(r));
      t.setNumber(RoomObjectVariableEnum.HEAD_DIRECTION, r + this._headDirectionDelta);
      this._debugDirectionIndex++;
      if (this._debugDirectionIndex === this._directions.length) {
        this._debugDirectionIndex = 0;
      }
    } else {
      if (e.altKey && !e.ctrlKey) {
        this._debugPostureIndex++;
        t.setNumber(RoomObjectVariableEnum.AVATAR_POSTURE, this._debugPostureIndex);
        t.setNumber(RoomObjectVariableEnum.AVATAR_GESTURE, Number.NaN);
      } else {
        if (e.ctrlKey && !e.altKey) {
          this._debugGestureIndex++;
          t.setNumber(RoomObjectVariableEnum.AVATAR_GESTURE, this._debugGestureIndex);
        } else {
          this._headDirectionDelta += 45;
          if (this._headDirectionDelta > 45) {
            this._headDirectionDelta = -45;
          }
          r = this.object.getDirection()?.x ?? 0;
          t.setNumber(RoomObjectVariableEnum.HEAD_DIRECTION, r + this._headDirectionDelta);
        }
      }
    }
  }
  updateActions(e, t) {
    if (this._gestureEndTimestamp > 0 && e > this._gestureEndTimestamp) {
      t.setString(RoomObjectVariableEnum.AVATAR_GESTURE, "");
      this._gestureEndTimestamp = 0;
    }
    if (this._talkingEndTimestamp > 0 && e > this._talkingEndTimestamp) {
      t.setNumber(RoomObjectVariableEnum.AVATAR_TALK, 0);
      this._talkingEndTimestamp = 0;
    }
    if (this._petExpressionEndTimestamp > 0 && e > this._petExpressionEndTimestamp) {
      t.setNumber(RoomObjectVariableEnum.AVATAR_EXPRESSION, 0);
      this._petExpressionEndTimestamp = 0;
    }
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
  transferStateFrom(e) {
    super.transferStateFrom(e);
    !(!(e instanceof PetLogic) || e === this) &&
      (this._wiredEffectState?.dispose(), (this._wiredEffectState = e._wiredEffectState), (e._wiredEffectState = null));
  }
};

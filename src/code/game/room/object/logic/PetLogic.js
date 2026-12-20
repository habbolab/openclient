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
  set roomData(roomData) {
    this._roomData = roomData;
  }
  get roomData() {
    return this._roomData;
  }
  get variableFxLogicManager() {
    return this._roomData == null ? null : this._roomData.variableFxLogicManager;
  }
  initialize(xml) {
    super.initialize(xml);
    this._directions = [];
    if (xml == null || this.object == null) return;
    let requiredAttributes = ["id"];
    let directionNodes = xml.child("model").child("directions").child("direction");
    for (let directionNode of directionNodes.toArray())
      if (!(
        !(directionNode instanceof Object) || !XMLValidator.checkRequiredAttributes(directionNode, requiredAttributes)
      )) {
        this._directions.push(Number.parseInt(String(directionNode.attribute("id")), 10));
      }
    this._directions.sort((directionA, directionB) => directionA - directionB);
    this.object
      .getModelController()
      .setNumberArray(RoomObjectVariableEnum.PET_ALLOWED_DIRECTIONS, this._directions, true);
  }
  processUpdateMessage(roomObjectUpdateMessage) {
    if (roomObjectUpdateMessage == null || this.object == null) return;
    let modelController = this.object.getModelController();
    if (!this._debugMode) {
      super.processUpdateMessage(roomObjectUpdateMessage);
      if (roomObjectUpdateMessage instanceof RoomObjectFurnitureTransparencyUpdateMessage) {
        this.getWiredEffectState().setTransparency(
          roomObjectUpdateMessage.transparency,
          roomObjectUpdateMessage.allowClickThrough,
          roomObjectUpdateMessage.easingMode,
          roomObjectUpdateMessage.initialize,
          this.getWiredEffectUpdateTime(),
          modelController,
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
          modelController,
        );
        return;
      }
      if (this.processVariableFxStatusMessage(roomObjectUpdateMessage)) return;
      if (roomObjectUpdateMessage instanceof RoomObjectAvatarPostureUpdateMessage) {
        modelController.setString(RoomObjectVariableEnum.AVATAR_POSTURE, roomObjectUpdateMessage.postureType);
        return;
      }
      if (roomObjectUpdateMessage instanceof RoomObjectAvatarUpdateMessage) {
        modelController.setNumber(RoomObjectVariableEnum.HEAD_DIRECTION, roomObjectUpdateMessage.dirHead);
        return;
      }
      if (roomObjectUpdateMessage instanceof RoomObjectAvatarDirectionUpdateMessage) {
        modelController.setNumber(RoomObjectVariableEnum.HEAD_DIRECTION, roomObjectUpdateMessage.dirHead);
        return;
      }
      if (roomObjectUpdateMessage instanceof RoomObjectAvatarChatUpdateMessage) {
        modelController.setNumber(RoomObjectVariableEnum.AVATAR_TALK, 1);
        this._talkingEndTimestamp = getTimer() + roomObjectUpdateMessage.numberOfWords * 1e3;
        return;
      }
      if (roomObjectUpdateMessage instanceof RoomObjectAvatarPetGestureUpdateMessage) {
        modelController.setString(RoomObjectVariableEnum.AVATAR_GESTURE, roomObjectUpdateMessage.gesture);
        this._gestureEndTimestamp = getTimer() + 3e3;
        return;
      }
      if (roomObjectUpdateMessage instanceof RoomObjectAvatarSleepUpdateMessage) {
        modelController.setNumber(RoomObjectVariableEnum.AVATAR_SLEEP, Number(roomObjectUpdateMessage.isSleeping));
        return;
      }
    }
    if (roomObjectUpdateMessage instanceof RoomObjectAvatarSelectedMessage) {
      this._selected = roomObjectUpdateMessage.selected;
      this._reportedLocation = null;
      return;
    }
    if (roomObjectUpdateMessage instanceof RoomObjectAvatarExperienceUpdateMessage) {
      modelController.setNumber(RoomObjectVariableEnum.AVATAR_EXPERIENCE_TIMESTAMP, getTimer());
      modelController.setNumber(
        RoomObjectVariableEnum.AVATAR_GAINED_EXPERIENCE,
        roomObjectUpdateMessage.gainedExperience,
      );
      return;
    }
    if (roomObjectUpdateMessage instanceof RoomObjectAvatarFigureUpdateMessage) {
      let petFigureData = new PetFigureData(roomObjectUpdateMessage.figure);
      modelController.setString(RoomObjectVariableEnum.AVATAR_FIGURE, roomObjectUpdateMessage.figure);
      modelController.setString(RoomObjectVariableEnum.PET_RACE, roomObjectUpdateMessage.race ?? "");
      modelController.setNumber(RoomObjectVariableEnum.PET_PALETTE_INDEX, petFigureData.paletteId);
      modelController.setNumber(RoomObjectVariableEnum.PET_COLOR, petFigureData.color);
      modelController.setNumber(RoomObjectVariableEnum.PET_TYPE, petFigureData.typeId);
      modelController.setNumberArray(RoomObjectVariableEnum.PET_CUSTOM_LAYER_IDS, petFigureData.customLayerIds);
      modelController.setNumberArray(RoomObjectVariableEnum.PET_CUSTOM_PART_IDS, petFigureData.customPartIds);
      modelController.setNumberArray(RoomObjectVariableEnum.PET_CUSTOM_PALETTE_IDS, petFigureData.customPaletteIds);
      modelController.setNumber(RoomObjectVariableEnum.PET_IS_RIDING, roomObjectUpdateMessage.isRiding ? 1 : 0);
    }
  }
  mouseEvent(roomSpriteMouseEvent, roomGeometry) {
    if (this.object == null) return;
    let modelController = this.object.getModelController();
    let mouseEventType = null;
    switch (roomSpriteMouseEvent.type) {
      case FlashMouseEvent.CLICK:
        mouseEventType = RoomObjectMouseEvent.ROOM_OBJECT_MOUSE_CLICK;
        if (this._debugMode) {
          this.debugMouseEvent(roomSpriteMouseEvent);
        }
        break;
      case FlashMouseEvent.ROLL_OVER:
        this.setVariableFxHolderHovered(true);
        mouseEventType = RoomObjectMouseEvent.ROOM_OBJECT_MOUSE_ENTER;
        break;
      case FlashMouseEvent.ROLL_OUT:
        this.setVariableFxHolderHovered(false);
        mouseEventType = RoomObjectMouseEvent.ROOM_OBJECT_MOUSE_LEAVE;
        break;
      case FlashMouseEvent.DOUBLE_CLICK:
        break;
      case FlashMouseEvent.MOUSE_DOWN:
        if (!this._debugMode) {
          if (
            modelController.getNumber(RoomObjectVariableEnum.PET_TYPE) === PetTypeEnum.MONSTERPLANT &&
            this.eventDispatcher != null
          ) {
            this.eventDispatcher.dispatchEvent?.(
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
        }
        break;
    }
    if (mouseEventType != null && this.eventDispatcher != null) {
      this.eventDispatcher.dispatchEvent?.(
        new RoomObjectMouseEvent(
          mouseEventType,
          this.object,
          roomSpriteMouseEvent.eventId,
          roomSpriteMouseEvent.altKey,
          roomSpriteMouseEvent.ctrlKey,
          roomSpriteMouseEvent.shiftKey,
          roomSpriteMouseEvent.buttonDown,
        ),
      );
    }
  }
  update(time) {
    super.update(time);
    this._wiredEffectState?.update(time, this.object.getModelController());
    if (this._selected && this.object != null && this.eventDispatcher != null) {
      let location = this.object.getLocation();
      if (
        location != null &&
        (this._reportedLocation == null ||
          this._reportedLocation.x !== location.x ||
          this._reportedLocation.y !== location.y ||
          this._reportedLocation.z !== location.z)
      ) {
        if (this._reportedLocation == null) {
          this._reportedLocation = new Vector3d();
        }
        this._reportedLocation.assign(location);
        this.eventDispatcher.dispatchEvent?.(
          new RoomObjectMoveEvent(RoomObjectMoveEvent.POSITION_CHANGED, this.object),
        );
      }
    }
    let modelController = this.object?.getModelController();
    if (modelController != null) {
      this.updateActions(time, modelController);
    }
  }
  debugMouseEvent(roomSpriteMouseEvent) {
    if (this.object == null) return;
    let modelController = this.object.getModelController();
    let direction;
    if (!roomSpriteMouseEvent.altKey && !roomSpriteMouseEvent.ctrlKey) {
      direction = this._directions[this._debugDirectionIndex] ?? 0;
      this.object.setDirection(new Vector3d(direction));
      modelController.setNumber(RoomObjectVariableEnum.HEAD_DIRECTION, direction + this._headDirectionDelta);
      this._debugDirectionIndex++;
      if (this._debugDirectionIndex === this._directions.length) {
        this._debugDirectionIndex = 0;
      }
    } else {
      if (roomSpriteMouseEvent.altKey && !roomSpriteMouseEvent.ctrlKey) {
        this._debugPostureIndex++;
        modelController.setNumber(RoomObjectVariableEnum.AVATAR_POSTURE, this._debugPostureIndex);
        modelController.setNumber(RoomObjectVariableEnum.AVATAR_GESTURE, Number.NaN);
      } else {
        if (roomSpriteMouseEvent.ctrlKey && !roomSpriteMouseEvent.altKey) {
          this._debugGestureIndex++;
          modelController.setNumber(RoomObjectVariableEnum.AVATAR_GESTURE, this._debugGestureIndex);
        } else {
          this._headDirectionDelta += 45;
          if (this._headDirectionDelta > 45) {
            this._headDirectionDelta = -45;
          }
          direction = this.object.getDirection()?.x ?? 0;
          modelController.setNumber(RoomObjectVariableEnum.HEAD_DIRECTION, direction + this._headDirectionDelta);
        }
      }
    }
  }
  updateActions(time, roomObjectModelController) {
    if (this._gestureEndTimestamp > 0 && time > this._gestureEndTimestamp) {
      roomObjectModelController.setString(RoomObjectVariableEnum.AVATAR_GESTURE, "");
      this._gestureEndTimestamp = 0;
    }
    if (this._talkingEndTimestamp > 0 && time > this._talkingEndTimestamp) {
      roomObjectModelController.setNumber(RoomObjectVariableEnum.AVATAR_TALK, 0);
      this._talkingEndTimestamp = 0;
    }
    if (this._petExpressionEndTimestamp > 0 && time > this._petExpressionEndTimestamp) {
      roomObjectModelController.setNumber(RoomObjectVariableEnum.AVATAR_EXPRESSION, 0);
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
  transferStateFrom(roomObjectEventHandler) {
    super.transferStateFrom(roomObjectEventHandler);
    !(!(roomObjectEventHandler instanceof PetLogic) || roomObjectEventHandler === this) &&
      (this._wiredEffectState?.dispose(),
      (this._wiredEffectState = roomObjectEventHandler._wiredEffectState),
      (roomObjectEventHandler._wiredEffectState = null));
  }
};

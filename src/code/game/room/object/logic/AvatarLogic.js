var AvatarLogic = class AvatarLogic extends MovingObjectLogic {
  static {
    __name(this, "AvatarLogic");
  }
  static WARP_DISTANCE_THRESHOLD = 1.5;
  static EFFECT_TYPE_SPLASH = 28;
  static EFFECT_TYPE_SWIM = 29;
  static EFFECT_TYPE_SPLASH_DARK = 184;
  static EFFECT_TYPE_SWIM_DARK = 185;
  static EFFECT_SPLASH_LENGTH = 500;
  static CARRY_ITEM_NULL = 0;
  static CARRY_ITEM_LAST_CONSUMABLE = 999;
  static CARRY_ITEM_EMPTY_HAND = 999999999;
  static CARRY_ITEM_DELAY_BEFORE_USE = 5e3;
  static CARRY_ITEM_EMPTY_HAND_ANIMATION_LENGTH = 1500;
  static SPINNING_DUCK_HABBICON_NAME = "duck_spinning";
  static HABBICON_SPIN_DURATION_MS = 3200;
  static HABBICON_SPIN_STEP_MS = 100;
  static HABBICON_SPIN_STEP_DEGREES = -45;
  _selected = false;
  _reportedLocation = null;
  _effectChangeTimestamp = 0;
  _pendingEffect = 0;
  _talkingEndTimestamp = 0;
  _talkingPauseEndTimestamp = 0;
  _talkingPauseStartTimestamp = 0;
  _expressionEndTimestamp = 0;
  _gestureEndTimestamp = 0;
  _signEndTimestamp = 0;
  _carryObjectStartTimestamp = 0;
  _carryObjectEndTimestamp = 0;
  _allowUseCarryObject = false;
  _blinkEndTimestamp = 0;
  _nextBlinkTimestamp = 0;
  _numberValueEndTimestamp = 0;
  _habbiconEndTimestamp = 0;
  _habbiconSpinStartTimestamp = 0;
  _habbiconSpinEndTimestamp = 0;
  _habbiconSpinOffset = 0;
  _roomData = null;
  _wiredEffectState = null;
  constructor() {
    super();
    this._nextBlinkTimestamp = getTimer() + this.getBlinkInterval();
  }
  getEventTypes() {
    return this.getAllEventTypes(super.getEventTypes(), [
      RoomObjectMouseEvent.ROOM_OBJECT_MOUSE_CLICK,
      RoomObjectMoveEvent.POSITION_CHANGED,
      RoomObjectMouseEvent.ROOM_OBJECT_MOUSE_ENTER,
      RoomObjectMouseEvent.ROOM_OBJECT_MOUSE_LEAVE,
      RoomObjectFurnitureActionEvent.CURSOR_REQUEST_BUTTON,
      RoomObjectFurnitureActionEvent.CURSOR_REQUEST_ARROW,
    ]);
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
  dispose() {
    this._wiredEffectState?.dispose();
    this._wiredEffectState = null;
    if (this._selected && this.object != null && this.eventDispatcher != null) {
      this.eventDispatcher.dispatchEvent?.(new RoomObjectMoveEvent(RoomObjectMoveEvent.OBJECT_REMOVED, this.object));
    }
    super.dispose();
    this._reportedLocation = null;
    this._roomData = null;
  }
  processUpdateMessage(roomObjectUpdateMessage) {
    if (roomObjectUpdateMessage == null || this.object == null) return;
    super.processUpdateMessage(roomObjectUpdateMessage);
    let modelController = this.object.getModelController();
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
    if (!this.processVariableFxStatusMessage(roomObjectUpdateMessage)) {
      if (roomObjectUpdateMessage instanceof RoomObjectAvatarPostureUpdateMessage) {
        modelController.setString(RoomObjectVariableEnum.AVATAR_POSTURE, roomObjectUpdateMessage.postureType);
        modelController.setString(RoomObjectVariableEnum.AVATAR_POSTURE_PARAMETER, roomObjectUpdateMessage.parameter);
        return;
      }
      if (roomObjectUpdateMessage instanceof RoomObjectAvatarChatUpdateMessage) {
        modelController.setNumber(RoomObjectVariableEnum.AVATAR_TALK, 1);
        this._talkingEndTimestamp = getTimer() + roomObjectUpdateMessage.numberOfWords * 1e3;
        return;
      }
      if (roomObjectUpdateMessage instanceof RoomObjectAvatarTypingUpdateMessage) {
        modelController.setNumber(RoomObjectVariableEnum.AVATAR_IS_TYPING, Number(roomObjectUpdateMessage.isTyping));
        return;
      }
      if (roomObjectUpdateMessage instanceof RoomObjectAvatarMutedUpdateMessage) {
        modelController.setNumber(RoomObjectVariableEnum.AVATAR_IS_MUTED, Number(roomObjectUpdateMessage.isMuted));
        return;
      }
      if (roomObjectUpdateMessage instanceof RoomObjectAvatarPlayingGameMessage) {
        modelController.setNumber(
          RoomObjectVariableEnum.AVATAR_IS_PLAYING_GAME,
          Number(roomObjectUpdateMessage.isPlayingGame),
        );
        return;
      }
      if (roomObjectUpdateMessage instanceof RoomObjectAvatarUpdateMessage) {
        modelController.setNumber(RoomObjectVariableEnum.HEAD_DIRECTION, roomObjectUpdateMessage.dirHead);
        modelController.setNumber(
          RoomObjectVariableEnum.AVATAR_CAN_STAND_UP,
          Number(roomObjectUpdateMessage.canStandUp),
        );
        modelController.setNumber(RoomObjectVariableEnum.AVATAR_VERTICAL_OFFSET, roomObjectUpdateMessage.baseY);
        if (!Number.isNaN(roomObjectUpdateMessage.jumpingPower)) {
          modelController.setNumber(RoomObjectVariableEnum.AVATAR_JUMPING_POWER, roomObjectUpdateMessage.jumpingPower);
        }
        return;
      }
      if (roomObjectUpdateMessage instanceof RoomObjectAvatarDirectionUpdateMessage) {
        modelController.setNumber(RoomObjectVariableEnum.HEAD_DIRECTION, roomObjectUpdateMessage.dirHead);
        return;
      }
      if (roomObjectUpdateMessage instanceof RoomObjectAvatarGestureUpdateMessage) {
        modelController.setNumber(RoomObjectVariableEnum.AVATAR_GESTURE, roomObjectUpdateMessage.gesture);
        this._gestureEndTimestamp = getTimer() + 3e3;
        return;
      }
      if (roomObjectUpdateMessage instanceof RoomObjectAvatarExpressionUpdateMessage) {
        modelController.setNumber(RoomObjectVariableEnum.AVATAR_EXPRESSION, roomObjectUpdateMessage.expressionType);
        this._expressionEndTimestamp = AvatarAction.getExpressionTime(
          modelController.getNumber(RoomObjectVariableEnum.AVATAR_EXPRESSION),
        );
        if (this._expressionEndTimestamp > -1) {
          this._expressionEndTimestamp += getTimer();
        }
        return;
      }
      if (roomObjectUpdateMessage instanceof RoomObjectAvatarDanceUpdateMessage) {
        modelController.setNumber(RoomObjectVariableEnum.AVATAR_DANCE, roomObjectUpdateMessage.danceStyle);
        return;
      }
      if (roomObjectUpdateMessage instanceof RoomObjectAvatarSleepUpdateMessage) {
        modelController.setNumber(RoomObjectVariableEnum.AVATAR_SLEEP, Number(roomObjectUpdateMessage.isSleeping));
        return;
      }
      if (roomObjectUpdateMessage instanceof RoomObjectAvatarPlayerValueUpdateMessage) {
        modelController.setNumber(RoomObjectVariableEnum.AVATAR_NUMBER_VALUE, roomObjectUpdateMessage.value);
        this._numberValueEndTimestamp = getTimer() + 3e3;
        return;
      }
      if (roomObjectUpdateMessage instanceof RoomObjectAvatarHabbiconUpdateMessage) {
        let timer = getTimer();
        modelController.setNumber(RoomObjectVariableEnum.AVATAR_HABBICON, roomObjectUpdateMessage.habbiconId);
        modelController.setNumber(RoomObjectVariableEnum.AVATAR_HABBICON_TRIGGER_SEQUENCE, timer);
        this._habbiconEndTimestamp = timer + 6e3;
        this.updateHabbiconSpinForHabbicon(roomObjectUpdateMessage.habbiconId, timer, modelController);
        return;
      }
      if (roomObjectUpdateMessage instanceof RoomObjectAvatarEffectUpdateMessage) {
        this.updateEffect(roomObjectUpdateMessage.effect, roomObjectUpdateMessage.delayMilliSeconds, modelController);
        return;
      }
      if (roomObjectUpdateMessage instanceof RoomObjectAvatarCarryObjectUpdateMessage) {
        modelController.setNumber(RoomObjectVariableEnum.AVATAR_CARRY_OBJECT, roomObjectUpdateMessage.itemType);
        modelController.setNumber(RoomObjectVariableEnum.AVATAR_USE_OBJECT, 0);
        this._carryObjectStartTimestamp = getTimer();
        if (roomObjectUpdateMessage.itemType < AvatarLogic.CARRY_ITEM_EMPTY_HAND) {
          this._carryObjectEndTimestamp = 0;
          this._allowUseCarryObject = roomObjectUpdateMessage.itemType <= AvatarLogic.CARRY_ITEM_LAST_CONSUMABLE;
        } else {
          this._carryObjectEndTimestamp =
            this._carryObjectStartTimestamp + AvatarLogic.CARRY_ITEM_EMPTY_HAND_ANIMATION_LENGTH;
          this._allowUseCarryObject = false;
        }
        return;
      }
      if (roomObjectUpdateMessage instanceof RoomObjectAvatarUseObjectUpdateMessage) {
        modelController.setNumber(RoomObjectVariableEnum.AVATAR_USE_OBJECT, roomObjectUpdateMessage.itemType);
        return;
      }
      if (roomObjectUpdateMessage instanceof RoomObjectAvatarSignUpdateMessage) {
        modelController.setNumber(RoomObjectVariableEnum.AVATAR_SIGN, roomObjectUpdateMessage.signType);
        this._signEndTimestamp = getTimer() + 5e3;
        return;
      }
      if (roomObjectUpdateMessage instanceof RoomObjectAvatarFlatControlUpdateMessage) {
        let flatControl = Number.parseInt(roomObjectUpdateMessage.rawData, 10);
        if (!Number.isNaN(flatControl) && flatControl >= 0 && flatControl <= 5) {
          modelController.setNumber(RoomObjectVariableEnum.AVATAR_FLAT_CONTROL, flatControl);
        } else {
          modelController.setNumber(RoomObjectVariableEnum.AVATAR_FLAT_CONTROL, 0);
        }
        return;
      }
      if (roomObjectUpdateMessage instanceof RoomObjectAvatarFigureUpdateMessage) {
        let string = modelController.getString(RoomObjectVariableEnum.AVATAR_FIGURE);
        let figure = roomObjectUpdateMessage.figure;
        if (string != null && string.indexOf(".bds-") !== -1) {
          figure += string.substring(string.indexOf(".bds-"));
        }
        modelController.setString(RoomObjectVariableEnum.AVATAR_FIGURE, figure);
        modelController.setString(RoomObjectVariableEnum.AVATAR_GENDER, roomObjectUpdateMessage.gender ?? "");
        return;
      }
      if (roomObjectUpdateMessage instanceof RoomObjectAvatarBlockedUpdateMessage) {
        modelController.setNumber(RoomObjectVariableEnum.AVATAR_BLOCKED, roomObjectUpdateMessage.isBlocked ? 1 : 0);
        return;
      }
      if (roomObjectUpdateMessage instanceof RoomObjectAvatarSelectedMessage) {
        this._selected = roomObjectUpdateMessage.selected;
        this._reportedLocation = null;
        return;
      }
      if (roomObjectUpdateMessage instanceof RoomObjectAvatarGuideStatusUpdateMessage) {
        modelController.setNumber(RoomObjectVariableEnum.AVATAR_GUIDE_STATUS, roomObjectUpdateMessage.guideStatus);
        return;
      }
      if (roomObjectUpdateMessage instanceof RoomObjectAvatarOwnMessage) {
        modelController.setNumber(RoomObjectVariableEnum.AVATAR_OWN_USER, 1);
      }
    }
  }
  mouseEvent(roomSpriteMouseEvent, roomGeometry) {
    if (this.object == null) return;
    let modelController = this.object.getModelController();
    let mouseEventType = null;
    switch (roomSpriteMouseEvent.type) {
      case FlashMouseEvent.CLICK:
        mouseEventType = RoomObjectMouseEvent.ROOM_OBJECT_MOUSE_CLICK;
        break;
      case FlashMouseEvent.ROLL_OVER:
        mouseEventType = RoomObjectMouseEvent.ROOM_OBJECT_MOUSE_ENTER;
        this.setAvatarHovered(true);
        modelController?.setNumber(RoomObjectVariableEnum.AVATAR_MOUSE_HIGHLIGHT, 1);
        this.eventDispatcher?.dispatchEvent?.(
          new RoomObjectFurnitureActionEvent(RoomObjectFurnitureActionEvent.CURSOR_REQUEST_BUTTON, this.object),
        );
        break;
      case FlashMouseEvent.ROLL_OUT:
        this.setAvatarHovered(false);
        modelController?.setNumber(RoomObjectVariableEnum.AVATAR_MOUSE_HIGHLIGHT, 0);
        mouseEventType = RoomObjectMouseEvent.ROOM_OBJECT_MOUSE_LEAVE;
        this.eventDispatcher?.dispatchEvent?.(
          new RoomObjectFurnitureActionEvent(RoomObjectFurnitureActionEvent.CURSOR_REQUEST_ARROW, this.object),
        );
        break;
      case FlashMouseEvent.MOUSE_DOWN:
        if (this.object.getType() === RoomObjectUserTypes.RENTABLE_BOT) {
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
  getCurveStrength(roomObjectMoveUpdateMessage) {
    if (this.object == null) return super.getCurveStrength(roomObjectMoveUpdateMessage);
    if (roomObjectMoveUpdateMessage instanceof RoomObjectAvatarUpdateMessage)
      return roomObjectMoveUpdateMessage.jumpingPower;
    let modelController = this.object.getModelController();
    return modelController.hasNumber(RoomObjectVariableEnum.AVATAR_JUMPING_POWER)
      ? modelController.getNumber(RoomObjectVariableEnum.AVATAR_JUMPING_POWER)
      : super.getCurveStrength(roomObjectMoveUpdateMessage);
  }
  updateEffect(pendingEffect, delayMilliSeconds, roomObjectModelController) {
    let number = roomObjectModelController.getNumber(RoomObjectVariableEnum.AVATAR_EFFECT);
    if (pendingEffect === AvatarLogic.EFFECT_TYPE_SPLASH) {
      this._effectChangeTimestamp = getTimer() + AvatarLogic.EFFECT_SPLASH_LENGTH;
      this._pendingEffect = AvatarLogic.EFFECT_TYPE_SWIM;
    } else if (pendingEffect === AvatarLogic.EFFECT_TYPE_SPLASH_DARK) {
      this._effectChangeTimestamp = getTimer() + AvatarLogic.EFFECT_SPLASH_LENGTH;
      this._pendingEffect = AvatarLogic.EFFECT_TYPE_SWIM_DARK;
    } else if (number === AvatarLogic.EFFECT_TYPE_SWIM) {
      this._effectChangeTimestamp = getTimer() + AvatarLogic.EFFECT_SPLASH_LENGTH;
      this._pendingEffect = pendingEffect;
      pendingEffect = AvatarLogic.EFFECT_TYPE_SPLASH;
    } else if (number === AvatarLogic.EFFECT_TYPE_SWIM_DARK) {
      this._effectChangeTimestamp = getTimer() + AvatarLogic.EFFECT_SPLASH_LENGTH;
      this._pendingEffect = pendingEffect;
      pendingEffect = AvatarLogic.EFFECT_TYPE_SPLASH_DARK;
    } else if (delayMilliSeconds === 0) this._effectChangeTimestamp = 0;
    else {
      this._effectChangeTimestamp = getTimer() + delayMilliSeconds;
      this._pendingEffect = pendingEffect;
      return;
    }
    roomObjectModelController.setNumber(RoomObjectVariableEnum.AVATAR_EFFECT, pendingEffect);
  }
  updateActions(time, roomObjectModelController) {
    if (this._talkingEndTimestamp > 0) {
      if (time > this._talkingEndTimestamp) {
        roomObjectModelController.setNumber(RoomObjectVariableEnum.AVATAR_TALK, 0);
        this._talkingEndTimestamp = 0;
        this._talkingPauseStartTimestamp = 0;
        this._talkingPauseEndTimestamp = 0;
      } else {
        if (this._talkingPauseEndTimestamp === 0 && this._talkingPauseStartTimestamp === 0) {
          this._talkingPauseStartTimestamp = time + this.getTalkingPauseInterval();
          this._talkingPauseEndTimestamp = this._talkingPauseStartTimestamp + this.getTalkingPauseLength();
        } else {
          if (this._talkingPauseStartTimestamp > 0 && time > this._talkingPauseStartTimestamp) {
            roomObjectModelController.setNumber(RoomObjectVariableEnum.AVATAR_TALK, 0);
            this._talkingPauseStartTimestamp = 0;
          } else {
            if (this._talkingPauseEndTimestamp > 0 && time > this._talkingPauseEndTimestamp) {
              roomObjectModelController.setNumber(RoomObjectVariableEnum.AVATAR_TALK, 1);
              this._talkingPauseEndTimestamp = 0;
            }
          }
        }
      }
    }
    if (this._expressionEndTimestamp > 0 && time > this._expressionEndTimestamp) {
      roomObjectModelController.setNumber(RoomObjectVariableEnum.AVATAR_EXPRESSION, 0);
      this._expressionEndTimestamp = 0;
    }
    if (this._gestureEndTimestamp > 0 && time > this._gestureEndTimestamp) {
      roomObjectModelController.setNumber(RoomObjectVariableEnum.AVATAR_GESTURE, 0);
      this._gestureEndTimestamp = 0;
    }
    if (this._signEndTimestamp > 0 && time > this._signEndTimestamp) {
      roomObjectModelController.setNumber(RoomObjectVariableEnum.AVATAR_SIGN, -1);
      this._signEndTimestamp = 0;
    }
    if (this._carryObjectEndTimestamp > 0 && time > this._carryObjectEndTimestamp) {
      roomObjectModelController.setNumber(RoomObjectVariableEnum.AVATAR_CARRY_OBJECT, AvatarLogic.CARRY_ITEM_NULL);
      roomObjectModelController.setNumber(RoomObjectVariableEnum.AVATAR_USE_OBJECT, 0);
      this._carryObjectStartTimestamp = 0;
      this._carryObjectEndTimestamp = 0;
      this._allowUseCarryObject = false;
    }
    if (this._allowUseCarryObject && time - this._carryObjectStartTimestamp > AvatarLogic.CARRY_ITEM_DELAY_BEFORE_USE) {
      roomObjectModelController.setNumber(
        RoomObjectVariableEnum.AVATAR_USE_OBJECT,
        (time - this._carryObjectStartTimestamp) % 1e4 < 1e3 ? 1 : 0,
      );
    }
    if (time > this._nextBlinkTimestamp) {
      roomObjectModelController.setNumber(RoomObjectVariableEnum.AVATAR_BLINK, 1);
      this._nextBlinkTimestamp = time + this.getBlinkInterval();
      this._blinkEndTimestamp = time + this.getBlinkLength();
    }
    if (this._blinkEndTimestamp > 0 && time > this._blinkEndTimestamp) {
      roomObjectModelController.setNumber(RoomObjectVariableEnum.AVATAR_BLINK, 0);
      this._blinkEndTimestamp = 0;
    }
    if (this._effectChangeTimestamp > 0 && time > this._effectChangeTimestamp) {
      roomObjectModelController.setNumber(RoomObjectVariableEnum.AVATAR_EFFECT, this._pendingEffect);
      this._effectChangeTimestamp = 0;
    }
    if (this._numberValueEndTimestamp > 0 && time > this._numberValueEndTimestamp) {
      roomObjectModelController.setNumber(RoomObjectVariableEnum.AVATAR_NUMBER_VALUE, 0);
      this._numberValueEndTimestamp = 0;
    }
    if (this._habbiconEndTimestamp > 0 && time > this._habbiconEndTimestamp) {
      roomObjectModelController.setNumber(RoomObjectVariableEnum.AVATAR_HABBICON, 0);
      roomObjectModelController.setNumber(RoomObjectVariableEnum.AVATAR_HABBICON_TRIGGER_SEQUENCE, 0);
      this.clearHabbiconSpin(roomObjectModelController);
      this._habbiconEndTimestamp = 0;
    }
    this.updateHabbiconSpin(time, roomObjectModelController);
  }
  setAvatarHovered(hovered) {
    this.setVariableFxHolderHovered(hovered);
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
    !(!(roomObjectEventHandler instanceof AvatarLogic) || roomObjectEventHandler === this) &&
      (this._wiredEffectState?.dispose(),
      (this._wiredEffectState = roomObjectEventHandler._wiredEffectState),
      (roomObjectEventHandler._wiredEffectState = null));
  }
  updateHabbiconSpinForHabbicon(habbiconId, habbiconSpinStartTimestamp, roomObjectModelController) {
    if (HabbiconAssetManager.getHabbiconNameKey(habbiconId) === AvatarLogic.SPINNING_DUCK_HABBICON_NAME) {
      this._habbiconSpinStartTimestamp = habbiconSpinStartTimestamp;
      this._habbiconSpinEndTimestamp = habbiconSpinStartTimestamp + AvatarLogic.HABBICON_SPIN_DURATION_MS;
      this.setHabbiconSpinOffset(0, roomObjectModelController);
      return;
    }
    this.clearHabbiconSpin(roomObjectModelController);
  }
  updateHabbiconSpin(time, roomObjectModelController) {
    if (this._habbiconSpinEndTimestamp <= 0) return;
    if (time >= this._habbiconSpinEndTimestamp) {
      this.clearHabbiconSpin(roomObjectModelController);
      return;
    }
    let spinOffset =
      (Math.trunc((time - this._habbiconSpinStartTimestamp) / AvatarLogic.HABBICON_SPIN_STEP_MS) *
        AvatarLogic.HABBICON_SPIN_STEP_DEGREES) %
      360;
    this.setHabbiconSpinOffset(spinOffset, roomObjectModelController);
  }
  setHabbiconSpinOffset(habbiconSpinOffset, roomObjectModelController) {
    if (this._habbiconSpinOffset !== habbiconSpinOffset) {
      this._habbiconSpinOffset = habbiconSpinOffset;
      roomObjectModelController.setNumber(RoomObjectVariableEnum.AVATAR_HABBICON_SPIN_OFFSET, habbiconSpinOffset);
    }
  }
  clearHabbiconSpin(roomObjectModelController) {
    this._habbiconSpinStartTimestamp = 0;
    this._habbiconSpinEndTimestamp = 0;
    this.setHabbiconSpinOffset(0, roomObjectModelController);
  }
  getTalkingPauseInterval() {
    return 100 + Math.random() * 200;
  }
  getTalkingPauseLength() {
    return 75 + Math.random() * 75;
  }
  getBlinkInterval() {
    return 4500 + Math.random() * 1e3;
  }
  getBlinkLength() {
    return 50 + Math.random() * 200;
  }
  targetIsWarping(vector3d) {
    let location = this.object?.getLocation();
    return vector3d == null || location == null || (location.x === 0 && location.y === 0)
      ? false
      : Math.abs(location.x - vector3d.x) > AvatarLogic.WARP_DISTANCE_THRESHOLD ||
          Math.abs(location.y - vector3d.y) > AvatarLogic.WARP_DISTANCE_THRESHOLD;
  }
};

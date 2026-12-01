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
  set roomData(e) {
    this._roomData = e;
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
  processUpdateMessage(e) {
    if (e == null || this.object == null) return;
    super.processUpdateMessage(e);
    let t = this.object.getModelController();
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
    if (!this.processVariableFxStatusMessage(e)) {
      if (e instanceof RoomObjectAvatarPostureUpdateMessage) {
        t.setString(RoomObjectVariableEnum.AVATAR_POSTURE, e.postureType);
        t.setString(RoomObjectVariableEnum.AVATAR_POSTURE_PARAMETER, e.parameter);
        return;
      }
      if (e instanceof RoomObjectAvatarChatUpdateMessage) {
        t.setNumber(RoomObjectVariableEnum.AVATAR_TALK, 1);
        this._talkingEndTimestamp = getTimer() + e.numberOfWords * 1e3;
        return;
      }
      if (e instanceof RoomObjectAvatarTypingUpdateMessage) {
        t.setNumber(RoomObjectVariableEnum.AVATAR_IS_TYPING, Number(e.isTyping));
        return;
      }
      if (e instanceof RoomObjectAvatarMutedUpdateMessage) {
        t.setNumber(RoomObjectVariableEnum.AVATAR_IS_MUTED, Number(e.isMuted));
        return;
      }
      if (e instanceof RoomObjectAvatarPlayingGameMessage) {
        t.setNumber(RoomObjectVariableEnum.AVATAR_IS_PLAYING_GAME, Number(e.isPlayingGame));
        return;
      }
      if (e instanceof RoomObjectAvatarUpdateMessage) {
        t.setNumber(RoomObjectVariableEnum.HEAD_DIRECTION, e.dirHead);
        t.setNumber(RoomObjectVariableEnum.AVATAR_CAN_STAND_UP, Number(e.canStandUp));
        t.setNumber(RoomObjectVariableEnum.AVATAR_VERTICAL_OFFSET, e.baseY);
        if (!Number.isNaN(e.jumpingPower)) {
          t.setNumber(RoomObjectVariableEnum.AVATAR_JUMPING_POWER, e.jumpingPower);
        }
        return;
      }
      if (e instanceof RoomObjectAvatarDirectionUpdateMessage) {
        t.setNumber(RoomObjectVariableEnum.HEAD_DIRECTION, e.dirHead);
        return;
      }
      if (e instanceof RoomObjectAvatarGestureUpdateMessage) {
        t.setNumber(RoomObjectVariableEnum.AVATAR_GESTURE, e.gesture);
        this._gestureEndTimestamp = getTimer() + 3e3;
        return;
      }
      if (e instanceof RoomObjectAvatarExpressionUpdateMessage) {
        t.setNumber(RoomObjectVariableEnum.AVATAR_EXPRESSION, e.expressionType);
        this._expressionEndTimestamp = AvatarAction.getExpressionTime(
          t.getNumber(RoomObjectVariableEnum.AVATAR_EXPRESSION),
        );
        if (this._expressionEndTimestamp > -1) {
          this._expressionEndTimestamp += getTimer();
        }
        return;
      }
      if (e instanceof RoomObjectAvatarDanceUpdateMessage) {
        t.setNumber(RoomObjectVariableEnum.AVATAR_DANCE, e.danceStyle);
        return;
      }
      if (e instanceof RoomObjectAvatarSleepUpdateMessage) {
        t.setNumber(RoomObjectVariableEnum.AVATAR_SLEEP, Number(e.isSleeping));
        return;
      }
      if (e instanceof RoomObjectAvatarPlayerValueUpdateMessage) {
        t.setNumber(RoomObjectVariableEnum.AVATAR_NUMBER_VALUE, e.value);
        this._numberValueEndTimestamp = getTimer() + 3e3;
        return;
      }
      if (e instanceof RoomObjectAvatarHabbiconUpdateMessage) {
        let r = getTimer();
        t.setNumber(RoomObjectVariableEnum.AVATAR_HABBICON, e.habbiconId);
        t.setNumber(RoomObjectVariableEnum.AVATAR_HABBICON_TRIGGER_SEQUENCE, r);
        this._habbiconEndTimestamp = r + 6e3;
        this.updateHabbiconSpinForHabbicon(e.habbiconId, r, t);
        return;
      }
      if (e instanceof RoomObjectAvatarEffectUpdateMessage) {
        this.updateEffect(e.effect, e.delayMilliSeconds, t);
        return;
      }
      if (e instanceof RoomObjectAvatarCarryObjectUpdateMessage) {
        t.setNumber(RoomObjectVariableEnum.AVATAR_CARRY_OBJECT, e.itemType);
        t.setNumber(RoomObjectVariableEnum.AVATAR_USE_OBJECT, 0);
        this._carryObjectStartTimestamp = getTimer();
        if (e.itemType < AvatarLogic.CARRY_ITEM_EMPTY_HAND) {
          this._carryObjectEndTimestamp = 0;
          this._allowUseCarryObject = e.itemType <= AvatarLogic.CARRY_ITEM_LAST_CONSUMABLE;
        } else {
          this._carryObjectEndTimestamp =
            this._carryObjectStartTimestamp + AvatarLogic.CARRY_ITEM_EMPTY_HAND_ANIMATION_LENGTH;
          this._allowUseCarryObject = false;
        }
        return;
      }
      if (e instanceof RoomObjectAvatarUseObjectUpdateMessage) {
        t.setNumber(RoomObjectVariableEnum.AVATAR_USE_OBJECT, e.itemType);
        return;
      }
      if (e instanceof RoomObjectAvatarSignUpdateMessage) {
        t.setNumber(RoomObjectVariableEnum.AVATAR_SIGN, e.signType);
        this._signEndTimestamp = getTimer() + 5e3;
        return;
      }
      if (e instanceof RoomObjectAvatarFlatControlUpdateMessage) {
        let r = Number.parseInt(e.rawData, 10);
        if (!Number.isNaN(r) && r >= 0 && r <= 5) {
          t.setNumber(RoomObjectVariableEnum.AVATAR_FLAT_CONTROL, r);
        } else {
          t.setNumber(RoomObjectVariableEnum.AVATAR_FLAT_CONTROL, 0);
        }
        return;
      }
      if (e instanceof RoomObjectAvatarFigureUpdateMessage) {
        let r = t.getString(RoomObjectVariableEnum.AVATAR_FIGURE);
        let a = e.figure;
        if (r != null && r.indexOf(".bds-") !== -1) {
          a += r.substring(r.indexOf(".bds-"));
        }
        t.setString(RoomObjectVariableEnum.AVATAR_FIGURE, a);
        t.setString(RoomObjectVariableEnum.AVATAR_GENDER, e.gender ?? "");
        return;
      }
      if (e instanceof RoomObjectAvatarBlockedUpdateMessage) {
        t.setNumber(RoomObjectVariableEnum.AVATAR_BLOCKED, e.isBlocked ? 1 : 0);
        return;
      }
      if (e instanceof RoomObjectAvatarSelectedMessage) {
        this._selected = e.selected;
        this._reportedLocation = null;
        return;
      }
      if (e instanceof RoomObjectAvatarGuideStatusUpdateMessage) {
        t.setNumber(RoomObjectVariableEnum.AVATAR_GUIDE_STATUS, e.guideStatus);
        return;
      }
      if (e instanceof RoomObjectAvatarOwnMessage) {
        t.setNumber(RoomObjectVariableEnum.AVATAR_OWN_USER, 1);
      }
    }
  }
  mouseEvent(e, t) {
    if (this.object == null) return;
    let r = this.object.getModelController();
    let a = null;
    switch (e.type) {
      case FlashMouseEvent.CLICK:
        a = RoomObjectMouseEvent.ROOM_OBJECT_MOUSE_CLICK;
        break;
      case FlashMouseEvent.ROLL_OVER:
        a = RoomObjectMouseEvent.ROOM_OBJECT_MOUSE_ENTER;
        this.setAvatarHovered(true);
        r?.setNumber(RoomObjectVariableEnum.AVATAR_MOUSE_HIGHLIGHT, 1);
        this.eventDispatcher?.dispatchEvent?.(
          new RoomObjectFurnitureActionEvent(RoomObjectFurnitureActionEvent.CURSOR_REQUEST_BUTTON, this.object),
        );
        break;
      case FlashMouseEvent.ROLL_OUT:
        this.setAvatarHovered(false);
        r?.setNumber(RoomObjectVariableEnum.AVATAR_MOUSE_HIGHLIGHT, 0);
        a = RoomObjectMouseEvent.ROOM_OBJECT_MOUSE_LEAVE;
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
  getCurveStrength(e) {
    if (this.object == null) return super.getCurveStrength(e);
    if (e instanceof RoomObjectAvatarUpdateMessage) return e.jumpingPower;
    let t = this.object.getModelController();
    return t.hasNumber(RoomObjectVariableEnum.AVATAR_JUMPING_POWER)
      ? t.getNumber(RoomObjectVariableEnum.AVATAR_JUMPING_POWER)
      : super.getCurveStrength(e);
  }
  updateEffect(e, t, r) {
    let a = r.getNumber(RoomObjectVariableEnum.AVATAR_EFFECT);
    if (e === AvatarLogic.EFFECT_TYPE_SPLASH) {
      this._effectChangeTimestamp = getTimer() + AvatarLogic.EFFECT_SPLASH_LENGTH;
      this._pendingEffect = AvatarLogic.EFFECT_TYPE_SWIM;
    } else if (e === AvatarLogic.EFFECT_TYPE_SPLASH_DARK) {
      this._effectChangeTimestamp = getTimer() + AvatarLogic.EFFECT_SPLASH_LENGTH;
      this._pendingEffect = AvatarLogic.EFFECT_TYPE_SWIM_DARK;
    } else if (a === AvatarLogic.EFFECT_TYPE_SWIM) {
      this._effectChangeTimestamp = getTimer() + AvatarLogic.EFFECT_SPLASH_LENGTH;
      this._pendingEffect = e;
      e = AvatarLogic.EFFECT_TYPE_SPLASH;
    } else if (a === AvatarLogic.EFFECT_TYPE_SWIM_DARK) {
      this._effectChangeTimestamp = getTimer() + AvatarLogic.EFFECT_SPLASH_LENGTH;
      this._pendingEffect = e;
      e = AvatarLogic.EFFECT_TYPE_SPLASH_DARK;
    } else if (t === 0) this._effectChangeTimestamp = 0;
    else {
      this._effectChangeTimestamp = getTimer() + t;
      this._pendingEffect = e;
      return;
    }
    r.setNumber(RoomObjectVariableEnum.AVATAR_EFFECT, e);
  }
  updateActions(e, t) {
    if (this._talkingEndTimestamp > 0) {
      if (e > this._talkingEndTimestamp) {
        t.setNumber(RoomObjectVariableEnum.AVATAR_TALK, 0);
        this._talkingEndTimestamp = 0;
        this._talkingPauseStartTimestamp = 0;
        this._talkingPauseEndTimestamp = 0;
      } else {
        if (this._talkingPauseEndTimestamp === 0 && this._talkingPauseStartTimestamp === 0) {
          this._talkingPauseStartTimestamp = e + this.getTalkingPauseInterval();
          this._talkingPauseEndTimestamp = this._talkingPauseStartTimestamp + this.getTalkingPauseLength();
        } else {
          if (this._talkingPauseStartTimestamp > 0 && e > this._talkingPauseStartTimestamp) {
            t.setNumber(RoomObjectVariableEnum.AVATAR_TALK, 0);
            this._talkingPauseStartTimestamp = 0;
          } else {
            if (this._talkingPauseEndTimestamp > 0 && e > this._talkingPauseEndTimestamp) {
              t.setNumber(RoomObjectVariableEnum.AVATAR_TALK, 1);
              this._talkingPauseEndTimestamp = 0;
            }
          }
        }
      }
    }
    if (this._expressionEndTimestamp > 0 && e > this._expressionEndTimestamp) {
      t.setNumber(RoomObjectVariableEnum.AVATAR_EXPRESSION, 0);
      this._expressionEndTimestamp = 0;
    }
    if (this._gestureEndTimestamp > 0 && e > this._gestureEndTimestamp) {
      t.setNumber(RoomObjectVariableEnum.AVATAR_GESTURE, 0);
      this._gestureEndTimestamp = 0;
    }
    if (this._signEndTimestamp > 0 && e > this._signEndTimestamp) {
      t.setNumber(RoomObjectVariableEnum.AVATAR_SIGN, -1);
      this._signEndTimestamp = 0;
    }
    if (this._carryObjectEndTimestamp > 0 && e > this._carryObjectEndTimestamp) {
      t.setNumber(RoomObjectVariableEnum.AVATAR_CARRY_OBJECT, AvatarLogic.CARRY_ITEM_NULL);
      t.setNumber(RoomObjectVariableEnum.AVATAR_USE_OBJECT, 0);
      this._carryObjectStartTimestamp = 0;
      this._carryObjectEndTimestamp = 0;
      this._allowUseCarryObject = false;
    }
    if (this._allowUseCarryObject && e - this._carryObjectStartTimestamp > AvatarLogic.CARRY_ITEM_DELAY_BEFORE_USE) {
      t.setNumber(RoomObjectVariableEnum.AVATAR_USE_OBJECT, (e - this._carryObjectStartTimestamp) % 1e4 < 1e3 ? 1 : 0);
    }
    if (e > this._nextBlinkTimestamp) {
      t.setNumber(RoomObjectVariableEnum.AVATAR_BLINK, 1);
      this._nextBlinkTimestamp = e + this.getBlinkInterval();
      this._blinkEndTimestamp = e + this.getBlinkLength();
    }
    if (this._blinkEndTimestamp > 0 && e > this._blinkEndTimestamp) {
      t.setNumber(RoomObjectVariableEnum.AVATAR_BLINK, 0);
      this._blinkEndTimestamp = 0;
    }
    if (this._effectChangeTimestamp > 0 && e > this._effectChangeTimestamp) {
      t.setNumber(RoomObjectVariableEnum.AVATAR_EFFECT, this._pendingEffect);
      this._effectChangeTimestamp = 0;
    }
    if (this._numberValueEndTimestamp > 0 && e > this._numberValueEndTimestamp) {
      t.setNumber(RoomObjectVariableEnum.AVATAR_NUMBER_VALUE, 0);
      this._numberValueEndTimestamp = 0;
    }
    if (this._habbiconEndTimestamp > 0 && e > this._habbiconEndTimestamp) {
      t.setNumber(RoomObjectVariableEnum.AVATAR_HABBICON, 0);
      t.setNumber(RoomObjectVariableEnum.AVATAR_HABBICON_TRIGGER_SEQUENCE, 0);
      this.clearHabbiconSpin(t);
      this._habbiconEndTimestamp = 0;
    }
    this.updateHabbiconSpin(e, t);
  }
  setAvatarHovered(e) {
    this.setVariableFxHolderHovered(e);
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
    !(!(e instanceof AvatarLogic) || e === this) &&
      (this._wiredEffectState?.dispose(), (this._wiredEffectState = e._wiredEffectState), (e._wiredEffectState = null));
  }
  updateHabbiconSpinForHabbicon(e, t, r) {
    if (HabbiconAssetManager.getHabbiconNameKey(e) === AvatarLogic.SPINNING_DUCK_HABBICON_NAME) {
      this._habbiconSpinStartTimestamp = t;
      this._habbiconSpinEndTimestamp = t + AvatarLogic.HABBICON_SPIN_DURATION_MS;
      this.setHabbiconSpinOffset(0, r);
      return;
    }
    this.clearHabbiconSpin(r);
  }
  updateHabbiconSpin(e, t) {
    if (this._habbiconSpinEndTimestamp <= 0) return;
    if (e >= this._habbiconSpinEndTimestamp) {
      this.clearHabbiconSpin(t);
      return;
    }
    let r =
      (Math.trunc((e - this._habbiconSpinStartTimestamp) / AvatarLogic.HABBICON_SPIN_STEP_MS) *
        AvatarLogic.HABBICON_SPIN_STEP_DEGREES) %
      360;
    this.setHabbiconSpinOffset(r, t);
  }
  setHabbiconSpinOffset(e, t) {
    if (this._habbiconSpinOffset !== e) {
      this._habbiconSpinOffset = e;
      t.setNumber(RoomObjectVariableEnum.AVATAR_HABBICON_SPIN_OFFSET, e);
    }
  }
  clearHabbiconSpin(e) {
    this._habbiconSpinStartTimestamp = 0;
    this._habbiconSpinEndTimestamp = 0;
    this.setHabbiconSpinOffset(0, e);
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
  targetIsWarping(e) {
    let t = this.object?.getLocation();
    return e == null || t == null || (t.x === 0 && t.y === 0)
      ? false
      : Math.abs(t.x - e.x) > AvatarLogic.WARP_DISTANCE_THRESHOLD ||
          Math.abs(t.y - e.y) > AvatarLogic.WARP_DISTANCE_THRESHOLD;
  }
};

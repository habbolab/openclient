var MovingObjectLogic = class MovingObjectLogic extends ObjectLogicBase {
  static {
    __name(this, "MovingObjectLogic");
  }
  static DEFAULT_UPDATE_INTERVAL = 500;
  static helper_vector = new Vector3d();
  static VARIABLE_FX_SHOW_ALWAYS = 0;
  static VARIABLE_FX_SHOW_ON_CHANGE = 1;
  static VARIABLE_FX_CHANGE_CREATED = 1;
  static VARIABLE_FX_CHANGE_INCREASED = 2;
  static VARIABLE_FX_CHANGE_DECREASED = 4;
  static VARIABLE_FX_CHANGE_UNCHANGED = 8;
  _locDelta = new Vector3d();
  _loc = new Vector3d();
  _liftAmount = 0;
  _lastUpdateTime = 0;
  _changeTime = 0;
  _moveUpdateInterval = MovingObjectLogic.DEFAULT_UPDATE_INTERVAL;
  _overshootTime = Number.NaN;
  _curveStrength = Number.NaN;
  _variableFxStatuses = null;
  _variableFxStatusUpdateCounter = 0;
  _variableFxPublishCounter = 0;
  _lastVariableFxConfigUpdateId = -1;
  _nextVariableFxVisibilityChangeTime = 0;
  _variableFxStatusesDirty = false;
  _variableFxHolderHovered = false;
  _publishedVariableFxStatusData = null;
  get lastUpdateTime() {
    return this._lastUpdateTime;
  }
  dispose() {
    this.clearPublishedVariableFxStatusData();
    if (this._publishedVariableFxStatusData != null) {
      this._publishedVariableFxStatusData.dispose();
      this._publishedVariableFxStatusData = null;
    }
    this.clearVariableFxStatuses();
    if (this._variableFxStatuses != null) {
      this._variableFxStatuses.dispose();
      this._variableFxStatuses = null;
    }
    super.dispose();
  }
  set object(roomObjectController) {
    super.object = roomObjectController;
    if (roomObjectController != null) {
      this._loc.assign(roomObjectController.getLocation());
    }
  }
  get object() {
    return super.object;
  }
  initialize(e) {}
  transferStateFrom(roomObjectEventHandler) {
    if (!(!(roomObjectEventHandler instanceof MovingObjectLogic) || roomObjectEventHandler === this)) {
      this._variableFxStatuses = roomObjectEventHandler._variableFxStatuses;
      this._variableFxStatusUpdateCounter = roomObjectEventHandler._variableFxStatusUpdateCounter;
      this._variableFxPublishCounter = roomObjectEventHandler._variableFxPublishCounter;
      this._lastVariableFxConfigUpdateId = roomObjectEventHandler._lastVariableFxConfigUpdateId;
      this._nextVariableFxVisibilityChangeTime = roomObjectEventHandler._nextVariableFxVisibilityChangeTime;
      this._variableFxStatusesDirty = roomObjectEventHandler._variableFxStatusesDirty;
      this._variableFxHolderHovered = roomObjectEventHandler._variableFxHolderHovered;
      this._publishedVariableFxStatusData = roomObjectEventHandler._publishedVariableFxStatusData;
      roomObjectEventHandler._variableFxStatuses = null;
      roomObjectEventHandler._publishedVariableFxStatusData = null;
    }
  }
  setMoveUpdateInterval(moveUpdateInterval, t = Number.NaN, r = Number.NaN) {
    if (moveUpdateInterval <= 0) {
      moveUpdateInterval = 1;
    }
    this._moveUpdateInterval = moveUpdateInterval;
    this._overshootTime = !Number.isNaN(t) && t === 0 ? Number.NaN : t;
    this._curveStrength = !Number.isNaN(r) && r === 0 ? Number.NaN : r;
  }
  processUpdateMessage(roomObjectUpdateMessage) {
    if (roomObjectUpdateMessage == null) return;
    let t = roomObjectUpdateMessage instanceof RoomObjectMoveUpdateMessage ? roomObjectUpdateMessage : null;
    if (t?.skipPositionUpdate) {
      if (roomObjectUpdateMessage.dir != null) {
        this.object?.setDirection(roomObjectUpdateMessage.dir);
      }
      return;
    }
    super.processUpdateMessage(roomObjectUpdateMessage);
    if (roomObjectUpdateMessage.loc != null) {
      this._loc.assign(roomObjectUpdateMessage.loc);
      this._locDelta.assign(new Vector3d());
    }
    if (t == null || this.object == null || roomObjectUpdateMessage.loc == null) return;
    let targetLoc = t.targetLoc;
    let a = Number.isNaN(t.animationTime) ? MovingObjectLogic.DEFAULT_UPDATE_INTERVAL : t.animationTime;
    this.setMoveUpdateInterval(a, t.overshootAnimationTime, this.getCurveStrength(t));
    this._changeTime = this._lastUpdateTime > 0 ? this._lastUpdateTime : getTimer();
    this._locDelta.assign(targetLoc);
    this._locDelta.sub(this._loc);
    this.fixDeltaAndIntervalForOvershooting();
  }
  getCurveStrength(roomObjectMoveUpdateMessage) {
    return roomObjectMoveUpdateMessage.curveStrength;
  }
  getLocationOffset() {
    return null;
  }
  processVariableFxStatusMessage(roomObjectUpdateMessage) {
    if (roomObjectUpdateMessage instanceof RoomObjectVariableFxStatusUpdateMessage) {
      let timer = getTimer();
      this.upsertVariableFxStatus(
        new VariableFxLogicStatus(
          roomObjectUpdateMessage.configId,
          roomObjectUpdateMessage.variableId,
          roomObjectUpdateMessage.value,
          roomObjectUpdateMessage.overrideMinValue,
          roomObjectUpdateMessage.overrideMaxValue,
          roomObjectUpdateMessage.extra,
          roomObjectUpdateMessage.initialize,
          timer,
        ),
        timer,
      );
      this.updateVariableFxPublication(timer, this.getVariableFxModelController());
      return true;
    }
    return roomObjectUpdateMessage instanceof RoomObjectVariableFxStatusRemoveMessage
      ? (this.removeVariableFxStatus(roomObjectUpdateMessage.configId, roomObjectUpdateMessage.variableId),
        this.updateVariableFxPublication(getTimer(), this.getVariableFxModelController()),
        true)
      : false;
  }
  get variableFxLogicManager() {
    return null;
  }
  setVariableFxHolderHovered(variableFxHolderHovered) {
    if (this._variableFxHolderHovered !== variableFxHolderHovered) {
      this._variableFxHolderHovered = variableFxHolderHovered;
      this._variableFxStatusesDirty = true;
    }
  }
  getEventTypes() {
    return this.getAllEventTypes(super.getEventTypes(), [RoomObjectMoveEvent.SLIDE_ANIMATION]);
  }
  update(lastUpdateTime) {
    let object = this.object;
    let locationOffset = this.getLocationOffset();
    let modelController = object?.getModelController();
    if (modelController != null) {
      if (locationOffset != null) {
        if (this._liftAmount !== locationOffset.z) {
          this._liftAmount = locationOffset.z;
          modelController.setNumber(RoomObjectVariableEnum.FURNITURE_LIFT_AMOUNT, this._liftAmount);
        }
      } else {
        if (this._liftAmount !== 0) {
          this._liftAmount = 0;
          modelController.setNumber(RoomObjectVariableEnum.FURNITURE_LIFT_AMOUNT, this._liftAmount);
        }
      }
      this.updateVariableFxPublication(lastUpdateTime, modelController);
    }
    if (this._locDelta.length > 0 || locationOffset != null) {
      let s = lastUpdateTime - this._changeTime;
      if (s === this._moveUpdateInterval >> 1) {
        s++;
      }
      if (s > this._moveUpdateInterval) {
        s = this._moveUpdateInterval;
      }
      if (this._locDelta.length > 0) {
        MovingObjectLogic.helper_vector.assign(this._locDelta);
        MovingObjectLogic.helper_vector.mul(s / this._moveUpdateInterval);
        MovingObjectLogic.helper_vector.add(this._loc);
      } else {
        MovingObjectLogic.helper_vector.assign(this._loc);
      }
      if (locationOffset != null) {
        MovingObjectLogic.helper_vector.add(locationOffset);
      }
      if (!Number.isNaN(this._curveStrength) && this._curveStrength !== 0) {
        MovingObjectLogic.helper_vector.z += this.calculateCurveOffset(s, this._moveUpdateInterval);
      }
      object?.setLocation(MovingObjectLogic.helper_vector);
      if (s === this._moveUpdateInterval) {
        this._locDelta.assign(new Vector3d());
      }
      if (object != null && this.eventDispatcher != null) {
        this.eventDispatcher?.dispatchEvent?.(new RoomObjectMoveEvent(RoomObjectMoveEvent.SLIDE_ANIMATION, object));
      }
    }
    this._lastUpdateTime = lastUpdateTime;
  }
  upsertVariableFxStatus(variableFxLogicStatus, t) {
    if (this._variableFxStatuses == null) {
      this._variableFxStatuses = new HabboMap();
    }
    let r = this._variableFxStatuses.getValue(variableFxLogicStatus.configId);
    let a = MovingObjectLogic.VARIABLE_FX_CHANGE_CREATED;
    if (r == null) {
      r = new HabboMap();
      this._variableFxStatuses.add(variableFxLogicStatus.configId, r);
    }
    let value = r.getValue(variableFxLogicStatus.variableId);
    if (value != null) {
      a = this.getVariableFxChangeMask(value.value, variableFxLogicStatus.value);
      variableFxLogicStatus.createdAt = value.createdAt;
      variableFxLogicStatus.visibleUntilTime = value.visibleUntilTime;
      value.dispose();
      r.replace(variableFxLogicStatus.variableId, variableFxLogicStatus);
    } else {
      r.add(variableFxLogicStatus.variableId, variableFxLogicStatus);
    }
    variableFxLogicStatus.updatedAt = t;
    variableFxLogicStatus.updateId = ++this._variableFxStatusUpdateCounter;
    if (!variableFxLogicStatus.isInitialize) {
      this.updateVariableFxVisibilityWindow(variableFxLogicStatus, a, t);
    }
    this._variableFxStatusesDirty = true;
  }
  removeVariableFxStatus(e, t) {
    if (this._variableFxStatuses == null) return;
    let value = this._variableFxStatuses.getValue(e);
    if (value == null) return;
    let a = value.remove(t);
    if (a != null) {
      a.dispose();
      this._variableFxStatusesDirty = true;
    }
    if (value.length === 0) {
      this._variableFxStatuses.remove(e);
      value.dispose();
    }
  }
  clearVariableFxStatuses() {
    if (this._variableFxStatuses != null) {
      for (let e of this._variableFxStatuses.getValues()) {
        for (let t of e.getValues()) t.dispose();
        e.dispose();
      }
      this._variableFxStatuses.reset();
      this._variableFxStatusesDirty = true;
    }
  }
  getVariableFxChangeMask(e, t) {
    return t > e
      ? MovingObjectLogic.VARIABLE_FX_CHANGE_INCREASED
      : t < e
        ? MovingObjectLogic.VARIABLE_FX_CHANGE_DECREASED
        : MovingObjectLogic.VARIABLE_FX_CHANGE_UNCHANGED;
  }
  updateVariableFxVisibilityWindow(variableFxLogicStatus, t, r) {
    let variableFxConfig = this.getVariableFxConfig(variableFxLogicStatus.configId);
    if (!(variableFxConfig == null || variableFxConfig.showMode !== MovingObjectLogic.VARIABLE_FX_SHOW_ON_CHANGE)) {
      if ((variableFxConfig.showOnChangeMask & t) !== 0) {
        variableFxLogicStatus.visibleUntilTime = r + variableFxConfig.showDuration;
      }
    }
  }
  updateVariableFxPublication(e, roomObjectModelController) {
    if (roomObjectModelController == null) return;
    if (
      (this._variableFxStatuses == null || this._variableFxStatuses.length === 0) &&
      this._publishedVariableFxStatusData == null
    ) {
      this._variableFxStatusesDirty = false;
      this._nextVariableFxVisibilityChangeTime = 0;
      return;
    }
    let variableFxLogicManager = this.variableFxLogicManager;
    let a = variableFxLogicManager == null ? -1 : variableFxLogicManager.updateId;
    if (this._lastVariableFxConfigUpdateId !== a) {
      this._lastVariableFxConfigUpdateId = a;
      this._variableFxStatusesDirty = true;
    }
    !(
      !this._variableFxStatusesDirty &&
      (this._nextVariableFxVisibilityChangeTime <= 0 || e < this._nextVariableFxVisibilityChangeTime)
    ) && this.publishVariableFxStatuses(e, roomObjectModelController);
  }
  publishVariableFxStatuses(e, roomObjectModelController) {
    let habboMap = new HabboMap();
    let a = 0;
    let s = null;
    for (let d of this._variableFxStatuses?.getKeys() ?? []) {
      let variableFxConfig = this.getVariableFxConfig(d);
      let value = this._variableFxStatuses.getValue(d);
      if (!(variableFxConfig == null || value == null))
        for (let l of value.getKeys()) {
          let value2 = value.getValue(l);
          if (value2 == null) continue;
          let _ = this.isVariableFxStatusVisible(value2, variableFxConfig, e);
          let u = habboMap.getValue(d);
          if (u == null) {
            u = new HabboMap();
            habboMap.add(d, u);
          }
          let variableFxStatusModelEntry = new VariableFxStatusModelEntry(
            value2.configId,
            value2.variableId,
            value2.createdAt,
            value2.updateId,
            value2.value,
            value2.overrideMinValue,
            value2.overrideMaxValue,
            value2.extra.clone(),
            value2.isInitialize || !_,
            !_,
          );
          u.add(l, variableFxStatusModelEntry);
          if (
            _ &&
            variableFxConfig.showMode === MovingObjectLogic.VARIABLE_FX_SHOW_ON_CHANGE &&
            (!this._variableFxHolderHovered || !variableFxConfig.showOnMouseHover) &&
            value2.visibleUntilTime > e &&
            (a <= 0 || value2.visibleUntilTime < a)
          ) {
            a = value2.visibleUntilTime;
          }
        }
    }
    if (habboMap.length > 0) {
      s = new VariableFxStatusModelData(++this._variableFxPublishCounter, habboMap);
    } else {
      habboMap.dispose();
    }
    if (this._publishedVariableFxStatusData == null && s == null) {
      this._variableFxStatusesDirty = false;
      this._nextVariableFxVisibilityChangeTime = a;
      return;
    }
    let publishedVariableFxStatusData = this._publishedVariableFxStatusData;
    this._publishedVariableFxStatusData = s;
    roomObjectModelController.setObject(RoomObjectVariableEnum.VARIABLE_FX_STATUSES, s);
    publishedVariableFxStatusData?.dispose();
    this._variableFxStatusesDirty = false;
    this._nextVariableFxVisibilityChangeTime = a;
  }
  isVariableFxStatusVisible(variableFxLogicStatus, variableFxLogicConfig, r) {
    return variableFxLogicConfig.showMode === MovingObjectLogic.VARIABLE_FX_SHOW_ALWAYS ||
      (variableFxLogicConfig.showOnMouseHover && this._variableFxHolderHovered)
      ? true
      : variableFxLogicConfig.showMode === MovingObjectLogic.VARIABLE_FX_SHOW_ON_CHANGE &&
          variableFxLogicStatus.visibleUntilTime > r;
  }
  getVariableFxConfig(e) {
    return this.variableFxLogicManager?.getConfig(e) ?? null;
  }
  clearPublishedVariableFxStatusData() {
    let variableFxModelController = this.getVariableFxModelController();
    if (variableFxModelController != null && this._publishedVariableFxStatusData != null) {
      variableFxModelController.setObject(RoomObjectVariableEnum.VARIABLE_FX_STATUSES, null);
    }
  }
  getVariableFxModelController() {
    return this.object?.getModelController() ?? null;
  }
  calculateCurveOffset(e, t) {
    return Number.isNaN(this._curveStrength) || this._curveStrength === 0
      ? 0
      : 4 * (((this._curveStrength / 100) * (this._locDelta.length / 4)) / (t * t)) * e * (t - e);
  }
  fixDeltaAndIntervalForOvershooting() {
    if (!Number.isNaN(this._overshootTime) && this._overshootTime !== 0 && this._moveUpdateInterval !== 0) {
      let e = this._locDelta.z;
      this._locDelta.mul((this._moveUpdateInterval + this._overshootTime) / this._moveUpdateInterval);
      this._locDelta.z = e;
      this._moveUpdateInterval += this._overshootTime;
    }
  }
};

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
  initialize(xml) {}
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
  setMoveUpdateInterval(moveUpdateInterval, overshootTime = Number.NaN, curveStrength = Number.NaN) {
    if (moveUpdateInterval <= 0) {
      moveUpdateInterval = 1;
    }
    this._moveUpdateInterval = moveUpdateInterval;
    this._overshootTime = !Number.isNaN(overshootTime) && overshootTime === 0 ? Number.NaN : overshootTime;
    this._curveStrength = !Number.isNaN(curveStrength) && curveStrength === 0 ? Number.NaN : curveStrength;
  }
  processUpdateMessage(roomObjectUpdateMessage) {
    if (roomObjectUpdateMessage == null) return;
    let moveUpdateMessage =
      roomObjectUpdateMessage instanceof RoomObjectMoveUpdateMessage ? roomObjectUpdateMessage : null;
    if (moveUpdateMessage?.skipPositionUpdate) {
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
    if (moveUpdateMessage == null || this.object == null || roomObjectUpdateMessage.loc == null) return;
    let targetLoc = moveUpdateMessage.targetLoc;
    let animationTime = Number.isNaN(moveUpdateMessage.animationTime)
      ? MovingObjectLogic.DEFAULT_UPDATE_INTERVAL
      : moveUpdateMessage.animationTime;
    this.setMoveUpdateInterval(
      animationTime,
      moveUpdateMessage.overshootAnimationTime,
      this.getCurveStrength(moveUpdateMessage),
    );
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
      let elapsedTime = lastUpdateTime - this._changeTime;
      if (elapsedTime === this._moveUpdateInterval >> 1) {
        elapsedTime++;
      }
      if (elapsedTime > this._moveUpdateInterval) {
        elapsedTime = this._moveUpdateInterval;
      }
      if (this._locDelta.length > 0) {
        MovingObjectLogic.helper_vector.assign(this._locDelta);
        MovingObjectLogic.helper_vector.mul(elapsedTime / this._moveUpdateInterval);
        MovingObjectLogic.helper_vector.add(this._loc);
      } else {
        MovingObjectLogic.helper_vector.assign(this._loc);
      }
      if (locationOffset != null) {
        MovingObjectLogic.helper_vector.add(locationOffset);
      }
      if (!Number.isNaN(this._curveStrength) && this._curveStrength !== 0) {
        MovingObjectLogic.helper_vector.z += this.calculateCurveOffset(elapsedTime, this._moveUpdateInterval);
      }
      object?.setLocation(MovingObjectLogic.helper_vector);
      if (elapsedTime === this._moveUpdateInterval) {
        this._locDelta.assign(new Vector3d());
      }
      if (object != null && this.eventDispatcher != null) {
        this.eventDispatcher?.dispatchEvent?.(new RoomObjectMoveEvent(RoomObjectMoveEvent.SLIDE_ANIMATION, object));
      }
    }
    this._lastUpdateTime = lastUpdateTime;
  }
  upsertVariableFxStatus(variableFxLogicStatus, time) {
    if (this._variableFxStatuses == null) {
      this._variableFxStatuses = new HabboMap();
    }
    let configStatuses = this._variableFxStatuses.getValue(variableFxLogicStatus.configId);
    let changeMask = MovingObjectLogic.VARIABLE_FX_CHANGE_CREATED;
    if (configStatuses == null) {
      configStatuses = new HabboMap();
      this._variableFxStatuses.add(variableFxLogicStatus.configId, configStatuses);
    }
    let value = configStatuses.getValue(variableFxLogicStatus.variableId);
    if (value != null) {
      changeMask = this.getVariableFxChangeMask(value.value, variableFxLogicStatus.value);
      variableFxLogicStatus.createdAt = value.createdAt;
      variableFxLogicStatus.visibleUntilTime = value.visibleUntilTime;
      value.dispose();
      configStatuses.replace(variableFxLogicStatus.variableId, variableFxLogicStatus);
    } else {
      configStatuses.add(variableFxLogicStatus.variableId, variableFxLogicStatus);
    }
    variableFxLogicStatus.updatedAt = time;
    variableFxLogicStatus.updateId = ++this._variableFxStatusUpdateCounter;
    if (!variableFxLogicStatus.isInitialize) {
      this.updateVariableFxVisibilityWindow(variableFxLogicStatus, changeMask, time);
    }
    this._variableFxStatusesDirty = true;
  }
  removeVariableFxStatus(configId, variableId) {
    if (this._variableFxStatuses == null) return;
    let value = this._variableFxStatuses.getValue(configId);
    if (value == null) return;
    let removedStatus = value.remove(variableId);
    if (removedStatus != null) {
      removedStatus.dispose();
      this._variableFxStatusesDirty = true;
    }
    if (value.length === 0) {
      this._variableFxStatuses.remove(configId);
      value.dispose();
    }
  }
  clearVariableFxStatuses() {
    if (this._variableFxStatuses != null) {
      for (let configStatuses of this._variableFxStatuses.getValues()) {
        for (let status of configStatuses.getValues()) status.dispose();
        configStatuses.dispose();
      }
      this._variableFxStatuses.reset();
      this._variableFxStatusesDirty = true;
    }
  }
  getVariableFxChangeMask(oldValue, newValue) {
    return newValue > oldValue
      ? MovingObjectLogic.VARIABLE_FX_CHANGE_INCREASED
      : newValue < oldValue
        ? MovingObjectLogic.VARIABLE_FX_CHANGE_DECREASED
        : MovingObjectLogic.VARIABLE_FX_CHANGE_UNCHANGED;
  }
  updateVariableFxVisibilityWindow(variableFxLogicStatus, changeMask, time) {
    let variableFxConfig = this.getVariableFxConfig(variableFxLogicStatus.configId);
    if (!(variableFxConfig == null || variableFxConfig.showMode !== MovingObjectLogic.VARIABLE_FX_SHOW_ON_CHANGE)) {
      if ((variableFxConfig.showOnChangeMask & changeMask) !== 0) {
        variableFxLogicStatus.visibleUntilTime = time + variableFxConfig.showDuration;
      }
    }
  }
  updateVariableFxPublication(time, roomObjectModelController) {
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
    let configUpdateId = variableFxLogicManager == null ? -1 : variableFxLogicManager.updateId;
    if (this._lastVariableFxConfigUpdateId !== configUpdateId) {
      this._lastVariableFxConfigUpdateId = configUpdateId;
      this._variableFxStatusesDirty = true;
    }
    !(
      !this._variableFxStatusesDirty &&
      (this._nextVariableFxVisibilityChangeTime <= 0 || time < this._nextVariableFxVisibilityChangeTime)
    ) && this.publishVariableFxStatuses(time, roomObjectModelController);
  }
  publishVariableFxStatuses(time, roomObjectModelController) {
    let habboMap = new HabboMap();
    let nextVisibilityChangeTime = 0;
    let statusModelData = null;
    for (let configId of this._variableFxStatuses?.getKeys() ?? []) {
      let variableFxConfig = this.getVariableFxConfig(configId);
      let value = this._variableFxStatuses.getValue(configId);
      if (!(variableFxConfig == null || value == null))
        for (let variableId of value.getKeys()) {
          let variableFxStatus = value.getValue(variableId);
          if (variableFxStatus == null) continue;
          let visible = this.isVariableFxStatusVisible(variableFxStatus, variableFxConfig, time);
          let variableEntries = habboMap.getValue(configId);
          if (variableEntries == null) {
            variableEntries = new HabboMap();
            habboMap.add(configId, variableEntries);
          }
          let variableFxStatusModelEntry = new VariableFxStatusModelEntry(
            variableFxStatus.configId,
            variableFxStatus.variableId,
            variableFxStatus.createdAt,
            variableFxStatus.updateId,
            variableFxStatus.value,
            variableFxStatus.overrideMinValue,
            variableFxStatus.overrideMaxValue,
            variableFxStatus.extra.clone(),
            variableFxStatus.isInitialize || !visible,
            !visible,
          );
          variableEntries.add(variableId, variableFxStatusModelEntry);
          if (
            visible &&
            variableFxConfig.showMode === MovingObjectLogic.VARIABLE_FX_SHOW_ON_CHANGE &&
            (!this._variableFxHolderHovered || !variableFxConfig.showOnMouseHover) &&
            variableFxStatus.visibleUntilTime > time &&
            (nextVisibilityChangeTime <= 0 || variableFxStatus.visibleUntilTime < nextVisibilityChangeTime)
          ) {
            nextVisibilityChangeTime = variableFxStatus.visibleUntilTime;
          }
        }
    }
    if (habboMap.length > 0) {
      statusModelData = new VariableFxStatusModelData(++this._variableFxPublishCounter, habboMap);
    } else {
      habboMap.dispose();
    }
    if (this._publishedVariableFxStatusData == null && statusModelData == null) {
      this._variableFxStatusesDirty = false;
      this._nextVariableFxVisibilityChangeTime = nextVisibilityChangeTime;
      return;
    }
    let publishedVariableFxStatusData = this._publishedVariableFxStatusData;
    this._publishedVariableFxStatusData = statusModelData;
    roomObjectModelController.setObject(RoomObjectVariableEnum.VARIABLE_FX_STATUSES, statusModelData);
    publishedVariableFxStatusData?.dispose();
    this._variableFxStatusesDirty = false;
    this._nextVariableFxVisibilityChangeTime = nextVisibilityChangeTime;
  }
  isVariableFxStatusVisible(variableFxLogicStatus, variableFxLogicConfig, time) {
    return variableFxLogicConfig.showMode === MovingObjectLogic.VARIABLE_FX_SHOW_ALWAYS ||
      (variableFxLogicConfig.showOnMouseHover && this._variableFxHolderHovered)
      ? true
      : variableFxLogicConfig.showMode === MovingObjectLogic.VARIABLE_FX_SHOW_ON_CHANGE &&
          variableFxLogicStatus.visibleUntilTime > time;
  }
  getVariableFxConfig(configId) {
    return this.variableFxLogicManager?.getConfig(configId) ?? null;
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
  calculateCurveOffset(elapsedTime, moveUpdateInterval) {
    return Number.isNaN(this._curveStrength) || this._curveStrength === 0
      ? 0
      : 4 *
          (((this._curveStrength / 100) * (this._locDelta.length / 4)) / (moveUpdateInterval * moveUpdateInterval)) *
          elapsedTime *
          (moveUpdateInterval - elapsedTime);
  }
  fixDeltaAndIntervalForOvershooting() {
    if (!Number.isNaN(this._overshootTime) && this._overshootTime !== 0 && this._moveUpdateInterval !== 0) {
      let locationZ = this._locDelta.z;
      this._locDelta.mul((this._moveUpdateInterval + this._overshootTime) / this._moveUpdateInterval);
      this._locDelta.z = locationZ;
      this._moveUpdateInterval += this._overshootTime;
    }
  }
};

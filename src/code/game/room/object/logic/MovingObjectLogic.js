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
  set object(e) {
    super.object = e;
    if (e != null) {
      this._loc.assign(e.getLocation());
    }
  }
  get object() {
    return super.object;
  }
  initialize(e) {}
  transferStateFrom(e) {
    if (!(!(e instanceof MovingObjectLogic) || e === this)) {
      this._variableFxStatuses = e._variableFxStatuses;
      this._variableFxStatusUpdateCounter = e._variableFxStatusUpdateCounter;
      this._variableFxPublishCounter = e._variableFxPublishCounter;
      this._lastVariableFxConfigUpdateId = e._lastVariableFxConfigUpdateId;
      this._nextVariableFxVisibilityChangeTime = e._nextVariableFxVisibilityChangeTime;
      this._variableFxStatusesDirty = e._variableFxStatusesDirty;
      this._variableFxHolderHovered = e._variableFxHolderHovered;
      this._publishedVariableFxStatusData = e._publishedVariableFxStatusData;
      e._variableFxStatuses = null;
      e._publishedVariableFxStatusData = null;
    }
  }
  setMoveUpdateInterval(e, t = Number.NaN, r = Number.NaN) {
    if (e <= 0) {
      e = 1;
    }
    this._moveUpdateInterval = e;
    this._overshootTime = !Number.isNaN(t) && t === 0 ? Number.NaN : t;
    this._curveStrength = !Number.isNaN(r) && r === 0 ? Number.NaN : r;
  }
  processUpdateMessage(e) {
    if (e == null) return;
    let t = e instanceof RoomObjectMoveUpdateMessage ? e : null;
    if (t?.skipPositionUpdate) {
      if (e.dir != null) {
        this.object?.setDirection(e.dir);
      }
      return;
    }
    super.processUpdateMessage(e);
    if (e.loc != null) {
      this._loc.assign(e.loc);
      this._locDelta.assign(new Vector3d());
    }
    if (t == null || this.object == null || e.loc == null) return;
    let r = t.targetLoc;
    let a = Number.isNaN(t.animationTime) ? MovingObjectLogic.DEFAULT_UPDATE_INTERVAL : t.animationTime;
    this.setMoveUpdateInterval(a, t.overshootAnimationTime, this.getCurveStrength(t));
    this._changeTime = this._lastUpdateTime > 0 ? this._lastUpdateTime : getTimer();
    this._locDelta.assign(r);
    this._locDelta.sub(this._loc);
    this.fixDeltaAndIntervalForOvershooting();
  }
  getCurveStrength(e) {
    return e.curveStrength;
  }
  getLocationOffset() {
    return null;
  }
  processVariableFxStatusMessage(e) {
    if (e instanceof RoomObjectVariableFxStatusUpdateMessage) {
      let t = getTimer();
      this.upsertVariableFxStatus(
        new VariableFxLogicStatus(
          e.configId,
          e.variableId,
          e.value,
          e.overrideMinValue,
          e.overrideMaxValue,
          e.extra,
          e.initialize,
          t,
        ),
        t,
      );
      this.updateVariableFxPublication(t, this.getVariableFxModelController());
      return true;
    }
    return e instanceof RoomObjectVariableFxStatusRemoveMessage
      ? (this.removeVariableFxStatus(e.configId, e.variableId),
        this.updateVariableFxPublication(getTimer(), this.getVariableFxModelController()),
        true)
      : false;
  }
  get variableFxLogicManager() {
    return null;
  }
  setVariableFxHolderHovered(e) {
    if (this._variableFxHolderHovered !== e) {
      this._variableFxHolderHovered = e;
      this._variableFxStatusesDirty = true;
    }
  }
  getEventTypes() {
    return this.getAllEventTypes(super.getEventTypes(), [RoomObjectMoveEvent.SLIDE_ANIMATION]);
  }
  update(e) {
    let t = this.object;
    let r = this.getLocationOffset();
    let a = t?.getModelController();
    if (a != null) {
      if (r != null) {
        if (this._liftAmount !== r.z) {
          this._liftAmount = r.z;
          a.setNumber(RoomObjectVariableEnum.FURNITURE_LIFT_AMOUNT, this._liftAmount);
        }
      } else {
        if (this._liftAmount !== 0) {
          this._liftAmount = 0;
          a.setNumber(RoomObjectVariableEnum.FURNITURE_LIFT_AMOUNT, this._liftAmount);
        }
      }
      this.updateVariableFxPublication(e, a);
    }
    if (this._locDelta.length > 0 || r != null) {
      let s = e - this._changeTime;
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
      if (r != null) {
        MovingObjectLogic.helper_vector.add(r);
      }
      if (!Number.isNaN(this._curveStrength) && this._curveStrength !== 0) {
        MovingObjectLogic.helper_vector.z += this.calculateCurveOffset(s, this._moveUpdateInterval);
      }
      t?.setLocation(MovingObjectLogic.helper_vector);
      if (s === this._moveUpdateInterval) {
        this._locDelta.assign(new Vector3d());
      }
      if (t != null && this.eventDispatcher != null) {
        this.eventDispatcher?.dispatchEvent?.(new RoomObjectMoveEvent(RoomObjectMoveEvent.SLIDE_ANIMATION, t));
      }
    }
    this._lastUpdateTime = e;
  }
  upsertVariableFxStatus(e, t) {
    if (this._variableFxStatuses == null) {
      this._variableFxStatuses = new HabboMap();
    }
    let r = this._variableFxStatuses.getValue(e.configId);
    let a = MovingObjectLogic.VARIABLE_FX_CHANGE_CREATED;
    if (r == null) {
      r = new HabboMap();
      this._variableFxStatuses.add(e.configId, r);
    }
    let s = r.getValue(e.variableId);
    if (s != null) {
      a = this.getVariableFxChangeMask(s.value, e.value);
      e.createdAt = s.createdAt;
      e.visibleUntilTime = s.visibleUntilTime;
      s.dispose();
      r.replace(e.variableId, e);
    } else {
      r.add(e.variableId, e);
    }
    e.updatedAt = t;
    e.updateId = ++this._variableFxStatusUpdateCounter;
    if (!e.isInitialize) {
      this.updateVariableFxVisibilityWindow(e, a, t);
    }
    this._variableFxStatusesDirty = true;
  }
  removeVariableFxStatus(e, t) {
    if (this._variableFxStatuses == null) return;
    let r = this._variableFxStatuses.getValue(e);
    if (r == null) return;
    let a = r.remove(t);
    if (a != null) {
      a.dispose();
      this._variableFxStatusesDirty = true;
    }
    if (r.length === 0) {
      this._variableFxStatuses.remove(e);
      r.dispose();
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
  updateVariableFxVisibilityWindow(e, t, r) {
    let a = this.getVariableFxConfig(e.configId);
    if (!(a == null || a.showMode !== MovingObjectLogic.VARIABLE_FX_SHOW_ON_CHANGE)) {
      if ((a.showOnChangeMask & t) !== 0) {
        e.visibleUntilTime = r + a.showDuration;
      }
    }
  }
  updateVariableFxPublication(e, t) {
    if (t == null) return;
    if (
      (this._variableFxStatuses == null || this._variableFxStatuses.length === 0) &&
      this._publishedVariableFxStatusData == null
    ) {
      this._variableFxStatusesDirty = false;
      this._nextVariableFxVisibilityChangeTime = 0;
      return;
    }
    let r = this.variableFxLogicManager;
    let a = r == null ? -1 : r.updateId;
    if (this._lastVariableFxConfigUpdateId !== a) {
      this._lastVariableFxConfigUpdateId = a;
      this._variableFxStatusesDirty = true;
    }
    !(
      !this._variableFxStatusesDirty &&
      (this._nextVariableFxVisibilityChangeTime <= 0 || e < this._nextVariableFxVisibilityChangeTime)
    ) && this.publishVariableFxStatuses(e, t);
  }
  publishVariableFxStatuses(e, t) {
    let r = new HabboMap();
    let a = 0;
    let s = null;
    for (let d of this._variableFxStatuses?.getKeys() ?? []) {
      let c = this.getVariableFxConfig(d);
      let f = this._variableFxStatuses.getValue(d);
      if (!(c == null || f == null))
        for (let l of f.getKeys()) {
          let b = f.getValue(l);
          if (b == null) continue;
          let _ = this.isVariableFxStatusVisible(b, c, e);
          let u = r.getValue(d);
          if (u == null) {
            u = new HabboMap();
            r.add(d, u);
          }
          let p = new VariableFxStatusModelEntry(
            b.configId,
            b.variableId,
            b.createdAt,
            b.updateId,
            b.value,
            b.overrideMinValue,
            b.overrideMaxValue,
            b.extra.clone(),
            b.isInitialize || !_,
            !_,
          );
          u.add(l, p);
          if (
            _ &&
            c.showMode === MovingObjectLogic.VARIABLE_FX_SHOW_ON_CHANGE &&
            (!this._variableFxHolderHovered || !c.showOnMouseHover) &&
            b.visibleUntilTime > e &&
            (a <= 0 || b.visibleUntilTime < a)
          ) {
            a = b.visibleUntilTime;
          }
        }
    }
    if (r.length > 0) {
      s = new VariableFxStatusModelData(++this._variableFxPublishCounter, r);
    } else {
      r.dispose();
    }
    if (this._publishedVariableFxStatusData == null && s == null) {
      this._variableFxStatusesDirty = false;
      this._nextVariableFxVisibilityChangeTime = a;
      return;
    }
    let o = this._publishedVariableFxStatusData;
    this._publishedVariableFxStatusData = s;
    t.setObject(RoomObjectVariableEnum.VARIABLE_FX_STATUSES, s);
    o?.dispose();
    this._variableFxStatusesDirty = false;
    this._nextVariableFxVisibilityChangeTime = a;
  }
  isVariableFxStatusVisible(e, t, r) {
    return t.showMode === MovingObjectLogic.VARIABLE_FX_SHOW_ALWAYS ||
      (t.showOnMouseHover && this._variableFxHolderHovered)
      ? true
      : t.showMode === MovingObjectLogic.VARIABLE_FX_SHOW_ON_CHANGE && e.visibleUntilTime > r;
  }
  getVariableFxConfig(e) {
    return this.variableFxLogicManager?.getConfig(e) ?? null;
  }
  clearPublishedVariableFxStatusData() {
    let e = this.getVariableFxModelController();
    if (e != null && this._publishedVariableFxStatusData != null) {
      e.setObject(RoomObjectVariableEnum.VARIABLE_FX_STATUSES, null);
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

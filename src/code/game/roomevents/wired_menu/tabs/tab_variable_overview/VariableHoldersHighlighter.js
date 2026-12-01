var VariableHoldersHighlighter = class {
  constructor(e) {
    this._roomEvents = e;
    let t = new GlowFilter(12318714, 1, 4, 4, 4, 1, true, false);
    let r = new FlashColorMatrixFilter([0.9, 0, 0, 0, 0, 0, 1, 0, 0, 40, 0, 0, 1, 0, 80, 0, 0, 0, 0.85, 0]);
    this._filter = [r, t];
    this._roomEvents.roomEngine.events.addEventListener?.(RoomEngineObjectEvent.REMOVED, this.onRoomObjectRemoved);
  }
  static {
    __name(this, "VariableHoldersHighlighter");
  }
  _disposed = false;
  _highlightedFurniValues = new Map();
  _highlightedUserValues = new Map();
  _filter;
  _recycledBubbles = [];
  _assignedBubbles = new HabboMap();
  get disposed() {
    return this._disposed;
  }
  highlightObject(e, t) {
    let r = true;
    if (this._highlightedFurniValues.has(e)) {
      if (this._highlightedFurniValues.get(e) === t) return;
      r = false;
    }
    let a = this.getFurniRoomObject(e);
    if (a != null) {
      this.setFurniObjectHighlightAndValue(r, a, t);
      this._highlightedFurniValues.set(e, t);
    }
  }
  highlightUser(e, t) {
    let r = true;
    if (this._highlightedUserValues.has(e)) {
      if (this._highlightedUserValues.get(e) === t) return;
      r = false;
    }
    let a = this._roomEvents.roomSession.userDataManager.getUserDataByIndex(e);
    if (a == null) return;
    let s = this.getUserRoomObject(e);
    if (s != null) {
      if (a.type === RoomObjectTypeEnum.OBJECT_TYPE_PET) {
        this.setFurniObjectHighlightAndValue(r, s, t);
      } else {
        this.setUserObjectHighlightAndValue(r, s, t);
      }
      this._highlightedUserValues.set(e, t);
    }
  }
  removeRemovedHolders(e, t) {
    let r = [];
    for (let s of this._highlightedFurniValues.keys())
      if (!e.has(s)) {
        let o = this.getFurniRoomObject(s);
        if (o != null) {
          this.removeFurniObjectHighlightAndValue(o);
          RoomObjectHighLighter.removeFiltersFromFurni(o, this._filter);
        }
        r.push(s);
      }
    for (let s of r) this._highlightedFurniValues.delete(s);
    let a = [];
    for (let s of this._highlightedUserValues.keys())
      if (!t.has(s)) {
        let o = this.getUserRoomObject(s);
        let d = this._roomEvents.roomSession.userDataManager.getUserDataByIndex(s);
        if (o != null && d != null) {
          if (d.type === RoomObjectTypeEnum.OBJECT_TYPE_PET) {
            this.removeFurniObjectHighlightAndValue(o);
          } else {
            this.removeUserObjectHighlightAndValue(o);
          }
        }
        a.push(s);
      }
    for (let s of a) this._highlightedUserValues.delete(s);
  }
  clear() {
    this.removeRemovedHolders(new Set(), new Set());
  }
  update(e) {
    for (let t of this._assignedBubbles.getValues()) t.update(e);
  }
  dispose() {
    if (!this._disposed) {
      this.clear();
      this._roomEvents.roomEngine.events.removeEventListener?.(RoomEngineObjectEvent.REMOVED, this.onRoomObjectRemoved);
      for (let e of this._recycledBubbles) e.dispose();
      for (let e of this._assignedBubbles.getValues()) e.dispose();
      this._recycledBubbles = [];
      this._assignedBubbles.dispose();
      this._roomEvents = null;
      this._disposed = true;
    }
  }
  setFurniObjectHighlightAndValue(e, t, r) {
    if (e) {
      RoomObjectHighLighter.addFiltersToFurni(t, this._filter);
    }
    this.updateBubbleForObject(t, r);
  }
  setUserObjectHighlightAndValue(e, t, r) {
    if (e) {
      t.getModelController().setNumber(RoomObjectVariableEnum.AVATAR_WIRED_VARIABLE_HOLDER_HIGHLIGHT, 1);
    }
    this.updateBubbleForObject(t, r, true);
  }
  onRoomObjectRemoved = __name((e) => {
    for (let t = 0; t < this._assignedBubbles.length; t += 1) {
      let r = this._assignedBubbles.getWithIndex(t);
      if (r != null && r.objectId === e.objectId && r.category === e.category) {
        this._assignedBubbles.remove(this._assignedBubbles.getKey(t));
        r.setInactive();
        this._recycledBubbles.push(r);
        t -= 1;
      }
    }
  }, "onRoomObjectRemoved");
  updateBubbleForObject(e, t, r = false) {
    let a = this._assignedBubbles.getValue(e) ?? null;
    if (t == null && a != null) {
      this.recycleBubbleForObject(e);
    } else {
      if (t != null && a != null) {
        a.updateValue(t);
      } else {
        if (t != null && a == null) {
          this.reuseOrCreateBubble(t, e, e.getId(), this.roomEngineServices.getRoomObjectCategory(e.getType()), r);
        }
      }
    }
  }
  get roomEngineServices() {
    return this._roomEvents.roomEngine;
  }
  removeFurniObjectHighlightAndValue(e) {
    RoomObjectHighLighter.removeFiltersFromFurni(e, this._filter);
    this.recycleBubbleForObject(e);
  }
  removeUserObjectHighlightAndValue(e) {
    e.getModelController().setNumber(RoomObjectVariableEnum.AVATAR_WIRED_VARIABLE_HOLDER_HIGHLIGHT, 0);
    this.recycleBubbleForObject(e);
  }
  recycleBubbleForObject(e) {
    let t = this._assignedBubbles.remove(e);
    if (t != null) {
      t.setInactive();
      this._recycledBubbles.push(t);
    }
  }
  reuseOrCreateBubble(e, t, r, a, s) {
    let o;
    if (this._recycledBubbles.length > 0) {
      o = this._recycledBubbles.pop();
    } else {
      o = new VariableInfoBubbleView(this._roomEvents);
    }
    this._assignedBubbles.add(t, o);
    o.setActive(e, r, a, s);
    return o;
  }
  getFurniRoomObject(e) {
    return e < 0
      ? ((e = -e),
        this._roomEvents.roomEngine.getRoomObject(
          this._roomEvents.roomId,
          e,
          RoomObjectCategoryEnum.OBJECT_CATEGORY_WALLITEM,
        ))
      : this._roomEvents.roomEngine.getRoomObject(
          this._roomEvents.roomId,
          e,
          RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE,
        );
  }
  getUserRoomObject(e) {
    return this._roomEvents.roomEngine.getRoomObject(
      this._roomEvents.roomId,
      e,
      RoomObjectCategoryEnum.OBJECT_CATEGORY_USER,
    );
  }
};

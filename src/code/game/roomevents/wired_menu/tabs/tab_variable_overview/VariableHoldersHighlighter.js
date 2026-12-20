var VariableHoldersHighlighter = class {
  constructor(roomEvents) {
    this._roomEvents = roomEvents;
    let glowFilter = new GlowFilter(12318714, 1, 4, 4, 4, 1, true, false);
    let flashColorMatrixFilter = new FlashColorMatrixFilter([
      0.9, 0, 0, 0, 0, 0, 1, 0, 0, 40, 0, 0, 1, 0, 80, 0, 0, 0, 0.85, 0,
    ]);
    this._filter = [flashColorMatrixFilter, glowFilter];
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
    let furniRoomObject = this.getFurniRoomObject(e);
    if (furniRoomObject != null) {
      this.setFurniObjectHighlightAndValue(r, furniRoomObject, t);
      this._highlightedFurniValues.set(e, t);
    }
  }
  highlightUser(e, t) {
    let r = true;
    if (this._highlightedUserValues.has(e)) {
      if (this._highlightedUserValues.get(e) === t) return;
      r = false;
    }
    let userDataByIndex = this._roomEvents.roomSession.userDataManager.getUserDataByIndex(e);
    if (userDataByIndex == null) return;
    let userRoomObject = this.getUserRoomObject(e);
    if (userRoomObject != null) {
      if (userDataByIndex.type === RoomObjectTypeEnum.OBJECT_TYPE_PET) {
        this.setFurniObjectHighlightAndValue(r, userRoomObject, t);
      } else {
        this.setUserObjectHighlightAndValue(r, userRoomObject, t);
      }
      this._highlightedUserValues.set(e, t);
    }
  }
  removeRemovedHolders(e, t) {
    let r = [];
    for (let s of this._highlightedFurniValues.keys())
      if (!e.has(s)) {
        let furniRoomObject = this.getFurniRoomObject(s);
        if (furniRoomObject != null) {
          this.removeFurniObjectHighlightAndValue(furniRoomObject);
          RoomObjectHighLighter.removeFiltersFromFurni(furniRoomObject, this._filter);
        }
        r.push(s);
      }
    for (let s of r) this._highlightedFurniValues.delete(s);
    let a = [];
    for (let s of this._highlightedUserValues.keys())
      if (!t.has(s)) {
        let userRoomObject = this.getUserRoomObject(s);
        let userDataByIndex = this._roomEvents.roomSession.userDataManager.getUserDataByIndex(s);
        if (userRoomObject != null && userDataByIndex != null) {
          if (userDataByIndex.type === RoomObjectTypeEnum.OBJECT_TYPE_PET) {
            this.removeFurniObjectHighlightAndValue(userRoomObject);
          } else {
            this.removeUserObjectHighlightAndValue(userRoomObject);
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
  setFurniObjectHighlightAndValue(e, roomObject, r) {
    if (e) {
      RoomObjectHighLighter.addFiltersToFurni(roomObject, this._filter);
    }
    this.updateBubbleForObject(roomObject, r);
  }
  setUserObjectHighlightAndValue(e, roomObject, r) {
    if (e) {
      roomObject.getModelController().setNumber(RoomObjectVariableEnum.AVATAR_WIRED_VARIABLE_HOLDER_HIGHLIGHT, 1);
    }
    this.updateBubbleForObject(roomObject, r, true);
  }
  onRoomObjectRemoved = __name((e) => {
    for (let t = 0; t < this._assignedBubbles.length; t += 1) {
      let withIndex = this._assignedBubbles.getWithIndex(t);
      if (withIndex != null && withIndex.objectId === e.objectId && withIndex.category === e.category) {
        this._assignedBubbles.remove(this._assignedBubbles.getKey(t));
        withIndex.setInactive();
        this._recycledBubbles.push(withIndex);
        t -= 1;
      }
    }
  }, "onRoomObjectRemoved");
  updateBubbleForObject(roomObject, t, r = false) {
    let value = this._assignedBubbles.getValue(roomObject) ?? null;
    if (t == null && value != null) {
      this.recycleBubbleForObject(roomObject);
    } else {
      if (t != null && value != null) {
        value.updateValue(t);
      } else {
        if (t != null && value == null) {
          this.reuseOrCreateBubble(
            t,
            roomObject,
            roomObject.getId(),
            this.roomEngineServices.getRoomObjectCategory(roomObject.getType()),
            r,
          );
        }
      }
    }
  }
  get roomEngineServices() {
    return this._roomEvents.roomEngine;
  }
  removeFurniObjectHighlightAndValue(roomObject) {
    RoomObjectHighLighter.removeFiltersFromFurni(roomObject, this._filter);
    this.recycleBubbleForObject(roomObject);
  }
  removeUserObjectHighlightAndValue(roomObject) {
    roomObject.getModelController().setNumber(RoomObjectVariableEnum.AVATAR_WIRED_VARIABLE_HOLDER_HIGHLIGHT, 0);
    this.recycleBubbleForObject(roomObject);
  }
  recycleBubbleForObject(roomObject) {
    let t = this._assignedBubbles.remove(roomObject);
    if (t != null) {
      t.setInactive();
      this._recycledBubbles.push(t);
    }
  }
  reuseOrCreateBubble(e, roomObject, r, a, s) {
    let o;
    if (this._recycledBubbles.length > 0) {
      o = this._recycledBubbles.pop();
    } else {
      o = new VariableInfoBubbleView(this._roomEvents);
    }
    this._assignedBubbles.add(roomObject, o);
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

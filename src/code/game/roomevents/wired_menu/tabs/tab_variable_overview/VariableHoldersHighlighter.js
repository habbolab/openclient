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
  highlightObject(objectId, value) {
    let isNewHighlight = true;
    if (this._highlightedFurniValues.has(objectId)) {
      if (this._highlightedFurniValues.get(objectId) === value) return;
      isNewHighlight = false;
    }
    let furniRoomObject = this.getFurniRoomObject(objectId);
    if (furniRoomObject != null) {
      this.setFurniObjectHighlightAndValue(isNewHighlight, furniRoomObject, value);
      this._highlightedFurniValues.set(objectId, value);
    }
  }
  highlightUser(userIndex, value) {
    let isNewHighlight = true;
    if (this._highlightedUserValues.has(userIndex)) {
      if (this._highlightedUserValues.get(userIndex) === value) return;
      isNewHighlight = false;
    }
    let userDataByIndex = this._roomEvents.roomSession.userDataManager.getUserDataByIndex(userIndex);
    if (userDataByIndex == null) return;
    let userRoomObject = this.getUserRoomObject(userIndex);
    if (userRoomObject != null) {
      if (userDataByIndex.type === RoomObjectTypeEnum.OBJECT_TYPE_PET) {
        this.setFurniObjectHighlightAndValue(isNewHighlight, userRoomObject, value);
      } else {
        this.setUserObjectHighlightAndValue(isNewHighlight, userRoomObject, value);
      }
      this._highlightedUserValues.set(userIndex, value);
    }
  }
  removeRemovedHolders(furniIds, userIndexes) {
    let removedFurniIds = [];
    for (let furniId of this._highlightedFurniValues.keys())
      if (!furniIds.has(furniId)) {
        let furniRoomObject = this.getFurniRoomObject(furniId);
        if (furniRoomObject != null) {
          this.removeFurniObjectHighlightAndValue(furniRoomObject);
          RoomObjectHighLighter.removeFiltersFromFurni(furniRoomObject, this._filter);
        }
        removedFurniIds.push(furniId);
      }
    for (let furniId of removedFurniIds) this._highlightedFurniValues.delete(furniId);
    let removedUserIndexes = [];
    for (let userIndex of this._highlightedUserValues.keys())
      if (!userIndexes.has(userIndex)) {
        let userRoomObject = this.getUserRoomObject(userIndex);
        let userDataByIndex = this._roomEvents.roomSession.userDataManager.getUserDataByIndex(userIndex);
        if (userRoomObject != null && userDataByIndex != null) {
          if (userDataByIndex.type === RoomObjectTypeEnum.OBJECT_TYPE_PET) {
            this.removeFurniObjectHighlightAndValue(userRoomObject);
          } else {
            this.removeUserObjectHighlightAndValue(userRoomObject);
          }
        }
        removedUserIndexes.push(userIndex);
      }
    for (let userIndex of removedUserIndexes) this._highlightedUserValues.delete(userIndex);
  }
  clear() {
    this.removeRemovedHolders(new Set(), new Set());
  }
  update(deltaTime) {
    for (let bubble of this._assignedBubbles.getValues()) bubble.update(deltaTime);
  }
  dispose() {
    if (!this._disposed) {
      this.clear();
      this._roomEvents.roomEngine.events.removeEventListener?.(RoomEngineObjectEvent.REMOVED, this.onRoomObjectRemoved);
      for (let bubble of this._recycledBubbles) bubble.dispose();
      for (let bubble of this._assignedBubbles.getValues()) bubble.dispose();
      this._recycledBubbles = [];
      this._assignedBubbles.dispose();
      this._roomEvents = null;
      this._disposed = true;
    }
  }
  setFurniObjectHighlightAndValue(isNewHighlight, roomObject, value) {
    if (isNewHighlight) {
      RoomObjectHighLighter.addFiltersToFurni(roomObject, this._filter);
    }
    this.updateBubbleForObject(roomObject, value);
  }
  setUserObjectHighlightAndValue(isNewHighlight, roomObject, value) {
    if (isNewHighlight) {
      roomObject.getModelController().setNumber(RoomObjectVariableEnum.AVATAR_WIRED_VARIABLE_HOLDER_HIGHLIGHT, 1);
    }
    this.updateBubbleForObject(roomObject, value, true);
  }
  onRoomObjectRemoved = __name((event) => {
    for (let index = 0; index < this._assignedBubbles.length; index += 1) {
      let withIndex = this._assignedBubbles.getWithIndex(index);
      if (withIndex != null && withIndex.objectId === event.objectId && withIndex.category === event.category) {
        this._assignedBubbles.remove(this._assignedBubbles.getKey(index));
        withIndex.setInactive();
        this._recycledBubbles.push(withIndex);
        index -= 1;
      }
    }
  }, "onRoomObjectRemoved");
  updateBubbleForObject(roomObject, newValue, isUserObject = false) {
    let value = this._assignedBubbles.getValue(roomObject) ?? null;
    if (newValue == null && value != null) {
      this.recycleBubbleForObject(roomObject);
    } else {
      if (newValue != null && value != null) {
        value.updateValue(newValue);
      } else {
        if (newValue != null && value == null) {
          this.reuseOrCreateBubble(
            newValue,
            roomObject,
            roomObject.getId(),
            this.roomEngineServices.getRoomObjectCategory(roomObject.getType()),
            isUserObject,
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
    let bubble = this._assignedBubbles.remove(roomObject);
    if (bubble != null) {
      bubble.setInactive();
      this._recycledBubbles.push(bubble);
    }
  }
  reuseOrCreateBubble(value, roomObject, objectId, category, isUserObject) {
    let bubble;
    if (this._recycledBubbles.length > 0) {
      bubble = this._recycledBubbles.pop();
    } else {
      bubble = new VariableInfoBubbleView(this._roomEvents);
    }
    this._assignedBubbles.add(roomObject, bubble);
    bubble.setActive(value, objectId, category, isUserObject);
    return bubble;
  }
  getFurniRoomObject(objectId) {
    return objectId < 0
      ? ((objectId = -objectId),
        this._roomEvents.roomEngine.getRoomObject(
          this._roomEvents.roomId,
          objectId,
          RoomObjectCategoryEnum.OBJECT_CATEGORY_WALLITEM,
        ))
      : this._roomEvents.roomEngine.getRoomObject(
          this._roomEvents.roomId,
          objectId,
          RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE,
        );
  }
  getUserRoomObject(userIndex) {
    return this._roomEvents.roomEngine.getRoomObject(
      this._roomEvents.roomId,
      userIndex,
      RoomObjectCategoryEnum.OBJECT_CATEGORY_USER,
    );
  }
};

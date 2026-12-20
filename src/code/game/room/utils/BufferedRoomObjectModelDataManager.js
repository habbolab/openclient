var BufferedRoomObjectModelDataManager = class BufferedRoomObjectModelDataManager {
  static {
    __name(this, "BufferedRoomObjectModelDataManager");
  }
  _rooms = new HabboMap();
  _events = new EventDispatcher();
  _disposed = false;
  get disposed() {
    return this._disposed;
  }
  get events() {
    return this._events;
  }
  setData(roomId, objectId, category, dataType, data) {
    if (data == null) {
      this.removeData(roomId, objectId, category, dataType);
      return;
    }
    let dataByType = this.getDataByType(roomId, objectId, category, true);
    if (dataByType.hasKey(dataType)) {
      dataByType.replace(dataType, data);
    } else {
      dataByType.add(dataType, data);
    }
  }
  getData(roomId, objectId, category, dataType) {
    let dataByType = this.getDataByType(roomId, objectId, category, false);
    return dataByType == null ? null : dataByType.getValue(dataType);
  }
  removeData(roomId, objectId, category, dataType) {
    let dataByType = this.getDataByType(roomId, objectId, category, false);
    if (dataByType == null) return null;
    let removedData = dataByType.remove(dataType);
    if (dataByType.length === 0) {
      this.removeObjectData(roomId, objectId, category, dataByType);
    }
    return removedData;
  }
  clearDataType(roomId, dataType) {
    roomId |= 0;
    let value = this._rooms.getValue(roomId);
    if (value != null) {
      for (let i = value.length - 1; i >= 0; i--) {
        let key = value.getKey(i);
        let withIndex = value.getWithIndex(i);
        for (let j = withIndex.length - 1; j >= 0; j--) {
          let key = withIndex.getKey(j);
          let dataByType = withIndex.getWithIndex(j);
          dataByType.remove(dataType);
          if (dataByType.length === 0) {
            withIndex.remove(key);
            dataByType.dispose();
          }
        }
        if (withIndex.length === 0) {
          value.remove(key);
          withIndex.dispose();
        }
      }
      if (value.length === 0) {
        this._rooms.remove(roomId);
        value.dispose();
      }
    }
  }
  clearObject(roomId, objectId, category) {
    let dataByType = this.getDataByType(roomId, objectId, category, false);
    if (dataByType != null) {
      this.removeObjectData(roomId, objectId, category, dataByType);
    }
  }
  clearRoom(roomId) {
    let roomData = this._rooms.remove(roomId | 0);
    if (roomData != null) {
      BufferedRoomObjectModelDataManager.disposeRoomData(roomData);
    }
  }
  captureObject(roomId, objectId, category, roomObjectController) {
    this._events.dispatchEvent(
      new BufferedRoomObjectModelDataEvent(
        BufferedRoomObjectModelDataEvent.CAPTURE,
        roomId,
        objectId,
        category,
        roomObjectController,
      ),
    );
  }
  restoreObject(roomId, objectId, category, roomObjectController) {
    let dataByType = this.getDataByType(roomId, objectId, category, false);
    if (dataByType == null) return;
    let dataTypes = [];
    for (let i = 0; i < dataByType.length; i++) dataTypes.push(String(dataByType.getKey(i)));
    for (let dataType of dataTypes) {
      let data = this.getData(roomId, objectId, category, dataType);
      if (data == null) continue;
      let bufferedRoomObjectModelDataEvent = new BufferedRoomObjectModelDataEvent(
        BufferedRoomObjectModelDataEvent.RESTORE,
        roomId,
        objectId,
        category,
        roomObjectController,
        dataType,
        data,
      );
      this._events.dispatchEvent(bufferedRoomObjectModelDataEvent);
      if (bufferedRoomObjectModelDataEvent.restored && this.getData(roomId, objectId, category, dataType) === data) {
        this.removeData(roomId, objectId, category, dataType);
      }
    }
  }
  dispose() {
    if (!this._disposed) {
      for (; this._rooms.length > 0;) this.clearRoom(this._rooms.getKey(0));
      this._rooms.dispose();
      this._rooms = null;
      this._events = null;
      this._disposed = true;
    }
  }
  getDataByType(roomId, objectId, category, create) {
    roomId |= 0;
    objectId |= 0;
    category |= 0;
    let roomData = this._rooms.getValue(roomId);
    if (roomData == null) {
      if (!create) return null;
      roomData = new HabboMap();
      this._rooms.add(roomId, roomData);
    }
    let categoryData = roomData.getValue(category);
    if (categoryData == null) {
      if (!create) return null;
      categoryData = new HabboMap();
      roomData.add(category, categoryData);
    }
    let dataByType = categoryData.getValue(objectId);
    if (dataByType == null && create) {
      dataByType = new HabboMap();
      categoryData.add(objectId, dataByType);
    }
    return dataByType ?? null;
  }
  removeObjectData(roomId, objectId, category, map) {
    roomId |= 0;
    objectId |= 0;
    category |= 0;
    let value = this._rooms.getValue(roomId);
    let categoryObjects = value.getValue(category);
    categoryObjects.remove(objectId);
    map.dispose();
    if (categoryObjects.length === 0) {
      value.remove(category);
      categoryObjects.dispose();
    }
    if (value.length === 0) {
      this._rooms.remove(roomId);
      value.dispose();
    }
  }
  static disposeRoomData(map) {
    for (let i = 0; i < map.length; i++) {
      let withIndex = map.getWithIndex(i);
      for (let j = 0; j < withIndex.length; j++) withIndex.getWithIndex(j).dispose();
      withIndex.dispose();
    }
    map.dispose();
  }
};

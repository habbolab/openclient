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
  setData(e, t, r, a, s) {
    if (s == null) {
      this.removeData(e, t, r, a);
      return;
    }
    let dataByType = this.getDataByType(e, t, r, true);
    if (dataByType.hasKey(a)) {
      dataByType.replace(a, s);
    } else {
      dataByType.add(a, s);
    }
  }
  getData(e, t, r, a) {
    let dataByType = this.getDataByType(e, t, r, false);
    return dataByType == null ? null : dataByType.getValue(a);
  }
  removeData(e, t, r, a) {
    let dataByType = this.getDataByType(e, t, r, false);
    if (dataByType == null) return null;
    let o = dataByType.remove(a);
    if (dataByType.length === 0) {
      this.removeObjectData(e, t, r, dataByType);
    }
    return o;
  }
  clearDataType(e, t) {
    e |= 0;
    let value = this._rooms.getValue(e);
    if (value != null) {
      for (let i = value.length - 1; i >= 0; i--) {
        let key = value.getKey(i);
        let withIndex = value.getWithIndex(i);
        for (let j = withIndex.length - 1; j >= 0; j--) {
          let key = withIndex.getKey(j);
          let withIndex2 = withIndex.getWithIndex(j);
          withIndex2.remove(t);
          if (withIndex2.length === 0) {
            withIndex.remove(key);
            withIndex2.dispose();
          }
        }
        if (withIndex.length === 0) {
          value.remove(key);
          withIndex.dispose();
        }
      }
      if (value.length === 0) {
        this._rooms.remove(e);
        value.dispose();
      }
    }
  }
  clearObject(e, t, r) {
    let dataByType = this.getDataByType(e, t, r, false);
    if (dataByType != null) {
      this.removeObjectData(e, t, r, dataByType);
    }
  }
  clearRoom(e) {
    let t = this._rooms.remove(e | 0);
    if (t != null) {
      BufferedRoomObjectModelDataManager.disposeRoomData(t);
    }
  }
  captureObject(e, t, r, roomObjectController) {
    this._events.dispatchEvent(
      new BufferedRoomObjectModelDataEvent(BufferedRoomObjectModelDataEvent.CAPTURE, e, t, r, roomObjectController),
    );
  }
  restoreObject(e, t, r, roomObjectController) {
    let dataByType = this.getDataByType(e, t, r, false);
    if (dataByType == null) return;
    let o = [];
    for (let i = 0; i < dataByType.length; i++) o.push(String(dataByType.getKey(i)));
    for (let d of o) {
      let data = this.getData(e, t, r, d);
      if (data == null) continue;
      let bufferedRoomObjectModelDataEvent = new BufferedRoomObjectModelDataEvent(
        BufferedRoomObjectModelDataEvent.RESTORE,
        e,
        t,
        r,
        roomObjectController,
        d,
        data,
      );
      this._events.dispatchEvent(bufferedRoomObjectModelDataEvent);
      if (bufferedRoomObjectModelDataEvent.restored && this.getData(e, t, r, d) === data) {
        this.removeData(e, t, r, d);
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
  getDataByType(e, t, r, a) {
    e |= 0;
    t |= 0;
    r |= 0;
    let s = this._rooms.getValue(e);
    if (s == null) {
      if (!a) return null;
      s = new HabboMap();
      this._rooms.add(e, s);
    }
    let o = s.getValue(r);
    if (o == null) {
      if (!a) return null;
      o = new HabboMap();
      s.add(r, o);
    }
    let d = o.getValue(t);
    if (d == null && a) {
      d = new HabboMap();
      o.add(t, d);
    }
    return d ?? null;
  }
  removeObjectData(e, t, r, map) {
    e |= 0;
    t |= 0;
    r |= 0;
    let value = this._rooms.getValue(e);
    let value2 = value.getValue(r);
    value2.remove(t);
    map.dispose();
    if (value2.length === 0) {
      value.remove(r);
      value2.dispose();
    }
    if (value.length === 0) {
      this._rooms.remove(e);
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

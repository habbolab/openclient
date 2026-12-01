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
    let o = this.getDataByType(e, t, r, true);
    if (o.hasKey(a)) {
      o.replace(a, s);
    } else {
      o.add(a, s);
    }
  }
  getData(e, t, r, a) {
    let s = this.getDataByType(e, t, r, false);
    return s == null ? null : s.getValue(a);
  }
  removeData(e, t, r, a) {
    let s = this.getDataByType(e, t, r, false);
    if (s == null) return null;
    let o = s.remove(a);
    if (s.length === 0) {
      this.removeObjectData(e, t, r, s);
    }
    return o;
  }
  clearDataType(e, t) {
    e |= 0;
    let r = this._rooms.getValue(e);
    if (r != null) {
      for (let a = r.length - 1; a >= 0; a--) {
        let s = r.getKey(a);
        let o = r.getWithIndex(a);
        for (let d = o.length - 1; d >= 0; d--) {
          let c = o.getKey(d);
          let f = o.getWithIndex(d);
          f.remove(t);
          if (f.length === 0) {
            o.remove(c);
            f.dispose();
          }
        }
        if (o.length === 0) {
          r.remove(s);
          o.dispose();
        }
      }
      if (r.length === 0) {
        this._rooms.remove(e);
        r.dispose();
      }
    }
  }
  clearObject(e, t, r) {
    let a = this.getDataByType(e, t, r, false);
    if (a != null) {
      this.removeObjectData(e, t, r, a);
    }
  }
  clearRoom(e) {
    let t = this._rooms.remove(e | 0);
    if (t != null) {
      BufferedRoomObjectModelDataManager.disposeRoomData(t);
    }
  }
  captureObject(e, t, r, a) {
    this._events.dispatchEvent(
      new BufferedRoomObjectModelDataEvent(BufferedRoomObjectModelDataEvent.CAPTURE, e, t, r, a),
    );
  }
  restoreObject(e, t, r, a) {
    let s = this.getDataByType(e, t, r, false);
    if (s == null) return;
    let o = [];
    for (let d = 0; d < s.length; d++) o.push(String(s.getKey(d)));
    for (let d of o) {
      let c = this.getData(e, t, r, d);
      if (c == null) continue;
      let f = new BufferedRoomObjectModelDataEvent(BufferedRoomObjectModelDataEvent.RESTORE, e, t, r, a, d, c);
      this._events.dispatchEvent(f);
      if (f.restored && this.getData(e, t, r, d) === c) {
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
  removeObjectData(e, t, r, a) {
    e |= 0;
    t |= 0;
    r |= 0;
    let s = this._rooms.getValue(e);
    let o = s.getValue(r);
    o.remove(t);
    a.dispose();
    if (o.length === 0) {
      s.remove(r);
      o.dispose();
    }
    if (s.length === 0) {
      this._rooms.remove(e);
      s.dispose();
    }
  }
  static disposeRoomData(e) {
    for (let t = 0; t < e.length; t++) {
      let r = e.getWithIndex(t);
      for (let a = 0; a < r.length; a++) r.getWithIndex(a).dispose();
      r.dispose();
    }
    e.dispose();
  }
};

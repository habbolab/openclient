var RoomRenderer = class {
  constructor(e) {
    this._component = e;
  }
  static {
    __name(this, "RoomRenderer");
  }
  _objects = new HabboMap();
  _canvases = new HabboMap();
  _disposed = false;
  _roomObjectVariableAccurateZ = null;
  get disposed() {
    return this._disposed;
  }
  get roomObjectVariableAccurateZ() {
    return this._roomObjectVariableAccurateZ;
  }
  set roomObjectVariableAccurateZ(e) {
    this._roomObjectVariableAccurateZ = e;
  }
  dispose() {
    if (!this._disposed) {
      for (let e = 0; e < this._canvases.length; e++) this._canvases.getWithIndex(e)?.dispose();
      this._canvases.dispose();
      this._objects.dispose();
      this._component = null;
      this._disposed = true;
    }
  }
  reset() {
    this._objects.reset();
  }
  getRoomObjectIdentifier(e) {
    return e != null ? String(e.getInstanceId()) : null;
  }
  feedRoomObject(e) {
    let t = this.getRoomObjectIdentifier(e);
    if (t != null && !this._objects.hasKey(t)) {
      this._objects.add(t, e);
    }
  }
  removeRoomObject(e) {
    let t = this.getRoomObjectIdentifier(e);
    if (t != null) {
      this._objects.remove(t);
      for (let r = 0; r < this._canvases.length; r++) this._canvases.getWithIndex(r)?.roomObjectRemoved(t);
    }
  }
  getRoomObject(e) {
    return this._objects.getValue(e) ?? null;
  }
  getRoomObjectWithIndex(e) {
    return this._objects.getWithIndex(e) ?? null;
  }
  getRoomObjectIdWithIndex(e) {
    return this._objects.getKey(e) ?? null;
  }
  getRoomObjectCount() {
    return this._objects.length;
  }
  render() {
    let e = getTimer();
    for (let t = this._canvases.length - 1; t >= 0; t--) this._canvases.getWithIndex(t)?.render(e);
  }
  createCanvas(e, t, r, a) {
    let s = String(e);
    let o = this._canvases.getValue(s) ?? null;
    if (o != null) {
      o.initialize(t, r);
      let c = o.geometry;
      if (c instanceof RoomGeometry) {
        c.scale = a;
      }
      return o;
    }
    let d = this.createCanvasInstance(e, t, r, a);
    this._canvases.add(s, d);
    return d;
  }
  getCanvas(e) {
    return this._canvases.getValue(String(e)) ?? null;
  }
  disposeCanvas(e) {
    (this._canvases.remove(String(e)) ?? null)?.dispose();
    return false;
  }
  update(e) {
    this.render();
    for (let t = this._canvases.length - 1; t >= 0; t--) this._canvases.getWithIndex(t)?.update();
  }
  createCanvasInstance(e, t, r, a) {
    return new RotatingRoomSpriteCanvas(this, e, t, r, a);
  }
};

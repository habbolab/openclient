var RoomRenderer = class {
  constructor(component) {
    this._component = component;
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
  set roomObjectVariableAccurateZ(roomObjectVariableAccurateZ) {
    this._roomObjectVariableAccurateZ = roomObjectVariableAccurateZ;
  }
  dispose() {
    if (!this._disposed) {
      for (let i = 0; i < this._canvases.length; i++) this._canvases.getWithIndex(i)?.dispose();
      this._canvases.dispose();
      this._objects.dispose();
      this._component = null;
      this._disposed = true;
    }
  }
  reset() {
    this._objects.reset();
  }
  getRoomObjectIdentifier(roomObject) {
    return roomObject != null ? String(roomObject.getInstanceId()) : null;
  }
  feedRoomObject(roomObject) {
    let roomObjectIdentifier = this.getRoomObjectIdentifier(roomObject);
    if (roomObjectIdentifier != null && !this._objects.hasKey(roomObjectIdentifier)) {
      this._objects.add(roomObjectIdentifier, roomObject);
    }
  }
  removeRoomObject(roomObject) {
    let roomObjectIdentifier = this.getRoomObjectIdentifier(roomObject);
    if (roomObjectIdentifier != null) {
      this._objects.remove(roomObjectIdentifier);
      for (let i = 0; i < this._canvases.length; i++)
        this._canvases.getWithIndex(i)?.roomObjectRemoved(roomObjectIdentifier);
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
    let timer = getTimer();
    for (let i = this._canvases.length - 1; i >= 0; i--) this._canvases.getWithIndex(i)?.render(timer);
  }
  createCanvas(e, t, r, a) {
    let s = String(e);
    let value = this._canvases.getValue(s) ?? null;
    if (value != null) {
      value.initialize(t, r);
      let geometry = value.geometry;
      if (geometry instanceof RoomGeometry) {
        geometry.scale = a;
      }
      return value;
    }
    let canvasInstance = this.createCanvasInstance(e, t, r, a);
    this._canvases.add(s, canvasInstance);
    return canvasInstance;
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
    for (let i = this._canvases.length - 1; i >= 0; i--) this._canvases.getWithIndex(i)?.update();
  }
  createCanvasInstance(e, t, r, a) {
    return new RotatingRoomSpriteCanvas(this, e, t, r, a);
  }
};

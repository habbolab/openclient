var RoomRenderer = class {
  constructor(component) {
    this._component = component;
  }
  static {
    __name(this, "RoomRenderer");
  }
  _objects = new HabboMap({ dynamicProperties: false });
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
  getRoomObject(identifier) {
    return this._objects.getValue(identifier) ?? null;
  }
  getRoomObjectWithIndex(index) {
    return this._objects.getWithIndex(index) ?? null;
  }
  getRoomObjectIdWithIndex(index) {
    return this._objects.getKey(index) ?? null;
  }
  getRoomObjectCount() {
    return this._objects.length;
  }
  render() {
    let timer = getTimer();
    for (let i = this._canvases.length - 1; i >= 0; i--) this._canvases.getWithIndex(i)?.render(timer);
  }
  createCanvas(canvasId, width, height, scale) {
    let canvasKey = String(canvasId);
    let value = this._canvases.getValue(canvasKey) ?? null;
    if (value != null) {
      value.initialize(width, height);
      let geometry = value.geometry;
      if (geometry instanceof RoomGeometry) {
        geometry.scale = scale;
      }
      return value;
    }
    let canvasInstance = this.createCanvasInstance(canvasId, width, height, scale);
    this._canvases.add(canvasKey, canvasInstance);
    return canvasInstance;
  }
  getCanvas(canvasId) {
    return this._canvases.getValue(String(canvasId)) ?? null;
  }
  disposeCanvas(canvasId) {
    (this._canvases.remove(String(canvasId)) ?? null)?.dispose();
    return false;
  }
  update(time) {
    this.render();
    for (let i = this._canvases.length - 1; i >= 0; i--) this._canvases.getWithIndex(i)?.update();
  }
  createCanvasInstance(canvasId, width, height, scale) {
    return new RotatingRoomSpriteCanvas(this, canvasId, width, height, scale);
  }
};

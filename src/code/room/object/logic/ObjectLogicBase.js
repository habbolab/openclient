var ObjectLogicBase = class {
  static {
    __name(this, "ObjectLogicBase");
  }
  _events = null;
  _object = null;
  get eventDispatcher() {
    return this._events;
  }
  set eventDispatcher(events) {
    this._events = events;
  }
  get object() {
    return this._object;
  }
  set object(object) {
    if (this._object !== object) {
      if (this._object != null) {
        this._object.setEventHandler(null);
      }
      if (object == null) {
        this.dispose();
        this._object = null;
      } else {
        this._object = object;
        this._object.setEventHandler(this);
      }
    }
  }
  getEventTypes() {
    return [];
  }
  getAllEventTypes(e, t) {
    let r = e.slice();
    for (let a of t)
      if (!r.includes(a)) {
        r.push(a);
      }
    return r;
  }
  dispose() {
    this._object = null;
  }
  mouseEvent(roomSpriteMouseEvent, roomGeometry) {}
  initialize(e) {}
  update(e) {}
  processUpdateMessage(roomObjectUpdateMessage) {
    if (roomObjectUpdateMessage != null && this._object != null) {
      if (roomObjectUpdateMessage.loc != null) {
        this._object.setLocation(roomObjectUpdateMessage.loc);
      }
      if (roomObjectUpdateMessage.dir != null) {
        this._object.setDirection(roomObjectUpdateMessage.dir);
      }
    }
  }
  useObject() {}
  tearDown() {}
  get widget() {
    return null;
  }
  get contextMenu() {
    return null;
  }
};

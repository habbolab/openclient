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
  getAllEventTypes(baseTypes, extraTypes) {
    let eventTypes = baseTypes.slice();
    for (let eventType of extraTypes)
      if (!eventTypes.includes(eventType)) {
        eventTypes.push(eventType);
      }
    return eventTypes;
  }
  dispose() {
    this._object = null;
  }
  mouseEvent(roomSpriteMouseEvent, roomGeometry) {}
  initialize(xml) {}
  update(time) {}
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

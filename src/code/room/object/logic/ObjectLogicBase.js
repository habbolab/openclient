var ObjectLogicBase = class {
  static {
    __name(this, "ObjectLogicBase");
  }
  _events = null;
  _object = null;
  get eventDispatcher() {
    return this._events;
  }
  set eventDispatcher(e) {
    this._events = e;
  }
  get object() {
    return this._object;
  }
  set object(e) {
    if (this._object !== e) {
      if (this._object != null) {
        this._object.setEventHandler(null);
      }
      if (e == null) {
        this.dispose();
        this._object = null;
      } else {
        this._object = e;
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
  mouseEvent(e, t) {}
  initialize(e) {}
  update(e) {}
  processUpdateMessage(e) {
    if (e != null && this._object != null) {
      if (e.loc != null) {
        this._object.setLocation(e.loc);
      }
      if (e.dir != null) {
        this._object.setDirection(e.dir);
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

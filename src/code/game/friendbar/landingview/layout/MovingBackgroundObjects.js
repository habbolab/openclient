var MovingBackgroundObjects = class MovingBackgroundObjects {
  constructor(e) {
    this._landingView = e;
    this.initializeObjectTypeMapping();
  }
  static {
    __name(this, "MovingBackgroundObjects");
  }
  static MAX_OBJECTS = 20;
  _objects = [];
  _objectTypeMapping = new HabboMap();
  _events = new EventDispatcher();
  _timingCode = "";
  get disposed() {
    return this._landingView == null;
  }
  dispose() {
    this._landingView = null;
    for (let e of this._objects) e.dispose();
    this._objects.length = 0;
    this._objectTypeMapping.reset();
  }
  initialize(e) {
    let t = e.findChildByName("moving_objects_container");
    if (!(t == null || this._objects.length > 0 || this._landingView == null))
      for (let r = 1; r <= MovingBackgroundObjects.MAX_OBJECTS; r++) {
        let a =
          this._timingCode.length === 0
            ? this._landingView.getProperty(`landing.view.bgobject.${r}`)
            : this._landingView.getProperty(`landing.view.${this._timingCode}.bgobject.${r}`);
        if (a.length === 0) continue;
        let s = this.getObjectByDataContent(r, a, t);
        if (s != null) {
          this._objects.push(s);
        }
      }
  }
  update(e) {
    for (let t of this._objects) t.update(e);
  }
  set timingCode(e) {
    this._timingCode = e;
  }
  initializeObjectTypeMapping() {
    this._objectTypeMapping.add(BackgroundObjectType.LINEAR, BackgroundObjectType.CLASS_LINEAR);
    this._objectTypeMapping.add(BackgroundObjectType.SPIRAL, BackgroundObjectType.CLASS_SPIRAL);
    this._objectTypeMapping.add(BackgroundObjectType.STATIC_ANIMATED, BackgroundObjectType.CLASS_STATIC_ANIMATED);
    this._objectTypeMapping.add(BackgroundObjectType.RANDOM_WALK, BackgroundObjectType.CLASS_RANDOM_WALK);
  }
  getObjectByDataContent(e, t, r) {
    let a = t.split(";");
    if (a.length < 2 || this._landingView == null) return null;
    let s = a[1];
    let o = this._objectTypeMapping.getValue(s);
    return o == null ? null : new o(e, r, this._events, this._landingView, t);
  }
};

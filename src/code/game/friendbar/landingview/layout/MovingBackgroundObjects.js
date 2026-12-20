var MovingBackgroundObjects = class MovingBackgroundObjects {
  constructor(landingView) {
    this._landingView = landingView;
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
    let childByName = e.findChildByName("moving_objects_container");
    if (!(childByName == null || this._objects.length > 0 || this._landingView == null))
      for (let i = 1; i <= MovingBackgroundObjects.MAX_OBJECTS; i++) {
        let a =
          this._timingCode.length === 0
            ? this._landingView.getProperty(`landing.view.bgobject.${i}`)
            : this._landingView.getProperty(`landing.view.${this._timingCode}.bgobject.${i}`);
        if (a.length === 0) continue;
        let objectByDataContent = this.getObjectByDataContent(i, a, childByName);
        if (objectByDataContent != null) {
          this._objects.push(objectByDataContent);
        }
      }
  }
  update(e) {
    for (let t of this._objects) t.update(e);
  }
  set timingCode(timingCode) {
    this._timingCode = timingCode;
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
    let value = this._objectTypeMapping.getValue(s);
    return value == null ? null : new value(e, r, this._events, this._landingView, t);
  }
};

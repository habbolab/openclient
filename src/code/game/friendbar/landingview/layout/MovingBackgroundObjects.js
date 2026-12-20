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
    for (let backgroundObject of this._objects) backgroundObject.dispose();
    this._objects.length = 0;
    this._objectTypeMapping.reset();
  }
  initialize(layoutWindow) {
    let movingObjectsContainer = layoutWindow.findChildByName("moving_objects_container");
    if (!(movingObjectsContainer == null || this._objects.length > 0 || this._landingView == null))
      for (let i = 1; i <= MovingBackgroundObjects.MAX_OBJECTS; i++) {
        let dataContent =
          this._timingCode.length === 0
            ? this._landingView.getProperty(`landing.view.bgobject.${i}`)
            : this._landingView.getProperty(`landing.view.${this._timingCode}.bgobject.${i}`);
        if (dataContent.length === 0) continue;
        let objectByDataContent = this.getObjectByDataContent(i, dataContent, movingObjectsContainer);
        if (objectByDataContent != null) {
          this._objects.push(objectByDataContent);
        }
      }
  }
  update(deltaTime) {
    for (let backgroundObject of this._objects) backgroundObject.update(deltaTime);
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
  getObjectByDataContent(index, dataContent, objectsContainer) {
    let parts = dataContent.split(";");
    if (parts.length < 2 || this._landingView == null) return null;
    let objectType = parts[1];
    let value = this._objectTypeMapping.getValue(objectType);
    return value == null ? null : new value(index, objectsContainer, this._events, this._landingView, dataContent);
  }
};

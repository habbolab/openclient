var RoomObject = class RoomObject {
  constructor(e, t, r) {
    this._id = e;
    this._type = r;
    this._stateValues = new Array(t).fill(0);
    this._model = new RoomObjectModel();
    this._instanceId = RoomObject._nextInstanceId++;
  }
  static {
    __name(this, "RoomObject");
  }
  static _nextInstanceId = 0;
  _loc = new Vector3d();
  _dir = new Vector3d();
  _locCopy = new Vector3d();
  _dirCopy = new Vector3d();
  _stateValues;
  _model;
  _visualization = null;
  _eventHandler = null;
  _updateID = 0;
  _avatarLibraryAssetName = "";
  _instanceId;
  _objectInitialized = false;
  dispose() {
    this._avatarLibraryAssetName = "";
    this.setVisualization(null);
    this.setEventHandler(null);
    this._model?.dispose();
    this._model = null;
  }
  setInitialized(e) {
    this._objectInitialized = e;
  }
  isInitialized() {
    return this._objectInitialized;
  }
  getId() {
    return this._id;
  }
  getInstanceId() {
    return this._instanceId;
  }
  getType() {
    return this._type;
  }
  getLocation() {
    this._locCopy.assign(this._loc);
    return this._locCopy;
  }
  getDirection() {
    this._dirCopy.assign(this._dir);
    return this._dirCopy;
  }
  getModel() {
    return this._model;
  }
  getModelController() {
    return this._model;
  }
  getState(e) {
    return e >= 0 && e < this._stateValues.length ? (this._stateValues[e] ?? -1) : -1;
  }
  getVisualization() {
    return this._visualization;
  }
  setLocation(e) {
    if (this._loc.x !== e.x || this._loc.y !== e.y || this._loc.z !== e.z) {
      this._loc.x = e.x;
      this._loc.y = e.y;
      this._loc.z = e.z;
      this._updateID++;
    }
  }
  setDirection(e) {
    if (this._dir.x !== e.x || this._dir.y !== e.y || this._dir.z !== e.z) {
      this._dir.x = ((e.x % 360) + 360) % 360;
      this._dir.y = ((e.y % 360) + 360) % 360;
      this._dir.z = ((e.z % 360) + 360) % 360;
      this._updateID++;
    }
  }
  setState(e, t) {
    return t < 0 || t >= this._stateValues.length
      ? false
      : (this._stateValues[t] !== e && ((this._stateValues[t] = e), this._updateID++), true);
  }
  setVisualization(e) {
    if (e !== this._visualization) {
      this._visualization?.dispose();
      this._visualization = e;
      if (this._visualization != null) {
        this._visualization.object = this;
      }
    }
  }
  setEventHandler(e) {
    if (e === this._eventHandler) return;
    let t = this._eventHandler;
    let r = TypeCast.as({
      value: e,
      guard: __name((a) => a != null && typeof a.transferStateFrom == "function", "guard"),
    });
    if (t != null && r != null) {
      r.transferStateFrom(t);
    }
    if (t != null) {
      this._eventHandler = null;
      t.object = null;
    }
    this._eventHandler = e;
    if (this._eventHandler != null) {
      this._eventHandler.object = this;
    }
  }
  getEventHandler() {
    return this._eventHandler;
  }
  getUpdateID() {
    return this._updateID;
  }
  getMouseHandler() {
    return this.getEventHandler();
  }
  getAvatarLibraryAssetName() {
    if (this._avatarLibraryAssetName.length === 0) {
      this._avatarLibraryAssetName = `avatar_${this.getId()}`;
    }
    return this._avatarLibraryAssetName;
  }
  tearDown() {
    this._eventHandler?.tearDown();
  }
};

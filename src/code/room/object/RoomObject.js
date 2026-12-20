var RoomObject = class RoomObject {
  constructor(id, stateCount, type) {
    this._id = id;
    this._type = type;
    this._stateValues = new Array(stateCount).fill(0);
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
  setInitialized(objectInitialized) {
    this._objectInitialized = objectInitialized;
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
  getState(index) {
    return index >= 0 && index < this._stateValues.length ? (this._stateValues[index] ?? -1) : -1;
  }
  getVisualization() {
    return this._visualization;
  }
  setLocation(vector3d) {
    if (this._loc.x !== vector3d.x || this._loc.y !== vector3d.y || this._loc.z !== vector3d.z) {
      this._loc.x = vector3d.x;
      this._loc.y = vector3d.y;
      this._loc.z = vector3d.z;
      this._updateID++;
    }
  }
  setDirection(vector3d) {
    if (this._dir.x !== vector3d.x || this._dir.y !== vector3d.y || this._dir.z !== vector3d.z) {
      this._dir.x = ((vector3d.x % 360) + 360) % 360;
      this._dir.y = ((vector3d.y % 360) + 360) % 360;
      this._dir.z = ((vector3d.z % 360) + 360) % 360;
      this._updateID++;
    }
  }
  setState(value, index) {
    return index < 0 || index >= this._stateValues.length
      ? false
      : (this._stateValues[index] !== value && ((this._stateValues[index] = value), this._updateID++), true);
  }
  setVisualization(visualization) {
    if (visualization !== this._visualization) {
      this._visualization?.dispose();
      this._visualization = visualization;
      if (this._visualization != null) {
        this._visualization.object = this;
      }
    }
  }
  setEventHandler(eventHandler) {
    if (eventHandler === this._eventHandler) return;
    let previousHandler = this._eventHandler;
    let typedHandler = TypeCast.as({
      value: eventHandler,
      guard: __name((candidate) => candidate != null && typeof candidate.transferStateFrom == "function", "guard"),
    });
    if (previousHandler != null && typedHandler != null) {
      typedHandler.transferStateFrom(previousHandler);
    }
    if (previousHandler != null) {
      this._eventHandler = null;
      previousHandler.object = null;
    }
    this._eventHandler = eventHandler;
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

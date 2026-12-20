var SelectedRoomObjectData = class {
  static {
    __name(this, "SelectedRoomObjectData");
  }
  _id = 0;
  _category = 0;
  _operation = "";
  _loc = null;
  _dir = null;
  _typeId = 0;
  _instanceData = null;
  _stuffData = null;
  _state = -1;
  _animFrame = -1;
  _posture = null;
  constructor(
    id,
    category,
    operation,
    loc,
    dir,
    typeId = 0,
    instanceData = null,
    stuffData = null,
    state = -1,
    animFrame = -1,
    posture = null,
  ) {
    this._id = id;
    this._category = category;
    this._operation = operation;
    this._loc = new Vector3d();
    this._loc.assign(loc);
    this._dir = new Vector3d();
    this._dir.assign(dir);
    this._typeId = typeId;
    this._instanceData = instanceData;
    this._stuffData = stuffData;
    this._state = state;
    this._animFrame = animFrame;
    this._posture = posture;
  }
  get id() {
    return this._id;
  }
  get category() {
    return this._category;
  }
  get operation() {
    return this._operation;
  }
  get loc() {
    return this._loc;
  }
  get dir() {
    return this._dir;
  }
  get typeId() {
    return this._typeId;
  }
  get instanceData() {
    return this._instanceData;
  }
  get stuffData() {
    return this._stuffData;
  }
  get state() {
    return this._state;
  }
  get animFrame() {
    return this._animFrame;
  }
  get posture() {
    return this._posture;
  }
  dispose() {
    this._loc = null;
    this._dir = null;
  }
};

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
  constructor(e, t, r, a, s, o = 0, d = null, c = null, f = -1, l = -1, b = null) {
    this._id = e;
    this._category = t;
    this._operation = r;
    this._loc = new Vector3d();
    this._loc.assign(a);
    this._dir = new Vector3d();
    this._dir.assign(s);
    this._typeId = o;
    this._instanceData = d;
    this._stuffData = c;
    this._state = f;
    this._animFrame = l;
    this._posture = b;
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

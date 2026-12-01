var RoomObjectMouseEvent = class extends RoomObjectEvent {
  constructor(t, r, a, s = false, o = false, d = false, c = false, f = false, l = false) {
    super(t, r, f, l);
    this._eventId = a;
    this._altKey = s;
    this._ctrlKey = o;
    this._shiftKey = d;
    this._buttonDown = c;
  }
  static {
    __name(this, "RoomObjectMouseEvent");
  }
  static ROOM_OBJECT_MOUSE_CLICK = "ROE_MOUSE_CLICK";
  static ROOM_OBJECT_MOUSE_DOUBLE_CLICK = "ROE_MOUSE_DOUBLE_CLICK";
  static ROOM_OBJECT_MOUSE_DOWN = "ROE_MOUSE_DOWN";
  static ROOM_OBJECT_MOUSE_ENTER = "ROE_MOUSE_ENTER";
  static ROOM_OBJECT_MOUSE_LEAVE = "ROE_MOUSE_LEAVE";
  static ROOM_OBJECT_MOUSE_MOVE = "ROE_MOUSE_MOVE";
  _localX = 0;
  _localY = 0;
  _spriteOffsetX = 0;
  _spriteOffsetY = 0;
  get eventId() {
    return this._eventId;
  }
  get altKey() {
    return this._altKey;
  }
  get ctrlKey() {
    return this._ctrlKey;
  }
  get shiftKey() {
    return this._shiftKey;
  }
  get buttonDown() {
    return this._buttonDown;
  }
  get localX() {
    return this._localX;
  }
  set localX(t) {
    this._localX = t;
  }
  get localY() {
    return this._localY;
  }
  set localY(t) {
    this._localY = t;
  }
  get spriteOffsetX() {
    return this._spriteOffsetX;
  }
  set spriteOffsetX(t) {
    this._spriteOffsetX = t;
  }
  get spriteOffsetY() {
    return this._spriteOffsetY;
  }
  set spriteOffsetY(t) {
    this._spriteOffsetY = t;
  }
};

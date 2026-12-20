var RoomObjectMouseEvent = class extends RoomObjectEvent {
  constructor(
    type,
    roomObject,
    eventId,
    altKey = false,
    ctrlKey = false,
    shiftKey = false,
    buttonDown = false,
    bubbles = false,
    cancelable = false,
  ) {
    super(type, roomObject, bubbles, cancelable);
    this._eventId = eventId;
    this._altKey = altKey;
    this._ctrlKey = ctrlKey;
    this._shiftKey = shiftKey;
    this._buttonDown = buttonDown;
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
  set localX(localX) {
    this._localX = localX;
  }
  get localY() {
    return this._localY;
  }
  set localY(localY) {
    this._localY = localY;
  }
  get spriteOffsetX() {
    return this._spriteOffsetX;
  }
  set spriteOffsetX(spriteOffsetX) {
    this._spriteOffsetX = spriteOffsetX;
  }
  get spriteOffsetY() {
    return this._spriteOffsetY;
  }
  set spriteOffsetY(spriteOffsetY) {
    this._spriteOffsetY = spriteOffsetY;
  }
};

var RoomSpriteMouseEvent = class {
  constructor(
    type,
    eventId,
    canvasId,
    spriteTag,
    screenX,
    screenY,
    localX = 0,
    localY = 0,
    ctrlKey = false,
    altKey = false,
    shiftKey = false,
    buttonDown = false,
  ) {
    this.type = type;
    this.eventId = eventId;
    this.canvasId = canvasId;
    this.spriteTag = spriteTag;
    this.screenX = screenX;
    this.screenY = screenY;
    this.localX = localX;
    this.localY = localY;
    this.ctrlKey = ctrlKey;
    this.altKey = altKey;
    this.shiftKey = shiftKey;
    this.buttonDown = buttonDown;
  }
  static {
    __name(this, "RoomSpriteMouseEvent");
  }
  spriteOffsetX = 0;
  spriteOffsetY = 0;
};

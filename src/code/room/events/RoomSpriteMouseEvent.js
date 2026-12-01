var RoomSpriteMouseEvent = class {
  constructor(e, t, r, a, s, o, d = 0, c = 0, f = false, l = false, b = false, _ = false) {
    this.type = e;
    this.eventId = t;
    this.canvasId = r;
    this.spriteTag = a;
    this.screenX = s;
    this.screenY = o;
    this.localX = d;
    this.localY = c;
    this.ctrlKey = f;
    this.altKey = l;
    this.shiftKey = b;
    this.buttonDown = _;
  }
  static {
    __name(this, "RoomSpriteMouseEvent");
  }
  spriteOffsetX = 0;
  spriteOffsetY = 0;
};

var RoomObjectTileMouseEvent = class extends RoomObjectMouseEvent {
  constructor(t, r, a, s, o, d, c = false, f = false, l = false, b = false, _ = false, u = false) {
    super(t, r, a, c, f, l, b, _, u);
    this._tileX = s;
    this._tileY = o;
    this._tileZ = d;
  }
  static {
    __name(this, "RoomObjectTileMouseEvent");
  }
  get tileX() {
    return this._tileX;
  }
  get tileY() {
    return this._tileY;
  }
  get tileZ() {
    return this._tileZ;
  }
  get tileXAsInt() {
    return Math.trunc(this._tileX + 0.499);
  }
  get tileYAsInt() {
    return Math.trunc(this._tileY + 0.499);
  }
  get tileZAsInt() {
    return Math.trunc(this._tileZ + 0.499);
  }
};

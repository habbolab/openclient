var OpenRoomTool = class {
  constructor(e, t, r, a) {
    this._frame = e;
    this._main = t;
    this._roomId = a;
    r.procedure = this.onClick;
  }
  static {
    __name(this, "OpenRoomTool");
  }
  onClick = __name((e) => {
    if (e.type === WindowMouseEvent.CLICK) {
      this._main.windowTracker.show(new RoomToolCtrl(this._main, this._roomId), this._frame, false, false, true);
    }
  }, "onClick");
};

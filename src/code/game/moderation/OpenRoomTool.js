var OpenRoomTool = class {
  constructor(frame, main, windowModel, roomId) {
    this._frame = frame;
    this._main = main;
    this._roomId = roomId;
    windowModel.procedure = this.onClick;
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

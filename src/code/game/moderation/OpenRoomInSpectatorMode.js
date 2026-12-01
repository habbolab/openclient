var OpenRoomInSpectatorMode = class {
  constructor(e, t, r) {
    this._main = e;
    this._roomId = r;
    t.procedure = this.onClick;
  }
  static {
    __name(this, "OpenRoomInSpectatorMode");
  }
  onClick = __name((e) => {
    if (e.type === WindowMouseEvent.CLICK) {
      this._main.goToRoom(this._roomId);
    }
  }, "onClick");
};

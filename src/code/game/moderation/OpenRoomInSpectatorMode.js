var OpenRoomInSpectatorMode = class {
  constructor(main, windowModel, roomId) {
    this._main = main;
    this._roomId = roomId;
    windowModel.procedure = this.onClick;
  }
  static {
    __name(this, "OpenRoomInSpectatorMode");
  }
  onClick = __name((event) => {
    if (event.type === WindowMouseEvent.CLICK) {
      this._main.goToRoom(this._roomId);
    }
  }, "onClick");
};

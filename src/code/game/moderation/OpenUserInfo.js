var OpenUserInfo = class {
  constructor(frame, main, windowModel, userId) {
    this._frame = frame;
    this._main = main;
    this._userId = userId;
    windowModel.procedure = this.onClick;
  }
  static {
    __name(this, "OpenUserInfo");
  }
  onClick = __name((event) => {
    if (event.type === WindowMouseEvent.CLICK) {
      this._main.windowTracker.show(new UserInfoFrameCtrl(this._main, this._userId), this._frame, false, false, true);
    }
  }, "onClick");
};

var StartPanelCtrl = class {
  constructor(main) {
    this._main = main;
  }
  static {
    __name(this, "StartPanelCtrl");
  }
  _frame = null;
  _userId = 0;
  _isGuestRoom = false;
  _roomId = 0;
  _disposed = false;
  get disposed() {
    return this._disposed;
  }
  dispose() {
    if (!this._disposed) {
      this._disposed = true;
      this._frame?.dispose();
      this._frame = null;
      this._main = null;
    }
  }
  userSelected(userId, t) {
    if (this._frame == null) return;
    this._userId = userId;
    this._frame.findChildByName("userinfo_but")?.enable();
    let childByName = this._frame.findChildByName("userinfo_but")?.findChildByName("offence_name");
    if (childByName != null) {
      childByName.textColor = 0;
      childByName.caption = `User info: ${t}`;
    }
  }
  guestRoomEntered(roomEntryInfoMessageParser) {
    if (this._frame == null) return;
    this._frame.findChildByName("room_tool_but")?.enable();
    let childByName = this._frame.findChildByName("room_tool_but")?.findChildByName("offence_name");
    if (childByName != null) {
      childByName.textColor = 0;
    }
    this.enableChatlogButton();
    this._isGuestRoom = true;
    this._roomId = roomEntryInfoMessageParser.guestRoomId;
  }
  roomExited() {
    if (this._frame != null) {
      this._frame.findChildByName("room_tool_but")?.disable();
      this._frame.findChildByName("chatlog_but")?.disable();
    }
  }
  show() {
    if (this._frame == null) {
      this._frame = this._main.getXmlWindow("start_panel");
      if (this._frame == null) return;
      let childByName = this._frame.findChildByName("room_tool_but");
      let childByName2 = this._frame.findChildByName("chatlog_but");
      let childByName3 = this._frame.findChildByName("ticket_queue_but");
      let a = this._frame.findChildByName("userinfo_but");
      childByName?.addEventListener(WindowMouseEvent.CLICK, this.onRoomToolButton);
      childByName2?.addEventListener(WindowMouseEvent.CLICK, this.onChatlogButton);
      childByName3?.addEventListener(WindowMouseEvent.CLICK, this.onTicketQueueButton);
      a?.addEventListener(WindowMouseEvent.CLICK, this.onUserinfoButton);
      childByName?.addEventListener(WindowMouseEvent.OVER, this.onMouseOver);
      childByName2?.addEventListener(WindowMouseEvent.OVER, this.onMouseOver);
      childByName3?.addEventListener(WindowMouseEvent.OVER, this.onMouseOver);
      a?.addEventListener(WindowMouseEvent.OVER, this.onMouseOver);
      childByName?.addEventListener(WindowMouseEvent.OUT, this.onMouseOut);
      childByName2?.addEventListener(WindowMouseEvent.OUT, this.onMouseOut);
      childByName3?.addEventListener(WindowMouseEvent.OUT, this.onMouseOut);
      a?.addEventListener(WindowMouseEvent.OUT, this.onMouseOut);
      a?.disable();
      childByName?.disable();
      childByName2?.disable();
      if (!this._main.initMsg?.cfhPermission) {
        childByName3?.disable();
      }
      if (!this._main.initMsg?.chatlogsPermission) {
        childByName2?.disable();
      }
      for (let s of ["userinfo_but", "room_tool_but", "chatlog_but"]) {
        let childByName = this._frame.findChildByName(s)?.findChildByName("offence_name");
        if (childByName != null) {
          childByName.textColor = 6710886;
        }
      }
    }
    this._frame.visible = true;
  }
  enableChatlogButton() {
    if (this._frame != null && this._main.initMsg?.chatlogsPermission) {
      this._frame.findChildByName("chatlog_but")?.enable();
      let childByName = this._frame.findChildByName("chatlog_but")?.findChildByName("offence_name");
      if (childByName != null) {
        childByName.textColor = 0;
      }
    }
  }
  onMouseOver = __name((e) => {
    let window = e.window;
    if (!(window == null || !window.isEnabled())) {
      if (window.findChildByName("mouseover")) {
        window.findChildByName("mouseover").visible = true;
      }
    }
  }, "onMouseOver");
  onMouseOut = __name((e) => {
    let window = e.window;
    if (window != null && window.findChildByName("mouseover")) {
      window.findChildByName("mouseover").visible = false;
    }
  }, "onMouseOut");
  onRoomToolButton = __name((e) => {
    this._main.windowTracker.show(new RoomToolCtrl(this._main, this._roomId), this._frame, false, false, true);
  }, "onRoomToolButton");
  onChatlogButton = __name((e) => {
    this._main.windowTracker.show(
      new ChatlogCtrl(
        new GetRoomChatlogMessageComposer(this._isGuestRoom ? 0 : 1, this._roomId),
        this._main,
        WindowTracker.TYPE_ROOMCHATLOG,
        this._roomId,
      ),
      this._frame,
      false,
      false,
      true,
    );
  }, "onChatlogButton");
  onUserinfoButton = __name((e) => {
    this._main.windowTracker.show(new UserInfoFrameCtrl(this._main, this._userId), this._frame, false, false, true);
  }, "onUserinfoButton");
  onTicketQueueButton = __name((e) => {
    this._main.issueManager.init();
  }, "onTicketQueueButton");
};

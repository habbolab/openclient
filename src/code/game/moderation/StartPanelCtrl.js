var StartPanelCtrl = class {
  constructor(e) {
    this._main = e;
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
  userSelected(e, t) {
    if (this._frame == null) return;
    this._userId = e;
    this._frame.findChildByName("userinfo_but")?.enable();
    let r = this._frame.findChildByName("userinfo_but")?.findChildByName("offence_name");
    if (r != null) {
      r.textColor = 0;
      r.caption = `User info: ${t}`;
    }
  }
  guestRoomEntered(e) {
    if (this._frame == null) return;
    this._frame.findChildByName("room_tool_but")?.enable();
    let t = this._frame.findChildByName("room_tool_but")?.findChildByName("offence_name");
    if (t != null) {
      t.textColor = 0;
    }
    this.enableChatlogButton();
    this._isGuestRoom = true;
    this._roomId = e.guestRoomId;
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
      let e = this._frame.findChildByName("room_tool_but");
      let t = this._frame.findChildByName("chatlog_but");
      let r = this._frame.findChildByName("ticket_queue_but");
      let a = this._frame.findChildByName("userinfo_but");
      e?.addEventListener(WindowMouseEvent.CLICK, this.onRoomToolButton);
      t?.addEventListener(WindowMouseEvent.CLICK, this.onChatlogButton);
      r?.addEventListener(WindowMouseEvent.CLICK, this.onTicketQueueButton);
      a?.addEventListener(WindowMouseEvent.CLICK, this.onUserinfoButton);
      e?.addEventListener(WindowMouseEvent.OVER, this.onMouseOver);
      t?.addEventListener(WindowMouseEvent.OVER, this.onMouseOver);
      r?.addEventListener(WindowMouseEvent.OVER, this.onMouseOver);
      a?.addEventListener(WindowMouseEvent.OVER, this.onMouseOver);
      e?.addEventListener(WindowMouseEvent.OUT, this.onMouseOut);
      t?.addEventListener(WindowMouseEvent.OUT, this.onMouseOut);
      r?.addEventListener(WindowMouseEvent.OUT, this.onMouseOut);
      a?.addEventListener(WindowMouseEvent.OUT, this.onMouseOut);
      a?.disable();
      e?.disable();
      t?.disable();
      if (!this._main.initMsg?.cfhPermission) {
        r?.disable();
      }
      if (!this._main.initMsg?.chatlogsPermission) {
        t?.disable();
      }
      for (let s of ["userinfo_but", "room_tool_but", "chatlog_but"]) {
        let o = this._frame.findChildByName(s)?.findChildByName("offence_name");
        if (o != null) {
          o.textColor = 6710886;
        }
      }
    }
    this._frame.visible = true;
  }
  enableChatlogButton() {
    if (this._frame != null && this._main.initMsg?.chatlogsPermission) {
      this._frame.findChildByName("chatlog_but")?.enable();
      let e = this._frame.findChildByName("chatlog_but")?.findChildByName("offence_name");
      if (e != null) {
        e.textColor = 0;
      }
    }
  }
  onMouseOver = __name((e) => {
    let t = e.window;
    if (!(t == null || !t.isEnabled())) {
      if (t.findChildByName("mouseover")) {
        t.findChildByName("mouseover").visible = true;
      }
    }
  }, "onMouseOver");
  onMouseOut = __name((e) => {
    let t = e.window;
    if (t != null && t.findChildByName("mouseover")) {
      t.findChildByName("mouseover").visible = false;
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

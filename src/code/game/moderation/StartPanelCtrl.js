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
  userSelected(userId, userName) {
    if (this._frame == null) return;
    this._userId = userId;
    this._frame.findChildByName("userinfo_but")?.enable();
    let offenceName = this._frame.findChildByName("userinfo_but")?.findChildByName("offence_name");
    if (offenceName != null) {
      offenceName.textColor = 0;
      offenceName.caption = `User info: ${userName}`;
    }
  }
  guestRoomEntered(roomEntryInfoMessageParser) {
    if (this._frame == null) return;
    this._frame.findChildByName("room_tool_but")?.enable();
    let offenceName = this._frame.findChildByName("room_tool_but")?.findChildByName("offence_name");
    if (offenceName != null) {
      offenceName.textColor = 0;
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
      let roomToolButton = this._frame.findChildByName("room_tool_but");
      let chatlogButton = this._frame.findChildByName("chatlog_but");
      let ticketQueueButton = this._frame.findChildByName("ticket_queue_but");
      let userInfoButton = this._frame.findChildByName("userinfo_but");
      roomToolButton?.addEventListener(WindowMouseEvent.CLICK, this.onRoomToolButton);
      chatlogButton?.addEventListener(WindowMouseEvent.CLICK, this.onChatlogButton);
      ticketQueueButton?.addEventListener(WindowMouseEvent.CLICK, this.onTicketQueueButton);
      userInfoButton?.addEventListener(WindowMouseEvent.CLICK, this.onUserinfoButton);
      roomToolButton?.addEventListener(WindowMouseEvent.OVER, this.onMouseOver);
      chatlogButton?.addEventListener(WindowMouseEvent.OVER, this.onMouseOver);
      ticketQueueButton?.addEventListener(WindowMouseEvent.OVER, this.onMouseOver);
      userInfoButton?.addEventListener(WindowMouseEvent.OVER, this.onMouseOver);
      roomToolButton?.addEventListener(WindowMouseEvent.OUT, this.onMouseOut);
      chatlogButton?.addEventListener(WindowMouseEvent.OUT, this.onMouseOut);
      ticketQueueButton?.addEventListener(WindowMouseEvent.OUT, this.onMouseOut);
      userInfoButton?.addEventListener(WindowMouseEvent.OUT, this.onMouseOut);
      userInfoButton?.disable();
      roomToolButton?.disable();
      chatlogButton?.disable();
      if (!this._main.initMsg?.cfhPermission) {
        ticketQueueButton?.disable();
      }
      if (!this._main.initMsg?.chatlogsPermission) {
        chatlogButton?.disable();
      }
      for (let buttonName of ["userinfo_but", "room_tool_but", "chatlog_but"]) {
        let offenceName = this._frame.findChildByName(buttonName)?.findChildByName("offence_name");
        if (offenceName != null) {
          offenceName.textColor = 6710886;
        }
      }
    }
    this._frame.visible = true;
  }
  enableChatlogButton() {
    if (this._frame != null && this._main.initMsg?.chatlogsPermission) {
      this._frame.findChildByName("chatlog_but")?.enable();
      let offenceName = this._frame.findChildByName("chatlog_but")?.findChildByName("offence_name");
      if (offenceName != null) {
        offenceName.textColor = 0;
      }
    }
  }
  onMouseOver = __name((event) => {
    let window = event.window;
    if (!(window == null || !window.isEnabled())) {
      if (window.findChildByName("mouseover")) {
        window.findChildByName("mouseover").visible = true;
      }
    }
  }, "onMouseOver");
  onMouseOut = __name((event) => {
    let window = event.window;
    if (window != null && window.findChildByName("mouseover")) {
      window.findChildByName("mouseover").visible = false;
    }
  }, "onMouseOut");
  onRoomToolButton = __name((event) => {
    this._main.windowTracker.show(new RoomToolCtrl(this._main, this._roomId), this._frame, false, false, true);
  }, "onRoomToolButton");
  onChatlogButton = __name((event) => {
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
  onUserinfoButton = __name((event) => {
    this._main.windowTracker.show(new UserInfoFrameCtrl(this._main, this._userId), this._frame, false, false, true);
  }, "onUserinfoButton");
  onTicketQueueButton = __name((event) => {
    this._main.issueManager.init();
  }, "onTicketQueueButton");
};

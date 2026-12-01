var RoomToolCtrl = class RoomToolCtrl {
  constructor(e, t) {
    this._main = e;
    this._flatId = t;
  }
  static {
    __name(this, "RoomToolCtrl");
  }
  _data = null;
  _frame = null;
  _list = null;
  _disposed = false;
  _msgSelect = null;
  _messageInput = null;
  _includeInfo = true;
  _kickCheck = null;
  _lockCheck = null;
  _changeNameCheck = null;
  _roomDataTemplate = null;
  get disposed() {
    return this._disposed;
  }
  show() {
    this._frame = this._main.getXmlWindow("roomtool_frame");
    let t = this._frame?.findChildByName("list_cont")?.getListItemByName("room_cont");
    this._roomDataTemplate = t?.findChildByName("room_data");
    if (this._roomDataTemplate) {
      t?.removeChild(this._roomDataTemplate);
    }
    this._main.messageHandler.addRoomInfoListener(this);
    this._main.connection?.send(new GetModeratorRoomInfoMessageComposer(this._flatId));
  }
  getType() {
    return WindowTracker.TYPE_ROOMINFO;
  }
  getId() {
    return `${this._flatId}`;
  }
  getFrame() {
    return this._frame;
  }
  dispose() {
    if (!this._disposed) {
      this._disposed = true;
      this._main.messageHandler.removeRoomEnterListener(this);
      this._frame?.destroy();
      this._frame = null;
      this._data?.dispose?.();
      this._data = null;
      this._list = null;
      this._msgSelect = null;
      this._messageInput = null;
      this._kickCheck = null;
      this._lockCheck = null;
      this._changeNameCheck = null;
    }
  }
  onRoomChange() {
    this.setSendButtonState("send_caution_but");
    this.setSendButtonState("send_message_but");
  }
  onRoomInfo(e) {
    if (!(this._disposed || e.flatId !== this._flatId)) {
      this._data = e;
      this.populate();
      this._main.messageHandler.removeRoomInfoListener(this);
      if (this._frame != null) {
        this._frame.visible = true;
      }
      this._main.messageHandler.addRoomEnterListener(this);
    }
  }
  static getLowestPoint(e) {
    let t = 0;
    for (let r = 0; r < e.numChildren; r++) {
      let a = e.getChildAt(r);
      if (a?.visible) {
        t = Math.max(t, a.y + a.height);
      }
    }
    return t;
  }
  static moveChildrenToColumn(e, t, r) {
    for (let a = 0; a < e.numChildren; a++) {
      let s = e.getChildAt(a);
      if (s != null && s.visible && s.height > 0) {
        s.y = t;
        t += s.height + r;
      }
    }
  }
  setSendButtonState(e) {
    let t = this._data != null && this._data.flatId === this._main.currentFlatId;
    let r = this._frame?.findChildByName(e);
    if (t && this._main.initMsg?.roomAlertPermission) {
      r?.enable();
    } else {
      r?.disable();
    }
  }
  populate() {
    this._list = this._frame?.findChildByName("list_cont");
    this._frame?.findChildByTag("close")?.addEventListener(WindowMouseEvent.CLICK, this.onClose);
    this._messageInput = this._frame?.findChildByName("message_input");
    if (this._messageInput) {
      this._messageInput.procedure = this.onInputClick;
    }
    this._msgSelect = this._frame?.findChildByName("msgTemplatesSelect");
    this.populateRoomMessageTemplates(this._msgSelect);
    if (this._msgSelect) {
      this._msgSelect.procedure = this.onSelectTemplate;
    }
    this._kickCheck = this._frame?.findChildByName("kick_check");
    this._lockCheck = this._frame?.findChildByName("lock_check");
    this._changeNameCheck = this._frame?.findChildByName("changename_check");
    this.refreshRoomData(this._data?.room ?? null, "room_cont");
    this.setTxt("owner_name_txt", this._data?.ownerName ?? "");
    this.setTxt("owner_in_room_txt", this._data?.ownerInRoom ? "Yes" : "No");
    this.setTxt("user_count_txt", `${this._data?.userCount ?? 0}`);
    this._frame?.findChildByName("enter_room_but")?.addEventListener(WindowMouseEvent.CLICK, this.onEnterRoom);
    this._frame?.findChildByName("chatlog_but")?.addEventListener(WindowMouseEvent.CLICK, this.onChatlog);
    this._frame?.findChildByName("edit_in_hk_but")?.addEventListener(WindowMouseEvent.CLICK, this.onEditInHk);
    this._frame?.findChildByName("send_caution_but")?.addEventListener(WindowMouseEvent.CLICK, this.onSendCaution);
    this._frame?.findChildByName("send_message_but")?.addEventListener(WindowMouseEvent.CLICK, this.onSendMessage);
    if (!this._main.initMsg?.chatlogsPermission) {
      this._frame?.findChildByName("chatlog_but")?.disable();
    }
    if (!this._main.initMsg?.roomKickPermission) {
      this._kickCheck?.disable();
    }
    let e = this._frame?.findChildByName("owner_name_txt");
    if (e != null) {
      e.procedure = this.onOwnerName;
    }
    this.onRoomChange();
  }
  disposeItemFromList(e, t) {
    (e != null && t != null ? e.removeListItem(t) : null)?.dispose();
  }
  refreshRoomData(e, t) {
    let r = this._list?.getListItemByName(t);
    if (r == null || e == null) return;
    let a = r.findChildByName("room_data");
    if (a == null && this._roomDataTemplate != null) {
      a = r.addChild(this._roomDataTemplate.clone());
    }
    if (!e.exists) {
      this.disposeItemFromList(this._list, r);
      this.disposeItemFromList(this._list, this._list?.getListItemByName("event_spacing") ?? null);
      return;
    }
    if (a == null) return;
    let s = a.findChildByName("name");
    if (s != null) {
      s.caption = e.name;
      s.height = s.textHeight + 5;
    }
    let o = a.findChildByName("desc");
    if (o != null) {
      o.caption = e.desc;
      o.height = o.textHeight + 5;
    }
    let d = a.findChildByName("tags_cont");
    let c = d?.findChildByName("tags_txt");
    if (d != null && c != null) {
      c.caption = this.getTagsAsString(e.tags ?? []);
      c.height = c.textHeight + 5;
      d.height = c.height;
      if ((e.tags?.length ?? 0) < 1) {
        a.removeChild(d);
      }
    }
    RoomToolCtrl.moveChildrenToColumn(a, s?.y ?? 0, 0);
    a.height = RoomToolCtrl.getLowestPoint(a);
    r.height = a.height + 2 * a.y;
  }
  getTagsAsString(e) {
    return e.join(", ");
  }
  setTxt(e, t) {
    let r = this._frame?.findChildByName(e);
    if (r != null) {
      r.text = t;
    }
  }
  onOwnerName = __name((e) => {
    if (e.type === WindowMouseEvent.CLICK && this._data != null) {
      this._main.windowTracker.show(
        new UserInfoFrameCtrl(this._main, this._data.ownerId),
        this._frame,
        false,
        false,
        true,
      );
    }
  }, "onOwnerName");
  onEnterRoom = __name((e) => {
    if (e.type === WindowMouseEvent.CLICK && this._data != null) {
      this._main.goToRoom(this._data.flatId);
    }
  }, "onEnterRoom");
  onChatlog = __name((e) => {
    if (e.type === WindowMouseEvent.CLICK && this._data != null) {
      this._main.windowTracker.show(
        new ChatlogCtrl(
          new GetRoomChatlogMessageComposer(0, this._data.flatId),
          this._main,
          WindowTracker.TYPE_ROOMCHATLOG,
          this._data.flatId,
        ),
        this._frame,
        false,
        false,
        true,
      );
    }
  }, "onChatlog");
  onEditInHk = __name((e) => {
    if (e.type === WindowMouseEvent.CLICK && this._data != null) {
      this._main.openHkPage("roomadmin.url", `${this._data.flatId}`);
    }
  }, "onEditInHk");
  onSendCaution = __name((e) => {
    if (e.type === WindowMouseEvent.CLICK) {
      this.act(true);
    }
  }, "onSendCaution");
  onSendMessage = __name((e) => {
    if (e.type === WindowMouseEvent.CLICK) {
      this.act(false);
    }
  }, "onSendMessage");
  act(e) {
    if (this._includeInfo || (this._messageInput?.text ?? "") === "") {
      this._main.windowManager.alert("Alert", "You must input a message to the user", 0, this.onAlertClose);
      return;
    }
    let t = this.determineAction(e, this._kickCheck?.isSelected ?? false);
    this._main.connection?.send(new ModeratorActionMessageComposer(t, this._messageInput?.text ?? "", ""));
    if (
      this._data != null &&
      ((this._lockCheck?.isSelected ?? false) ||
        (this._changeNameCheck?.isSelected ?? false) ||
        (this._kickCheck?.isSelected ?? false))
    ) {
      this._main.connection?.send(
        new ModerateRoomMessageComposer(
          this._data.flatId,
          this._lockCheck?.isSelected ?? false,
          this._changeNameCheck?.isSelected ?? false,
          this._kickCheck?.isSelected ?? false,
        ),
      );
    }
    this.dispose();
  }
  determineAction(e, t) {
    return t
      ? e
        ? ModeratorActionMessageComposer.ACTION_KICK
        : ModeratorActionMessageComposer.ACTION_MESSAGE_AND_SOFT_KICK
      : e
        ? ModeratorActionMessageComposer.ACTION_ALERT
        : ModeratorActionMessageComposer.ACTION_MESSAGE;
  }
  onInputClick = __name((e) => {
    if (!(e.type !== WindowEvent.WINDOW_EVENT_FOCUSED || !this._includeInfo || this._messageInput == null)) {
      this._messageInput.text = "";
      this._includeInfo = false;
    }
  }, "onInputClick");
  populateRoomMessageTemplates(e) {
    e?.populate(this._main.initMsg?.roomMessageTemplates ?? []);
  }
  onSelectTemplate = __name((e) => {
    if (e.type !== WindowEvent.WINDOW_EVENT_SELECTED) return;
    let t = this._main.initMsg?.roomMessageTemplates?.[this._msgSelect?.selection ?? -1];
    if (t != null && this._messageInput != null) {
      this._includeInfo = false;
      this._messageInput.text = t;
    }
  }, "onSelectTemplate");
  onClose = __name((e) => {
    if (e.type === WindowMouseEvent.CLICK) {
      this.dispose();
    }
  }, "onClose");
  onAlertClose = __name((e) => {
    e.dispose();
  }, "onAlertClose");
};

var RoomToolCtrl = class RoomToolCtrl {
  constructor(main, flatId) {
    this._main = main;
    this._flatId = flatId;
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
    let listItemByName = this._frame?.findChildByName("list_cont")?.getListItemByName("room_cont");
    this._roomDataTemplate = listItemByName?.findChildByName("room_data");
    if (this._roomDataTemplate) {
      listItemByName?.removeChild(this._roomDataTemplate);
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
  onRoomInfo(data) {
    if (!(this._disposed || data.flatId !== this._flatId)) {
      this._data = data;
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
    for (let i = 0; i < e.numChildren; i++) {
      let a = e.getChildAt(i);
      if (a?.visible) {
        t = Math.max(t, a.y + a.height);
      }
    }
    return t;
  }
  static moveChildrenToColumn(e, t, r) {
    for (let i = 0; i < e.numChildren; i++) {
      let s = e.getChildAt(i);
      if (s != null && s.visible && s.height > 0) {
        s.y = t;
        t += s.height + r;
      }
    }
  }
  setSendButtonState(e) {
    let t = this._data != null && this._data.flatId === this._main.currentFlatId;
    let childByName = this._frame?.findChildByName(e);
    if (t && this._main.initMsg?.roomAlertPermission) {
      childByName?.enable();
    } else {
      childByName?.disable();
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
    let childByName = this._frame?.findChildByName("owner_name_txt");
    if (childByName != null) {
      childByName.procedure = this.onOwnerName;
    }
    this.onRoomChange();
  }
  disposeItemFromList(itemListWindow, windowModel) {
    (itemListWindow != null && windowModel != null ? itemListWindow.removeListItem(windowModel) : null)?.dispose();
  }
  refreshRoomData(roomData, t) {
    let listItemByName = this._list?.getListItemByName(t);
    if (listItemByName == null || roomData == null) return;
    let a = listItemByName.findChildByName("room_data");
    if (a == null && this._roomDataTemplate != null) {
      a = listItemByName.addChild(this._roomDataTemplate.clone());
    }
    if (!roomData.exists) {
      this.disposeItemFromList(this._list, listItemByName);
      this.disposeItemFromList(this._list, this._list?.getListItemByName("event_spacing") ?? null);
      return;
    }
    if (a == null) return;
    let childByName = a.findChildByName("name");
    if (childByName != null) {
      childByName.caption = roomData.name;
      childByName.height = childByName.textHeight + 5;
    }
    let childByName2 = a.findChildByName("desc");
    if (childByName2 != null) {
      childByName2.caption = roomData.desc;
      childByName2.height = childByName2.textHeight + 5;
    }
    let childByName3 = a.findChildByName("tags_cont");
    let c = childByName3?.findChildByName("tags_txt");
    if (childByName3 != null && c != null) {
      c.caption = this.getTagsAsString(roomData.tags ?? []);
      c.height = c.textHeight + 5;
      childByName3.height = c.height;
      if ((roomData.tags?.length ?? 0) < 1) {
        a.removeChild(childByName3);
      }
    }
    RoomToolCtrl.moveChildrenToColumn(a, childByName?.y ?? 0, 0);
    a.height = RoomToolCtrl.getLowestPoint(a);
    listItemByName.height = a.height + 2 * a.y;
  }
  getTagsAsString(e) {
    return e.join(", ");
  }
  setTxt(e, t) {
    let childByName = this._frame?.findChildByName(e);
    if (childByName != null) {
      childByName.text = t;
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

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
  static getLowestPoint(container) {
    let lowest = 0;
    for (let i = 0; i < container.numChildren; i++) {
      let child = container.getChildAt(i);
      if (child?.visible) {
        lowest = Math.max(lowest, child.y + child.height);
      }
    }
    return lowest;
  }
  static moveChildrenToColumn(container, nextY, gap) {
    for (let i = 0; i < container.numChildren; i++) {
      let child = container.getChildAt(i);
      if (child != null && child.visible && child.height > 0) {
        child.y = nextY;
        nextY += child.height + gap;
      }
    }
  }
  setSendButtonState(buttonName) {
    let isCurrentRoom = this._data != null && this._data.flatId === this._main.currentFlatId;
    let childByName = this._frame?.findChildByName(buttonName);
    if (isCurrentRoom && this._main.initMsg?.roomAlertPermission) {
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
  refreshRoomData(roomData, listItemName) {
    let listItemByName = this._list?.getListItemByName(listItemName);
    if (listItemByName == null || roomData == null) return;
    let roomDataWindow = listItemByName.findChildByName("room_data");
    if (roomDataWindow == null && this._roomDataTemplate != null) {
      roomDataWindow = listItemByName.addChild(this._roomDataTemplate.clone());
    }
    if (!roomData.exists) {
      this.disposeItemFromList(this._list, listItemByName);
      this.disposeItemFromList(this._list, this._list?.getListItemByName("event_spacing") ?? null);
      return;
    }
    if (roomDataWindow == null) return;
    let childByName = roomDataWindow.findChildByName("name");
    if (childByName != null) {
      childByName.caption = roomData.name;
      childByName.height = childByName.textHeight + 5;
    }
    let childByName2 = roomDataWindow.findChildByName("desc");
    if (childByName2 != null) {
      childByName2.caption = roomData.desc;
      childByName2.height = childByName2.textHeight + 5;
    }
    let childByName3 = roomDataWindow.findChildByName("tags_cont");
    let tagsText = childByName3?.findChildByName("tags_txt");
    if (childByName3 != null && tagsText != null) {
      tagsText.caption = this.getTagsAsString(roomData.tags ?? []);
      tagsText.height = tagsText.textHeight + 5;
      childByName3.height = tagsText.height;
      if ((roomData.tags?.length ?? 0) < 1) {
        roomDataWindow.removeChild(childByName3);
      }
    }
    RoomToolCtrl.moveChildrenToColumn(roomDataWindow, childByName?.y ?? 0, 0);
    roomDataWindow.height = RoomToolCtrl.getLowestPoint(roomDataWindow);
    listItemByName.height = roomDataWindow.height + 2 * roomDataWindow.y;
  }
  getTagsAsString(tags) {
    return tags.join(", ");
  }
  setTxt(name, text) {
    let childByName = this._frame?.findChildByName(name);
    if (childByName != null) {
      childByName.text = text;
    }
  }
  onOwnerName = __name((event) => {
    if (event.type === WindowMouseEvent.CLICK && this._data != null) {
      this._main.windowTracker.show(
        new UserInfoFrameCtrl(this._main, this._data.ownerId),
        this._frame,
        false,
        false,
        true,
      );
    }
  }, "onOwnerName");
  onEnterRoom = __name((event) => {
    if (event.type === WindowMouseEvent.CLICK && this._data != null) {
      this._main.goToRoom(this._data.flatId);
    }
  }, "onEnterRoom");
  onChatlog = __name((event) => {
    if (event.type === WindowMouseEvent.CLICK && this._data != null) {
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
  onEditInHk = __name((event) => {
    if (event.type === WindowMouseEvent.CLICK && this._data != null) {
      this._main.openHkPage("roomadmin.url", `${this._data.flatId}`);
    }
  }, "onEditInHk");
  onSendCaution = __name((event) => {
    if (event.type === WindowMouseEvent.CLICK) {
      this.act(true);
    }
  }, "onSendCaution");
  onSendMessage = __name((event) => {
    if (event.type === WindowMouseEvent.CLICK) {
      this.act(false);
    }
  }, "onSendMessage");
  act(isCaution) {
    if (this._includeInfo || (this._messageInput?.text ?? "") === "") {
      this._main.windowManager.alert("Alert", "You must input a message to the user", 0, this.onAlertClose);
      return;
    }
    let action = this.determineAction(isCaution, this._kickCheck?.isSelected ?? false);
    this._main.connection?.send(new ModeratorActionMessageComposer(action, this._messageInput?.text ?? "", ""));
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
  determineAction(isCaution, isKick) {
    return isKick
      ? isCaution
        ? ModeratorActionMessageComposer.ACTION_KICK
        : ModeratorActionMessageComposer.ACTION_MESSAGE_AND_SOFT_KICK
      : isCaution
        ? ModeratorActionMessageComposer.ACTION_ALERT
        : ModeratorActionMessageComposer.ACTION_MESSAGE;
  }
  onInputClick = __name((event) => {
    if (!(event.type !== WindowEvent.WINDOW_EVENT_FOCUSED || !this._includeInfo || this._messageInput == null)) {
      this._messageInput.text = "";
      this._includeInfo = false;
    }
  }, "onInputClick");
  populateRoomMessageTemplates(templateSelect) {
    templateSelect?.populate(this._main.initMsg?.roomMessageTemplates ?? []);
  }
  onSelectTemplate = __name((event) => {
    if (event.type !== WindowEvent.WINDOW_EVENT_SELECTED) return;
    let template = this._main.initMsg?.roomMessageTemplates?.[this._msgSelect?.selection ?? -1];
    if (template != null && this._messageInput != null) {
      this._includeInfo = false;
      this._messageInput.text = template;
    }
  }, "onSelectTemplate");
  onClose = __name((event) => {
    if (event.type === WindowMouseEvent.CLICK) {
      this.dispose();
    }
  }, "onClose");
  onAlertClose = __name((alertWindow) => {
    alertWindow.dispose();
  }, "onAlertClose");
};

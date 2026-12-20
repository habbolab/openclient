var ChatReportController = class ChatReportController {
  constructor(habboHelp, windowProcedure) {
    this._habboHelp = habboHelp;
    this._windowProcedure = windowProcedure;
  }
  static {
    __name(this, "ChatReportController");
  }
  static COLOR_ITEM_SELECTED = 4282169599;
  static COLOR_ITEM_NORMAL = 4293848814;
  _window = null;
  _reportedRoomId = -1;
  _reportedUserId = -1;
  _disposed = false;
  get disposed() {
    return this._disposed;
  }
  get reportedRoomId() {
    return this._reportedRoomId;
  }
  dispose() {
    if (!this._disposed) {
      this.closeWindow();
      this._habboHelp = null;
      this._windowProcedure = null;
      this._disposed = true;
    }
  }
  show(ownUserId, reportedUserId, reportType) {
    let habboHelp = this._habboHelp;
    this._window = habboHelp?.getXmlWindow("chat_report");
    if (this._window != null) {
      this._window.procedure = this._windowProcedure;
      this._window.center();
      this._reportedUserId = reportedUserId;
      this._reportedRoomId = -1;
      if (reportType === 3) {
        this.deselectInstantMessageEntries();
        this.populateInstantMessageList(ownUserId, reportedUserId);
        return;
      }
      this.deselectChatEntries();
      this.populateChatMessageList(ownUserId, reportedUserId);
    }
  }
  closeWindow() {
    if (this._habboHelp?.chatRegistry) {
      this._habboHelp.chatRegistry.holdPurges = false;
    }
    if (this._habboHelp?.instantMessageRegistry) {
      this._habboHelp.instantMessageRegistry.holdPurges = false;
    }
    this._window?.dispose();
    this._window = null;
  }
  collectSelectedEntries(reportType, userId) {
    let entries = [];
    let habboHelp = this._habboHelp;
    if (habboHelp == null) return entries;
    if (reportType === 3) {
      let targetUserId = userId > 0 ? userId : this._reportedUserId;
      let itemsByUser = habboHelp.instantMessageRegistry.getItemsByUser(targetUserId) ?? [];
      for (let entry of itemsByUser)
        if (entry.selected) {
          if (entry.userId < 0) {
            entries.push(Number(entry.userName.split(":")[0] ?? 0));
            entries.push(entry.text);
          } else {
            entries.push(entry.userId);
            entries.push(entry.text);
          }
        }
      return entries;
    }
    for (let chatEntry of habboHelp.chatRegistry.getItems())
      if (chatEntry.selected) {
        entries.push(chatEntry.userId);
        entries.push(chatEntry.text);
      }
    return entries;
  }
  populateInstantMessageList(ownUserId, userId) {
    let roomItems = this._window?.findChildByName("room_items");
    let roomItemTemplate = roomItems?.getListItemAt(0);
    let xmlWindow = this._habboHelp?.getXmlWindow("chat_report_item");
    if (roomItems == null || roomItemTemplate == null || xmlWindow == null || this._habboHelp == null) return;
    roomItems.removeListItems();
    let roomItem = roomItemTemplate.clone();
    roomItems.addListItemAt(roomItem, 0);
    let chatItems = roomItem.findChildByName("chat_items");
    if (chatItems == null) return;
    chatItems.removeListItems();
    this._habboHelp.instantMessageRegistry.holdPurges = true;
    let itemsByUser = this._habboHelp.instantMessageRegistry.getItemsByUser(userId) ?? [];
    for (let instantMessage of itemsByUser) {
      let entryWindow = xmlWindow.clone();
      let text = entryWindow.getChildByName("text");
      if (text != null) {
        if (instantMessage.userId < 0) {
          text.caption = `${instantMessage.userName.split(":")[1] ?? ""}: ${instantMessage.text}`;
        } else {
          text.caption = `${instantMessage.userName}: ${instantMessage.text}`;
        }
      }
      entryWindow.id = instantMessage.index;
      entryWindow.procedure = this.onInstantMessageEntryEvent;
      entryWindow.color = ChatReportController.COLOR_ITEM_NORMAL;
      chatItems.addListItem(entryWindow);
    }
  }
  populateChatMessageList(ownUserId, userId) {
    let roomItems = this._window?.findChildByName("room_items");
    let roomItemTemplate = roomItems?.getListItemAt(0);
    let xmlWindow = this._habboHelp?.getXmlWindow("chat_report_item");
    if (roomItems == null || roomItemTemplate == null || xmlWindow == null || this._habboHelp == null) return;
    roomItems.removeListItems();
    let currentRoomId = 0;
    let roomItem = null;
    let chatItemList = null;
    this._habboHelp.chatRegistry.holdPurges = true;
    let chatEntries =
      userId > 0 ? this._habboHelp.chatRegistry.getItemsByUser(userId) : this._habboHelp.chatRegistry.getItems();
    for (let chatEntry of chatEntries) {
      if (
        chatEntry.userId === ownUserId ||
        (chatEntry.roomId !== currentRoomId &&
          ((currentRoomId = chatEntry.roomId),
          (roomItem = roomItemTemplate.clone()),
          (roomItem.findChildByName("room_name").caption = `Room: ${chatEntry.roomName}`),
          roomItems.addListItemAt(roomItem, 0),
          (chatItemList = roomItem.findChildByName("chat_items")),
          chatItemList?.removeListItems()),
        chatItemList == null)
      )
        continue;
      let entryWindow = xmlWindow.clone();
      let text = entryWindow.getChildByName("text");
      if (text != null) {
        text.caption = `${chatEntry.userName}: ${chatEntry.text}`;
      }
      entryWindow.id = chatEntry.index;
      entryWindow.procedure = this.onChatEntryEvent;
      entryWindow.color = ChatReportController.COLOR_ITEM_NORMAL;
      chatItemList.addListItem(entryWindow);
    }
  }
  onChatEntryEvent = __name((windowEvent, target) => {
    if (windowEvent.type !== WindowMouseEvent.CLICK) return;
    let item = this._habboHelp?.chatRegistry.getItem(target.id);
    if (item != null) {
      if (!item.selected && item.roomId !== this._reportedRoomId) {
        this._reportedRoomId = item.roomId;
        this.deselectChatEntries();
      }
      item.selected = !item.selected;
      target.color = item.selected ? ChatReportController.COLOR_ITEM_SELECTED : ChatReportController.COLOR_ITEM_NORMAL;
    }
  }, "onChatEntryEvent");
  onInstantMessageEntryEvent = __name((windowEvent, target) => {
    if (windowEvent.type !== WindowMouseEvent.CLICK) return;
    let item = this._habboHelp?.instantMessageRegistry.getItem(this._reportedUserId, target.id);
    if (item != null) {
      item.selected = !item.selected;
      target.color = item.selected ? ChatReportController.COLOR_ITEM_SELECTED : ChatReportController.COLOR_ITEM_NORMAL;
    }
  }, "onInstantMessageEntryEvent");
  deselectInstantMessageEntries() {
    this.deselectAllEntries();
    this.refreshInstantMessageEntries();
  }
  deselectChatEntries() {
    this.deselectAllEntries();
    this.refreshChatEntries();
  }
  deselectAllEntries() {
    let habboHelp = this._habboHelp;
    if (habboHelp != null) {
      for (let userId of habboHelp.instantMessageRegistry.getItems().getKeys())
        for (let instantMessage of habboHelp.instantMessageRegistry.getItems().getValue(userId) ?? [])
          instantMessage.selected = false;
      for (let chatEntry of habboHelp.chatRegistry.getItems()) chatEntry.selected = false;
    }
  }
  refreshChatEntries() {
    let roomItems = this._window?.findChildByName("room_items");
    if (!(roomItems == null || this._habboHelp == null))
      for (let i = 0; i < roomItems.numListItems; i++) {
        let chatItems = roomItems.getListItemAt(i)?.findChildByName("chat_items");
        if (chatItems != null)
          for (let j = 0; j < chatItems.numListItems; j++) {
            let itemWindow = chatItems.getListItemAt(j);
            let item = itemWindow != null ? this._habboHelp.chatRegistry.getItem(itemWindow.id) : null;
            if (itemWindow != null && item != null) {
              itemWindow.color = item.selected
                ? ChatReportController.COLOR_ITEM_SELECTED
                : ChatReportController.COLOR_ITEM_NORMAL;
            }
          }
      }
  }
  refreshInstantMessageEntries() {
    let roomItems = this._window?.findChildByName("room_items");
    if (!(roomItems == null || this._habboHelp == null))
      for (let i = 0; i < roomItems.numListItems; i++) {
        let chatItems = roomItems.getListItemAt(i)?.findChildByName("chat_items");
        if (chatItems != null)
          for (let j = 0; j < chatItems.numListItems; j++) {
            let itemWindow = chatItems.getListItemAt(j);
            let item =
              itemWindow != null
                ? this._habboHelp.instantMessageRegistry.getItem(this._reportedUserId, itemWindow.id)
                : null;
            if (itemWindow != null && item != null) {
              itemWindow.color = item.selected
                ? ChatReportController.COLOR_ITEM_SELECTED
                : ChatReportController.COLOR_ITEM_NORMAL;
            }
          }
      }
  }
};

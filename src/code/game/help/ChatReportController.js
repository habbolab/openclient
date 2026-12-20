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
  show(e, reportedUserId, r) {
    let habboHelp = this._habboHelp;
    this._window = habboHelp?.getXmlWindow("chat_report");
    if (this._window != null) {
      this._window.procedure = this._windowProcedure;
      this._window.center();
      this._reportedUserId = reportedUserId;
      this._reportedRoomId = -1;
      if (r === 3) {
        this.deselectInstantMessageEntries();
        this.populateInstantMessageList(e, reportedUserId);
        return;
      }
      this.deselectChatEntries();
      this.populateChatMessageList(e, reportedUserId);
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
  collectSelectedEntries(e, t) {
    let r = [];
    let habboHelp = this._habboHelp;
    if (habboHelp == null) return r;
    if (e === 3) {
      let s = t > 0 ? t : this._reportedUserId;
      let itemsByUser = habboHelp.instantMessageRegistry.getItemsByUser(s) ?? [];
      for (let d of itemsByUser)
        if (d.selected) {
          if (d.userId < 0) {
            r.push(Number(d.userName.split(":")[0] ?? 0));
            r.push(d.text);
          } else {
            r.push(d.userId);
            r.push(d.text);
          }
        }
      return r;
    }
    for (let s of habboHelp.chatRegistry.getItems())
      if (s.selected) {
        r.push(s.userId);
        r.push(s.text);
      }
    return r;
  }
  populateInstantMessageList(e, t) {
    let childByName = this._window?.findChildByName("room_items");
    let a = childByName?.getListItemAt(0);
    let xmlWindow = this._habboHelp?.getXmlWindow("chat_report_item");
    if (childByName == null || a == null || xmlWindow == null || this._habboHelp == null) return;
    childByName.removeListItems();
    let o = a.clone();
    childByName.addListItemAt(o, 0);
    let childByName2 = o.findChildByName("chat_items");
    if (childByName2 == null) return;
    childByName2.removeListItems();
    this._habboHelp.instantMessageRegistry.holdPurges = true;
    let itemsByUser = this._habboHelp.instantMessageRegistry.getItemsByUser(t) ?? [];
    for (let f of itemsByUser) {
      let l = xmlWindow.clone();
      let childByName = l.getChildByName("text");
      if (childByName != null) {
        if (f.userId < 0) {
          childByName.caption = `${f.userName.split(":")[1] ?? ""}: ${f.text}`;
        } else {
          childByName.caption = `${f.userName}: ${f.text}`;
        }
      }
      l.id = f.index;
      l.procedure = this.onInstantMessageEntryEvent;
      l.color = ChatReportController.COLOR_ITEM_NORMAL;
      childByName2.addListItem(l);
    }
  }
  populateChatMessageList(e, t) {
    let childByName = this._window?.findChildByName("room_items");
    let a = childByName?.getListItemAt(0);
    let xmlWindow = this._habboHelp?.getXmlWindow("chat_report_item");
    if (childByName == null || a == null || xmlWindow == null || this._habboHelp == null) return;
    childByName.removeListItems();
    let o = 0;
    let d = null;
    let c = null;
    this._habboHelp.chatRegistry.holdPurges = true;
    let f = t > 0 ? this._habboHelp.chatRegistry.getItemsByUser(t) : this._habboHelp.chatRegistry.getItems();
    for (let l of f) {
      if (
        l.userId === e ||
        (l.roomId !== o &&
          ((o = l.roomId),
          (d = a.clone()),
          (d.findChildByName("room_name").caption = `Room: ${l.roomName}`),
          childByName.addListItemAt(d, 0),
          (c = d.findChildByName("chat_items")),
          c?.removeListItems()),
        c == null)
      )
        continue;
      let b = xmlWindow.clone();
      let childByName2 = b.getChildByName("text");
      if (childByName2 != null) {
        childByName2.caption = `${l.userName}: ${l.text}`;
      }
      b.id = l.index;
      b.procedure = this.onChatEntryEvent;
      b.color = ChatReportController.COLOR_ITEM_NORMAL;
      c.addListItem(b);
    }
  }
  onChatEntryEvent = __name((e, t) => {
    if (e.type !== WindowMouseEvent.CLICK) return;
    let item = this._habboHelp?.chatRegistry.getItem(t.id);
    if (item != null) {
      if (!item.selected && item.roomId !== this._reportedRoomId) {
        this._reportedRoomId = item.roomId;
        this.deselectChatEntries();
      }
      item.selected = !item.selected;
      t.color = item.selected ? ChatReportController.COLOR_ITEM_SELECTED : ChatReportController.COLOR_ITEM_NORMAL;
    }
  }, "onChatEntryEvent");
  onInstantMessageEntryEvent = __name((e, t) => {
    if (e.type !== WindowMouseEvent.CLICK) return;
    let item = this._habboHelp?.instantMessageRegistry.getItem(this._reportedUserId, t.id);
    if (item != null) {
      item.selected = !item.selected;
      t.color = item.selected ? ChatReportController.COLOR_ITEM_SELECTED : ChatReportController.COLOR_ITEM_NORMAL;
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
      for (let t of habboHelp.instantMessageRegistry.getItems().getKeys())
        for (let r of habboHelp.instantMessageRegistry.getItems().getValue(t) ?? []) r.selected = false;
      for (let t of habboHelp.chatRegistry.getItems()) t.selected = false;
    }
  }
  refreshChatEntries() {
    let childByName = this._window?.findChildByName("room_items");
    if (!(childByName == null || this._habboHelp == null))
      for (let i = 0; i < childByName.numListItems; i++) {
        let childByName2 = childByName.getListItemAt(i)?.findChildByName("chat_items");
        if (childByName2 != null)
          for (let j = 0; j < childByName2.numListItems; j++) {
            let o = childByName2.getListItemAt(j);
            let d = o != null ? this._habboHelp.chatRegistry.getItem(o.id) : null;
            if (o != null && d != null) {
              o.color = d.selected ? ChatReportController.COLOR_ITEM_SELECTED : ChatReportController.COLOR_ITEM_NORMAL;
            }
          }
      }
  }
  refreshInstantMessageEntries() {
    let childByName = this._window?.findChildByName("room_items");
    if (!(childByName == null || this._habboHelp == null))
      for (let i = 0; i < childByName.numListItems; i++) {
        let childByName2 = childByName.getListItemAt(i)?.findChildByName("chat_items");
        if (childByName2 != null)
          for (let j = 0; j < childByName2.numListItems; j++) {
            let o = childByName2.getListItemAt(j);
            let d = o != null ? this._habboHelp.instantMessageRegistry.getItem(this._reportedUserId, o.id) : null;
            if (o != null && d != null) {
              o.color = d.selected ? ChatReportController.COLOR_ITEM_SELECTED : ChatReportController.COLOR_ITEM_NORMAL;
            }
          }
      }
  }
};

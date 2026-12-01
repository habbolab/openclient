var ChatReportController = class ChatReportController {
  constructor(e, t) {
    this._habboHelp = e;
    this._windowProcedure = t;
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
  show(e, t, r) {
    let a = this._habboHelp;
    this._window = a?.getXmlWindow("chat_report");
    if (this._window != null) {
      this._window.procedure = this._windowProcedure;
      this._window.center();
      this._reportedUserId = t;
      this._reportedRoomId = -1;
      if (r === 3) {
        this.deselectInstantMessageEntries();
        this.populateInstantMessageList(e, t);
        return;
      }
      this.deselectChatEntries();
      this.populateChatMessageList(e, t);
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
    let a = this._habboHelp;
    if (a == null) return r;
    if (e === 3) {
      let s = t > 0 ? t : this._reportedUserId;
      let o = a.instantMessageRegistry.getItemsByUser(s) ?? [];
      for (let d of o)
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
    for (let s of a.chatRegistry.getItems())
      if (s.selected) {
        r.push(s.userId);
        r.push(s.text);
      }
    return r;
  }
  populateInstantMessageList(e, t) {
    let r = this._window?.findChildByName("room_items");
    let a = r?.getListItemAt(0);
    let s = this._habboHelp?.getXmlWindow("chat_report_item");
    if (r == null || a == null || s == null || this._habboHelp == null) return;
    r.removeListItems();
    let o = a.clone();
    r.addListItemAt(o, 0);
    let d = o.findChildByName("chat_items");
    if (d == null) return;
    d.removeListItems();
    this._habboHelp.instantMessageRegistry.holdPurges = true;
    let c = this._habboHelp.instantMessageRegistry.getItemsByUser(t) ?? [];
    for (let f of c) {
      let l = s.clone();
      let b = l.getChildByName("text");
      if (b != null) {
        if (f.userId < 0) {
          b.caption = `${f.userName.split(":")[1] ?? ""}: ${f.text}`;
        } else {
          b.caption = `${f.userName}: ${f.text}`;
        }
      }
      l.id = f.index;
      l.procedure = this.onInstantMessageEntryEvent;
      l.color = ChatReportController.COLOR_ITEM_NORMAL;
      d.addListItem(l);
    }
  }
  populateChatMessageList(e, t) {
    let r = this._window?.findChildByName("room_items");
    let a = r?.getListItemAt(0);
    let s = this._habboHelp?.getXmlWindow("chat_report_item");
    if (r == null || a == null || s == null || this._habboHelp == null) return;
    r.removeListItems();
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
          r.addListItemAt(d, 0),
          (c = d.findChildByName("chat_items")),
          c?.removeListItems()),
        c == null)
      )
        continue;
      let b = s.clone();
      let _ = b.getChildByName("text");
      if (_ != null) {
        _.caption = `${l.userName}: ${l.text}`;
      }
      b.id = l.index;
      b.procedure = this.onChatEntryEvent;
      b.color = ChatReportController.COLOR_ITEM_NORMAL;
      c.addListItem(b);
    }
  }
  onChatEntryEvent = __name((e, t) => {
    if (e.type !== WindowMouseEvent.CLICK) return;
    let r = this._habboHelp?.chatRegistry.getItem(t.id);
    if (r != null) {
      if (!r.selected && r.roomId !== this._reportedRoomId) {
        this._reportedRoomId = r.roomId;
        this.deselectChatEntries();
      }
      r.selected = !r.selected;
      t.color = r.selected ? ChatReportController.COLOR_ITEM_SELECTED : ChatReportController.COLOR_ITEM_NORMAL;
    }
  }, "onChatEntryEvent");
  onInstantMessageEntryEvent = __name((e, t) => {
    if (e.type !== WindowMouseEvent.CLICK) return;
    let r = this._habboHelp?.instantMessageRegistry.getItem(this._reportedUserId, t.id);
    if (r != null) {
      r.selected = !r.selected;
      t.color = r.selected ? ChatReportController.COLOR_ITEM_SELECTED : ChatReportController.COLOR_ITEM_NORMAL;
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
    let e = this._habboHelp;
    if (e != null) {
      for (let t of e.instantMessageRegistry.getItems().getKeys())
        for (let r of e.instantMessageRegistry.getItems().getValue(t) ?? []) r.selected = false;
      for (let t of e.chatRegistry.getItems()) t.selected = false;
    }
  }
  refreshChatEntries() {
    let e = this._window?.findChildByName("room_items");
    if (!(e == null || this._habboHelp == null))
      for (let t = 0; t < e.numListItems; t++) {
        let a = e.getListItemAt(t)?.findChildByName("chat_items");
        if (a != null)
          for (let s = 0; s < a.numListItems; s++) {
            let o = a.getListItemAt(s);
            let d = o != null ? this._habboHelp.chatRegistry.getItem(o.id) : null;
            if (o != null && d != null) {
              o.color = d.selected ? ChatReportController.COLOR_ITEM_SELECTED : ChatReportController.COLOR_ITEM_NORMAL;
            }
          }
      }
  }
  refreshInstantMessageEntries() {
    let e = this._window?.findChildByName("room_items");
    if (!(e == null || this._habboHelp == null))
      for (let t = 0; t < e.numListItems; t++) {
        let a = e.getListItemAt(t)?.findChildByName("chat_items");
        if (a != null)
          for (let s = 0; s < a.numListItems; s++) {
            let o = a.getListItemAt(s);
            let d = o != null ? this._habboHelp.instantMessageRegistry.getItem(this._reportedUserId, o.id) : null;
            if (o != null && d != null) {
              o.color = d.selected ? ChatReportController.COLOR_ITEM_SELECTED : ChatReportController.COLOR_ITEM_NORMAL;
            }
          }
      }
  }
};

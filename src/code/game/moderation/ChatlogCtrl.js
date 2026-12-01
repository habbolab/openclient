var ChatlogCtrl = class ChatlogCtrl {
  constructor(e, r, t, i, s = null, o = null, d = null, c = false) {
    this._msg = e;
    this._main = r;
    this._type = t;
    this._id = i;
    this._relatedIssue = s;
    this._embedded = c;
    this._frame = o;
    this._list = d;
  }
  static {
    __name(this, "ChatlogCtrl");
  }
  static CHAT_LINE_POOL = [];
  static CHAT_LINE_POOL_MAX_SIZE = 1e3;
  static CHAT_REPORTED_USER_COLOUR = 4293973667;
  static CHAT_REPORTEE_COLOUR = 4288921072;
  _frame = null;
  _list = null;
  _rooms = [];
  _disposed = false;
  _chatLineTemplate = null;
  _headerRowTemplate = null;
  _hilitedUserIds = new Map();
  _resizeTimer = null;
  _chatterIdsByName = new HabboMap();
  _contentLines = [];
  _headers = [];
  get disposed() {
    return this._disposed;
  }
  show() {
    let e = this._main.getXmlWindow("evidence_frame");
    if (e == null) return;
    e.visible = false;
    let r = e.findChildByName("evidence_list");
    this._headerRowTemplate = r?.getListItemAt(0);
    this._chatLineTemplate = r?.getListItemAt(1);
    r?.removeListItems();
    this._resizeTimer = new Timer(1e3, 1);
    this._resizeTimer.addEventListener(TimerEvent.TIMER, this.onResizeTimer);
    if (this._embedded) {
      e.dispose();
    } else {
      this._frame = e;
      this._frame.procedure = this.onWindow;
      this._frame.visible = true;
      if (this._frame.findChildByTag("close")) {
        this._frame.findChildByTag("close").procedure = this.onClose;
      }
      this._list = r;
    }
    this._main.connection?.send(this._msg);
    this._main.messageHandler.addChatlogListener(this);
  }
  hide() {
    this.dispose();
  }
  onChatlog(e, r, t, i, s) {
    if (!(r !== this._type || t !== this._id || this._disposed)) {
      for (let o of this._contentLines) this.recycleContentLine(o);
      for (let o of this._headers) o.dispose();
      this._contentLines = [];
      this._headers = [];
      this._main.messageHandler.removeChatlogListener(this);
      this._rooms = i;
      this._hilitedUserIds = new Map();
      for (let [o, d] of s) this._hilitedUserIds.set(Number(o), Number(d));
      this.populate();
      this.onResizeTimer();
      if (!this._embedded && this._frame != null) {
        this._frame.caption = e;
        this._frame.visible = true;
      }
    }
  }
  getType() {
    return this._type;
  }
  getId() {
    return `${this._id}`;
  }
  setId(e) {
    this._id = e;
  }
  getFrame() {
    return this._frame;
  }
  dispose() {
    if (!this._disposed) {
      this._disposed = true;
      this._msg = null;
      this._relatedIssue = null;
      if (this._list != null) {
        this._list.removeListItems();
        this._list.dispose();
        this._list = null;
      }
      this._frame?.destroy?.();
      this._frame = null;
      this._resizeTimer?.stop();
      this._resizeTimer?.removeEventListener(TimerEvent.TIMER, this.onResizeTimer);
      this._resizeTimer = null;
      if (!this._embedded) {
        for (let e of this._contentLines) this.recycleContentLine(e);
        for (let e of this._headers) e.dispose();
      }
      this._contentLines = [];
      this._headers = [];
      this._chatLineTemplate?.dispose();
      this._chatLineTemplate = null;
      this._headerRowTemplate?.dispose();
      this._headerRowTemplate = null;
    }
  }
  populate() {
    if (this._list != null) {
      this._list.autoArrangeItems = false;
      this._list.removeListItems();
      for (let e of this._rooms) this.populateEvidence(e);
      this._list.autoArrangeItems = true;
    }
  }
  populateEvidence(e) {
    let r = this.createHeaderLine();
    let t = r.findChildByName("text");
    let i = r.findChildByName("btnHeaderAction");
    let s = r.findChildByName("btnHeaderAction2");
    switch ((s != null && (s.visible = false), e.recordType)) {
      case ChatRecordData.TYPE_ROOM_CHAT:
        if (e.roomId > 0) {
          if (i != null) {
            i.caption = "Room tool";
          }
          if (t != null) {
            t.caption = e.roomName == null ? `Room #${e.roomId}` : `Room: ${e.roomName}`;
          }
          if (s != null) {
            s.visible = true;
            s.caption = "View room";
            new OpenRoomInSpectatorMode(this._main, s, e.roomId);
          }
          if (i != null) {
            new OpenRoomTool(this._embedded ? null : this._frame, this._main, i, e.roomId);
          }
        }
        break;
      case ChatRecordData.TYPE_IM_SESSION:
        if (t) {
          t.caption = "IM session";
        }
        break;
      case ChatRecordData.TYPE_DISCUSSION_THREAD:
        if (t) {
          t.caption = "Forum thread";
        }
        if (s != null) {
          s.visible = true;
          s.caption = "Open thread";
          new OpenDiscussionThread(this._main, s, e.groupId, e.threadId);
        }
        if (i != null) {
          i.caption = "Delete";
          new HideDiscussionThread(this._main, this, i, e.groupId, e.threadId);
        }
        break;
      case ChatRecordData.TYPE_DISCUSSION_MESSAGE:
        if (t) {
          t.caption = "Forum message";
        }
        if (s != null) {
          s.visible = true;
          s.caption = "Open Message";
          new OpenDiscussionMessage(this._main, s, e.groupId, e.threadId, e.messageIndex);
        }
        if (i != null) {
          i.caption = "Delete";
          new HideDiscussionMessage(this._main, this, i, e.groupId, e.threadId, e.messageId);
        }
        break;
      case ChatRecordData.TYPE_SELFIE:
        if (t) {
          t.caption = "Selfie report";
        }
        if (s != null) {
          s.visible = true;
          s.caption = "View selfie";
          new OpenExternalLink(s, e.url);
        }
        if (i != null) {
          i.visible = true;
          i.caption = "Room tool";
          new OpenRoomTool(this._embedded ? null : this._frame, this._main, i, e.roomId);
        }
        break;
      case ChatRecordData.TYPE_PHOTO_REPORT:
        if (t) {
          t.caption = "Photo report";
        }
        if (s != null) {
          s.visible = true;
          s.caption = "Moderate photo";
          let c = this._main.getProperty("stories.admin.tool.base.url");
          if (StringUtil.isEmpty(c)) {
            c = "https://theallseeingeye.sulake.com/habbo-stories-admin/#/photos/";
          }
          c += e.extraDataId;
          new OpenExternalLink(s, c);
        }
        if (i != null) {
          i.visible = true;
          i.caption = "Room tool";
          new OpenRoomTool(this._embedded ? null : this._frame, this._main, i, e.roomId);
        }
        break;
    }
    this.addHeaderLineToList(r);
    let o = true;
    let d = -1;
    for (let c = 0; c < e.chatlog.length; c++) {
      let f = e.chatlog[c];
      this.populateContentLine(f, o);
      o = !o;
      if (f.hasHighlighting && d === -1) {
        d = c;
      }
    }
    if (d > -1 && this._list != null && ((this._list.autoArrangeItems = true), this._list.maxScrollV > 0)) {
      let c = this._list.getListItemAt(d);
      if (c != null) {
        this._list.scrollV = c.y / this._list.maxScrollV;
      }
    }
  }
  addContentLineToList(e) {
    this._list?.addListItem(e);
    this._contentLines.push(e);
  }
  addHeaderLineToList(e) {
    this._list?.addListItem(e);
    this._headers.push(e);
  }
  createContentLine() {
    return ChatlogCtrl.CHAT_LINE_POOL.length > 0 ? ChatlogCtrl.CHAT_LINE_POOL.pop() : this._chatLineTemplate?.clone();
  }
  recycleContentLine(e) {
    if (ChatlogCtrl.CHAT_LINE_POOL.length < ChatlogCtrl.CHAT_LINE_POOL_MAX_SIZE && this._chatLineTemplate != null) {
      e.findChildByName("chatter_txt")?.removeEventListener(WindowMouseEvent.CLICK, this.onUserClick);
      e.width = this._chatLineTemplate.width;
      e.height = this._chatLineTemplate.height - 10;
      ChatlogCtrl.CHAT_LINE_POOL.push(e);
      return;
    }
    e.dispose();
  }
  createHeaderLine() {
    return this._headerRowTemplate?.clone();
  }
  populateContentLine(e, r) {
    let t = this.createContentLine();
    let i = t.findChildByName("time_txt");
    let s = t.findChildByName("chatter_txt");
    let o = t.findChildByName("msg_txt");
    if (i != null) {
      i.caption = e.timeStamp;
    }
    let d = this._hilitedUserIds.get(e.chatterId);
    t.color =
      d != null
        ? d === 0
          ? ChatlogCtrl.CHAT_REPORTED_USER_COLOUR
          : ChatlogCtrl.CHAT_REPORTEE_COLOUR
        : r
          ? 4291030266
          : 4294967295;
    if (e.chatterId > 0) {
      if (s != null) {
        s.text = e.chatterName;
        s.underline = true;
        s.addEventListener(WindowMouseEvent.CLICK, this.onUserClick);
      }
      if (this._chatterIdsByName.getValue(e.chatterName) == null) {
        this._chatterIdsByName.add(e.chatterName, e.chatterId);
      }
    } else {
      if (e.chatterId === 0) {
        if (s != null) {
          s.text = "Bot / pet";
          s.underline = false;
        }
      } else {
        if (s != null) {
          s.text = "-";
          s.underline = false;
        }
      }
    }
    if (s != null) {
      // patch 007-modtools-chatlog-text
      s.color = t.color;
      // end patch 007-modtools-chatlog-text
    }
    if (i != null) {
      i.color = t.color;
    }
    if (o != null) {
      // patch 007-modtools-chatlog-text
      o.color = t.color;
      // end patch 007-modtools-chatlog-text
      o.text = e.msg;
      let c = Math.max(i?.height ?? 0, o.textHeight + 5);
      o.height = c;
      if (s != null) {
        s.height = c;
      }
      if (i != null) {
        i.height = c;
      }
      t.height = c;
    }
    this.addContentLineToList(t);
  }
  onUserClick = __name((e) => {
    let r = e.target?.caption ?? "";
    let t = this._chatterIdsByName.getValue(r);
    if (t != null) {
      this._main.windowTracker.show(
        new UserInfoFrameCtrl(this._main, t, this._relatedIssue),
        this._frame,
        false,
        false,
        true,
      );
    }
  }, "onUserClick");
  onClose = __name((e) => {
    if (e.type === WindowMouseEvent.CLICK) {
      this.dispose();
    }
  }, "onClose");
  onWindow = __name((e, r) => {
    if (!(e.type !== WindowEvent.WINDOW_EVENT_RESIZED || r !== this._frame)) {
      this._resizeTimer?.reset();
      this._resizeTimer?.start();
    }
  }, "onWindow");
  onResizeTimer = __name(() => {
    this.refreshListDims();
    this.refreshScrollBarVisibility();
  }, "onResizeTimer");
  refreshListDims() {
    if (this._list != null) {
      this._list.autoArrangeItems = false;
      for (let e = 0; e < this._list.numListItems; e++) {
        let r = this._list.getListItemAt(e);
        if (r == null || r.name !== "chatline") continue;
        let t = r.findChildByName("msg_txt");
        if (t != null) {
          t.width = r.width - t.x;
          t.height = t.textHeight + 5;
          r.height = t.height;
        }
      }
      this._list.autoArrangeItems = true;
    }
  }
  refreshScrollBarVisibility() {
    let r = this._list?.parent?.getChildByName("scroller") ?? null;
    let t = (this._list?.scrollableRegion.height ?? 0) > (this._list?.height ?? 0);
    let i = 22;
    return (r?.visible ?? false)
      ? !t && this._list != null
        ? ((r.visible = false), (this._list.width += i), true)
        : false
      : t && this._list != null && r != null
        ? ((r.visible = true), (this._list.width -= i), true)
        : false;
  }
};

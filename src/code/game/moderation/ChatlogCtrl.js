var ChatlogCtrl = class ChatlogCtrl {
  constructor(msg, main, type, id, relatedIssue = null, frame = null, list = null, embedded = false) {
    this._msg = msg;
    this._main = main;
    this._type = type;
    this._id = id;
    this._relatedIssue = relatedIssue;
    this._embedded = embedded;
    this._frame = frame;
    this._list = list;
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
    let xmlWindow = this._main.getXmlWindow("evidence_frame");
    if (xmlWindow == null) return;
    xmlWindow.visible = false;
    let evidenceList = xmlWindow.findChildByName("evidence_list");
    this._headerRowTemplate = evidenceList?.getListItemAt(0);
    this._chatLineTemplate = evidenceList?.getListItemAt(1);
    evidenceList?.removeListItems();
    this._resizeTimer = new Timer(1e3, 1);
    this._resizeTimer.addEventListener(TimerEvent.TIMER, this.onResizeTimer);
    if (this._embedded) {
      xmlWindow.dispose();
    } else {
      this._frame = xmlWindow;
      this._frame.procedure = this.onWindow;
      this._frame.visible = true;
      if (this._frame.findChildByTag("close")) {
        this._frame.findChildByTag("close").procedure = this.onClose;
      }
      this._list = evidenceList;
    }
    this._main.connection?.send(this._msg);
    this._main.messageHandler.addChatlogListener(this);
  }
  hide() {
    this.dispose();
  }
  onChatlog(caption, type, id, rooms, hilitedUsers) {
    if (!(type !== this._type || id !== this._id || this._disposed)) {
      for (let contentLine of this._contentLines) this.recycleContentLine(contentLine);
      for (let header of this._headers) header.dispose();
      this._contentLines = [];
      this._headers = [];
      this._main.messageHandler.removeChatlogListener(this);
      this._rooms = rooms;
      this._hilitedUserIds = new Map();
      for (let [userId, hiliteType] of hilitedUsers) this._hilitedUserIds.set(Number(userId), Number(hiliteType));
      this.populate();
      this.onResizeTimer();
      if (!this._embedded && this._frame != null) {
        this._frame.caption = caption;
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
  setId(id) {
    this._id = id;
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
        for (let contentLine of this._contentLines) this.recycleContentLine(contentLine);
        for (let header of this._headers) header.dispose();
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
      for (let chatRecordData of this._rooms) this.populateEvidence(chatRecordData);
      this._list.autoArrangeItems = true;
    }
  }
  populateEvidence(chatRecordData) {
    let headerLine = this.createHeaderLine();
    let text = headerLine.findChildByName("text");
    let buttonHeaderAction = headerLine.findChildByName("btnHeaderAction");
    let buttonHeaderAction2 = headerLine.findChildByName("btnHeaderAction2");
    switch ((buttonHeaderAction2 != null && (buttonHeaderAction2.visible = false), chatRecordData.recordType)) {
      case ChatRecordData.TYPE_ROOM_CHAT:
        if (chatRecordData.roomId > 0) {
          if (buttonHeaderAction != null) {
            buttonHeaderAction.caption = "Room tool";
          }
          if (text != null) {
            text.caption =
              chatRecordData.roomName == null ? `Room #${chatRecordData.roomId}` : `Room: ${chatRecordData.roomName}`;
          }
          if (buttonHeaderAction2 != null) {
            buttonHeaderAction2.visible = true;
            buttonHeaderAction2.caption = "View room";
            new OpenRoomInSpectatorMode(this._main, buttonHeaderAction2, chatRecordData.roomId);
          }
          if (buttonHeaderAction != null) {
            new OpenRoomTool(
              this._embedded ? null : this._frame,
              this._main,
              buttonHeaderAction,
              chatRecordData.roomId,
            );
          }
        }
        break;
      case ChatRecordData.TYPE_IM_SESSION:
        if (text) {
          text.caption = "IM session";
        }
        break;
      case ChatRecordData.TYPE_DISCUSSION_THREAD:
        if (text) {
          text.caption = "Forum thread";
        }
        if (buttonHeaderAction2 != null) {
          buttonHeaderAction2.visible = true;
          buttonHeaderAction2.caption = "Open thread";
          new OpenDiscussionThread(this._main, buttonHeaderAction2, chatRecordData.groupId, chatRecordData.threadId);
        }
        if (buttonHeaderAction != null) {
          buttonHeaderAction.caption = "Delete";
          new HideDiscussionThread(
            this._main,
            this,
            buttonHeaderAction,
            chatRecordData.groupId,
            chatRecordData.threadId,
          );
        }
        break;
      case ChatRecordData.TYPE_DISCUSSION_MESSAGE:
        if (text) {
          text.caption = "Forum message";
        }
        if (buttonHeaderAction2 != null) {
          buttonHeaderAction2.visible = true;
          buttonHeaderAction2.caption = "Open Message";
          new OpenDiscussionMessage(
            this._main,
            buttonHeaderAction2,
            chatRecordData.groupId,
            chatRecordData.threadId,
            chatRecordData.messageIndex,
          );
        }
        if (buttonHeaderAction != null) {
          buttonHeaderAction.caption = "Delete";
          new HideDiscussionMessage(
            this._main,
            this,
            buttonHeaderAction,
            chatRecordData.groupId,
            chatRecordData.threadId,
            chatRecordData.messageId,
          );
        }
        break;
      case ChatRecordData.TYPE_SELFIE:
        if (text) {
          text.caption = "Selfie report";
        }
        if (buttonHeaderAction2 != null) {
          buttonHeaderAction2.visible = true;
          buttonHeaderAction2.caption = "View selfie";
          new OpenExternalLink(buttonHeaderAction2, chatRecordData.url);
        }
        if (buttonHeaderAction != null) {
          buttonHeaderAction.visible = true;
          buttonHeaderAction.caption = "Room tool";
          new OpenRoomTool(this._embedded ? null : this._frame, this._main, buttonHeaderAction, chatRecordData.roomId);
        }
        break;
      case ChatRecordData.TYPE_PHOTO_REPORT:
        if (text) {
          text.caption = "Photo report";
        }
        if (buttonHeaderAction2 != null) {
          buttonHeaderAction2.visible = true;
          buttonHeaderAction2.caption = "Moderate photo";
          let photoUrl = this._main.getProperty("stories.admin.tool.base.url");
          if (StringUtil.isEmpty(photoUrl)) {
            photoUrl = "https://theallseeingeye.sulake.com/habbo-stories-admin/#/photos/";
          }
          photoUrl += chatRecordData.extraDataId;
          new OpenExternalLink(buttonHeaderAction2, photoUrl);
        }
        if (buttonHeaderAction != null) {
          buttonHeaderAction.visible = true;
          buttonHeaderAction.caption = "Room tool";
          new OpenRoomTool(this._embedded ? null : this._frame, this._main, buttonHeaderAction, chatRecordData.roomId);
        }
        break;
    }
    this.addHeaderLineToList(headerLine);
    let alternate = true;
    let firstHighlightIndex = -1;
    for (let i = 0; i < chatRecordData.chatlog.length; i++) {
      let chatlineData = chatRecordData.chatlog[i];
      this.populateContentLine(chatlineData, alternate);
      alternate = !alternate;
      if (chatlineData.hasHighlighting && firstHighlightIndex === -1) {
        firstHighlightIndex = i;
      }
    }
    if (
      firstHighlightIndex > -1 &&
      this._list != null &&
      ((this._list.autoArrangeItems = true), this._list.maxScrollV > 0)
    ) {
      let listItem = this._list.getListItemAt(firstHighlightIndex);
      if (listItem != null) {
        this._list.scrollV = listItem.y / this._list.maxScrollV;
      }
    }
  }
  addContentLineToList(contentLine) {
    this._list?.addListItem(contentLine);
    this._contentLines.push(contentLine);
  }
  addHeaderLineToList(headerLine) {
    this._list?.addListItem(headerLine);
    this._headers.push(headerLine);
  }
  createContentLine() {
    return ChatlogCtrl.CHAT_LINE_POOL.length > 0 ? ChatlogCtrl.CHAT_LINE_POOL.pop() : this._chatLineTemplate?.clone();
  }
  recycleContentLine(contentLine) {
    if (ChatlogCtrl.CHAT_LINE_POOL.length < ChatlogCtrl.CHAT_LINE_POOL_MAX_SIZE && this._chatLineTemplate != null) {
      contentLine.findChildByName("chatter_txt")?.removeEventListener(WindowMouseEvent.CLICK, this.onUserClick);
      contentLine.width = this._chatLineTemplate.width;
      contentLine.height = this._chatLineTemplate.height - 10;
      ChatlogCtrl.CHAT_LINE_POOL.push(contentLine);
      return;
    }
    contentLine.dispose();
  }
  createHeaderLine() {
    return this._headerRowTemplate?.clone();
  }
  populateContentLine(chatlineData, alternate) {
    let contentLine = this.createContentLine();
    let timeText = contentLine.findChildByName("time_txt");
    let chatterText = contentLine.findChildByName("chatter_txt");
    let messageText = contentLine.findChildByName("msg_txt");
    if (timeText != null) {
      timeText.caption = chatlineData.timeStamp;
    }
    let hilite = this._hilitedUserIds.get(chatlineData.chatterId);
    contentLine.color =
      hilite != null
        ? hilite === 0
          ? ChatlogCtrl.CHAT_REPORTED_USER_COLOUR
          : ChatlogCtrl.CHAT_REPORTEE_COLOUR
        : alternate
          ? 4291030266
          : 4294967295;
    if (chatlineData.chatterId > 0) {
      if (chatterText != null) {
        chatterText.text = chatlineData.chatterName;
        chatterText.underline = true;
        chatterText.addEventListener(WindowMouseEvent.CLICK, this.onUserClick);
      }
      if (this._chatterIdsByName.getValue(chatlineData.chatterName) == null) {
        this._chatterIdsByName.add(chatlineData.chatterName, chatlineData.chatterId);
      }
    } else {
      if (chatlineData.chatterId === 0) {
        if (chatterText != null) {
          chatterText.text = "Bot / pet";
          chatterText.underline = false;
        }
      } else {
        if (chatterText != null) {
          chatterText.text = "-";
          chatterText.underline = false;
        }
      }
    }
    if (chatterText != null) {
      // patch 007-modtools-chatlog-text
      chatterText.color = contentLine.color;
      // end patch 007-modtools-chatlog-text
    }
    if (timeText != null) {
      timeText.color = contentLine.color;
    }
    if (messageText != null) {
      // patch 007-modtools-chatlog-text
      messageText.color = contentLine.color;
      // end patch 007-modtools-chatlog-text
      messageText.text = chatlineData.msg;
      let lineHeight = Math.max(timeText?.height ?? 0, messageText.textHeight + 5);
      messageText.height = lineHeight;
      if (chatterText != null) {
        chatterText.height = lineHeight;
      }
      if (timeText != null) {
        timeText.height = lineHeight;
      }
      contentLine.height = lineHeight;
    }
    this.addContentLineToList(contentLine);
  }
  onUserClick = __name((event) => {
    let caption = event.target?.caption ?? "";
    let value = this._chatterIdsByName.getValue(caption);
    if (value != null) {
      this._main.windowTracker.show(
        new UserInfoFrameCtrl(this._main, value, this._relatedIssue),
        this._frame,
        false,
        false,
        true,
      );
    }
  }, "onUserClick");
  onClose = __name((event) => {
    if (event.type === WindowMouseEvent.CLICK) {
      this.dispose();
    }
  }, "onClose");
  onWindow = __name((event, window) => {
    if (!(event.type !== WindowEvent.WINDOW_EVENT_RESIZED || window !== this._frame)) {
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
      for (let i = 0; i < this._list.numListItems; i++) {
        let listItem = this._list.getListItemAt(i);
        if (listItem == null || listItem.name !== "chatline") continue;
        let messageText = listItem.findChildByName("msg_txt");
        if (messageText != null) {
          messageText.width = listItem.width - messageText.x;
          messageText.height = messageText.textHeight + 5;
          listItem.height = messageText.height;
        }
      }
      this._list.autoArrangeItems = true;
    }
  }
  refreshScrollBarVisibility() {
    let scroller = this._list?.parent?.getChildByName("scroller") ?? null;
    let needsScrollBar = (this._list?.scrollableRegion.height ?? 0) > (this._list?.height ?? 0);
    let scrollBarWidth = 22;
    return (scroller?.visible ?? false)
      ? !needsScrollBar && this._list != null
        ? ((scroller.visible = false), (this._list.width += scrollBarWidth), true)
        : false
      : needsScrollBar && this._list != null && scroller != null
        ? ((scroller.visible = true), (this._list.width -= scrollBarWidth), true)
        : false;
  }
};

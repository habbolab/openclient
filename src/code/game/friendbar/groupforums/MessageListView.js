var MessageListView = class MessageListView {
  static {
    __name(this, "MessageListView");
  }
  static UNREAD_MESSAGE_STATUS = -1;
  static QUOTE_INDENT = 20;
  static MARKUP_PATTERN = new RegExp("\\\\?(?:(?:\\*([^*]+)\\*)|(?:_([^_]+)_)|(?:@\\S+))");
  static QUOTE_PATTERN = new RegExp("^>(?: ?|$)");
  static QUOTE_BG_COLOR = 4291611852;
  _controller;
  _mainView;
  _list;
  _listItemTemplate;
  _forumData;
  _threadData;
  _messagesListData;
  _populatingList = true;
  constructor(e, t, r, a, s) {
    this._mainView = e;
    this._controller = this._mainView.controller;
    this._list = t;
    this._listItemTemplate = this._controller.windowManager.buildFromXML(
      this._controller.assets.getAssetByName("groupforum_message_list_item_xml")?.content,
    );
    this._forumData = r;
    this._threadData = a;
    this._messagesListData = s;
  }
  update() {
    if (this._list.numListItems > 0) {
      this._list.destroyListItems();
    }
    this._list.invalidate();
    let e = this._controller.getThreadLastReadMessageIndex(this._messagesListData.threadId);
    this._populatingList = true;
    this._list.autoArrangeItems = false;
    for (let t of this._messagesListData.messages) {
      let r = t.messageIndex > e;
      this._list.addListItem(this.createListItem(t, r));
    }
    this._populatingList = false;
    this.updateItemSizes();
  }
  updateItemSizes() {
    if (this._populatingList) return;
    let e = this._list.scrollableWindow.width;
    this.updateItemSizesInternal();
    if (this._list.scrollableWindow.width !== e) {
      this.updateItemSizesInternal();
    }
  }
  updateItemSizesInternal() {
    this._list.autoArrangeItems = false;
    for (let e = 0; e < this._list.numListItems; e++) {
      let t = this._list.getListItemAt(e);
      let r = t.findChildByName("texts_container");
      let a = t.findChildByName("message_text_container");
      t.width = this._list.scrollableWindow.width - 2;
      let s = 2;
      for (let o = 0; o < a.numChildren; o++) {
        let d = a.getChildAt(o);
        d.y = s;
        s = d.bottom | 0;
      }
      a.height = s;
      t.height = r.height + a.bottom;
    }
    this._list.autoArrangeItems = true;
  }
  createListItem(e, t = false) {
    let r = this._listItemTemplate.clone();
    r.name = "message_" + e.messageId;
    let a = e.state;
    let s = this._forumData.canModerate;
    let o = this._forumData.isStaff;
    let d = r.findChildByName("texts_container");
    d.id = e.messageId;
    d.findChildByName("date").caption = this._mainView.getAsDaysHoursMinutes(e.creationTimeAsSecondsAgo);
    d.findChildByName("reply_num").caption = "#" + (e.messageIndex + 1);
    let c = r.findChildByName("message_text");
    if (t) {
      a = MessageListView.UNREAD_MESSAGE_STATUS;
    }
    if (a === ForumMessageStateEnum.PERMANENTLY_HIDDEN_BY_MOD && !o) {
      c.text = this.getModerationMessage(e) ?? "";
    } else {
      if (a > ForumMessageStateEnum.RESTORED_BY_ADMIN && !s) {
        c.text = this.getModerationMessage(e) ?? "";
      } else {
        MessageListView.initMessageText(c, e.messageText);
      }
    }
    let f = r.findChildByName("msg_container");
    let l = MessageListView.getMessageColor(a);
    f.color = l[0];
    let b = r.findChildByName("avatar_image");
    let _ = MessageListView.getMessageColor(a);
    b.color = _[1];
    b.id = e.authorId;
    b.removeEventListener(WindowMouseEvent.CLICK, this.onSelectAuthor);
    b.addEventListener(WindowMouseEvent.CLICK, this.onSelectAuthor);
    b.findChildByName("avatar_widget").widget.figure = e.authorFigure;
    b.findChildByName("author").caption = e.authorName;
    b.findChildByName("author_post_count").caption =
      e.authorPostCount + " " + this._controller.localizationManager.getLocalization("messageboard.messages", "posts");
    this.handleButtonVisibility(r, e, a);
    return r;
  }
  updateElement(e) {
    let t = e.messageId;
    let r = this._list.getListItemByName("message_" + t);
    if (r == null) return;
    let a = this._list.getListItemIndex(r);
    this._populatingList = true;
    this._list.autoArrangeItems = false;
    this._list.removeListItemAt(a);
    this._list.addListItemAt(this.createListItem(e), a);
    this._populatingList = false;
    this.updateItemSizes();
  }
  handleButtonVisibility(e, t, r) {
    let a = this._forumData.canModerate;
    let s = this._forumData.isStaff;
    let o = this._forumData.canReport;
    let d = this._forumData.canPostMessage;
    let c = e.findChildByName("delete_message");
    c.removeEventListener(WindowMouseEvent.CLICK, this.onDelete);
    c.removeEventListener(WindowMouseEvent.CLICK, this.onUndelete);
    if (a) {
      c.id = t.messageId;
      let f = c.getChildByName("icon");
      switch (r) {
        case ForumMessageStateEnum.HIDDEN_BY_ADMIN:
          c.addEventListener(WindowMouseEvent.CLICK, this.onUndelete);
          f.assetUri = "forum_forum_unhide";
          break;
        case ForumMessageStateEnum.PERMANENTLY_HIDDEN_BY_MOD:
          if (s) {
            c.addEventListener(WindowMouseEvent.CLICK, this.onUndelete);
            f.assetUri = "forum_forum_unhide";
          } else {
            c.visible = false;
          }
          break;
        case ForumMessageStateEnum.DEFAULT_STATE:
        case ForumMessageStateEnum.RESTORED_BY_ADMIN:
        default:
          c.addEventListener(WindowMouseEvent.CLICK, this.onDelete);
          f.assetUri = "forum_forum_hide";
          break;
      }
    } else c.visible = false;
    c = e.findChildByName("report_message");
    if (o) {
      c.id = t.messageId;
      c.removeEventListener(WindowMouseEvent.CLICK, this.onReport);
      c.addEventListener(WindowMouseEvent.CLICK, this.onReport);
    } else {
      c.visible = false;
    }
    c = e.findChildByName("reply_message");
    if (d) {
      c.id = t.messageId;
      c.removeEventListener(WindowMouseEvent.CLICK, this.onReply);
      c.addEventListener(WindowMouseEvent.CLICK, this.onReply);
    } else {
      c.visible = false;
    }
  }
  static getMessageColor(e) {
    switch (e) {
      case ForumMessageStateEnum.HIDDEN_BY_ADMIN:
        return [4293519840, 4292335567];
      case ForumMessageStateEnum.PERMANENTLY_HIDDEN_BY_MOD:
        return [4294952634, 4294959058];
      case MessageListView.UNREAD_MESSAGE_STATUS:
        return [4294964441, 4291227641];
      case ForumMessageStateEnum.DEFAULT_STATE:
      case ForumMessageStateEnum.RESTORED_BY_ADMIN:
      default:
        return [4294967295, 4291227641];
    }
  }
  getModerationMessage(e) {
    switch (e.state) {
      case ForumMessageStateEnum.HIDDEN_BY_ADMIN:
        return this._controller.localizationManager.getLocalizationWithParams(
          "groupforum.view.message_hidden_by_admin",
          "",
          "admin_name",
          e.adminName,
        );
      case ForumMessageStateEnum.PERMANENTLY_HIDDEN_BY_MOD:
        return this._controller.localizationManager.getLocalizationWithParams(
          "groupforum.view.message_hidden_by_staff",
          "",
          "admin_name",
          e.adminName,
        );
      default:
        return null;
    }
  }
  scrollToSpecificElement(e, t = false) {
    let r;
    if (t) {
      r = this._list.getListItemAt(e - 1);
    } else {
      r = this._list.getListItemByName("message_" + e);
    }
    if (r != null) {
      this._list.scrollV = r.bottom / this._list.maxScrollV;
    }
  }
  onReport = __name((e) => {
    this._controller.reportMessage(this._forumData, this._threadData.threadId, e.target.id | 0);
  }, "onReport");
  onUndelete = __name((e) => {
    this._controller.unDeleteMessage(this._forumData, this._threadData.threadId, e.target.id | 0);
  }, "onUndelete");
  onDelete = __name((e) => {
    this._controller.deleteMessage(this._forumData, this._threadData.threadId, e.target.id | 0);
  }, "onDelete");
  onSelectAuthor = __name((e) => {
    this._controller.getUserInfo(e.target.id | 0);
  }, "onSelectAuthor");
  onReply = __name((e) => {
    let t = e.target.id | 0;
    let r = this._messagesListData.messagesById.getValue(t);
    if (r != null) {
      this._mainView.openComposeMessageView(this._threadData, r);
    }
  }, "onReply");
  static initMessageText(e, t) {
    let r = e.parent;
    r.removeChild(e);
    let a = t.split("\r");
    let s = new StringBuffer();
    let o = 0;
    for (let d of a) {
      let c = d;
      let f = 0;
      let l = MessageListView.QUOTE_PATTERN.exec(c);
      if (l != null) {
        f = 1;
        c = c.substring(l[0].length);
      }
      if (f !== o) {
        MessageListView.addTextBlock(r, e, s, o);
        o = f;
      } else {
        if (s.length > 0) {
          s.add("\r");
        }
      }
      MessageListView.parseMessageChunk(s, c);
    }
    MessageListView.addTextBlock(r, e, s, o);
  }
  static parseMessageChunk(e, t) {
    for (;;) {
      let r = MessageListView.MARKUP_PATTERN.exec(t);
      if (r == null) break;
      if (r.index > 0) {
        e.addEscaped(t.substring(0, r.index));
      }
      let a = r[0].length;
      switch (t.charAt(r.index)) {
        case "*":
          e.add(" <b>");
          MessageListView.parseMessageChunk(e, t.substring(r.index + 1, r.index + a - 1));
          e.add("</b> ");
          break;
        case "_":
          e.add(" <i>");
          MessageListView.parseMessageChunk(e, t.substring(r.index + 1, r.index + a - 1));
          e.add("</i> ");
          break;
        case "@":
          if (r.index === 0 || (r.index > 0 && t.substring(r.index - 1, r.index) === " ")) {
            let s = t.substring(r.index + 1, r.index + a);
            e.add("<u>").addEscaped(s).add("</u>");
            break;
          } else e.add("@");
        default:
          e.add(t.charAt(r.index + 1));
          t = t.substring(r.index + 2);
          continue;
      }
      t = t.substring(r.index + a);
    }
    e.addEscaped(t);
  }
  static addTextBlock(e, t, r, a) {
    let s = r.toString();
    let o = t.clone();
    e.addChild(o);
    o.htmlText = s;
    if (a > 0) {
      o.x += a * MessageListView.QUOTE_INDENT;
      o.width -= (a + 1) * MessageListView.QUOTE_INDENT;
      o.color = MessageListView.QUOTE_BG_COLOR;
      o.background = true;
    }
    r.reset();
  }
};

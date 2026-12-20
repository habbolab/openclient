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
  constructor(mainView, list, forumData, threadData, messagesListData) {
    this._mainView = mainView;
    this._controller = this._mainView.controller;
    this._list = list;
    this._listItemTemplate = this._controller.windowManager.buildFromXML(
      this._controller.assets.getAssetByName("groupforum_message_list_item_xml")?.content,
    );
    this._forumData = forumData;
    this._threadData = threadData;
    this._messagesListData = messagesListData;
  }
  update() {
    if (this._list.numListItems > 0) {
      this._list.destroyListItems();
    }
    this._list.invalidate();
    let threadLastReadMessageIndex = this._controller.getThreadLastReadMessageIndex(this._messagesListData.threadId);
    this._populatingList = true;
    this._list.autoArrangeItems = false;
    for (let t of this._messagesListData.messages) {
      let r = t.messageIndex > threadLastReadMessageIndex;
      this._list.addListItem(this.createListItem(t, r));
    }
    this._populatingList = false;
    this.updateItemSizes();
  }
  updateItemSizes() {
    if (this._populatingList) return;
    let width = this._list.scrollableWindow.width;
    this.updateItemSizesInternal();
    if (this._list.scrollableWindow.width !== width) {
      this.updateItemSizesInternal();
    }
  }
  updateItemSizesInternal() {
    this._list.autoArrangeItems = false;
    for (let i = 0; i < this._list.numListItems; i++) {
      let t = this._list.getListItemAt(i);
      let childByName = t.findChildByName("texts_container");
      let childByName2 = t.findChildByName("message_text_container");
      t.width = this._list.scrollableWindow.width - 2;
      let s = 2;
      for (let j = 0; j < childByName2.numChildren; j++) {
        let d = childByName2.getChildAt(j);
        d.y = s;
        s = d.bottom | 0;
      }
      childByName2.height = s;
      t.height = childByName.height + childByName2.bottom;
    }
    this._list.autoArrangeItems = true;
  }
  createListItem(messageData, t = false) {
    let r = this._listItemTemplate.clone();
    r.name = "message_" + messageData.messageId;
    let a = messageData.state;
    let canModerate = this._forumData.canModerate;
    let isStaff = this._forumData.isStaff;
    let childByName = r.findChildByName("texts_container");
    childByName.id = messageData.messageId;
    childByName.findChildByName("date").caption = this._mainView.getAsDaysHoursMinutes(
      messageData.creationTimeAsSecondsAgo,
    );
    childByName.findChildByName("reply_num").caption = "#" + (messageData.messageIndex + 1);
    let childByName2 = r.findChildByName("message_text");
    if (t) {
      a = MessageListView.UNREAD_MESSAGE_STATUS;
    }
    if (a === ForumMessageStateEnum.PERMANENTLY_HIDDEN_BY_MOD && !isStaff) {
      childByName2.text = this.getModerationMessage(messageData) ?? "";
    } else {
      if (a > ForumMessageStateEnum.RESTORED_BY_ADMIN && !canModerate) {
        childByName2.text = this.getModerationMessage(messageData) ?? "";
      } else {
        MessageListView.initMessageText(childByName2, messageData.messageText);
      }
    }
    let childByName3 = r.findChildByName("msg_container");
    let messageColor = MessageListView.getMessageColor(a);
    childByName3.color = messageColor[0];
    let b = r.findChildByName("avatar_image");
    let messageColor2 = MessageListView.getMessageColor(a);
    b.color = messageColor2[1];
    b.id = messageData.authorId;
    b.removeEventListener(WindowMouseEvent.CLICK, this.onSelectAuthor);
    b.addEventListener(WindowMouseEvent.CLICK, this.onSelectAuthor);
    b.findChildByName("avatar_widget").widget.figure = messageData.authorFigure;
    b.findChildByName("author").caption = messageData.authorName;
    b.findChildByName("author_post_count").caption =
      messageData.authorPostCount +
      " " +
      this._controller.localizationManager.getLocalization("messageboard.messages", "posts");
    this.handleButtonVisibility(r, messageData, a);
    return r;
  }
  updateElement(messageData) {
    let messageId = messageData.messageId;
    let listItemByName = this._list.getListItemByName("message_" + messageId);
    if (listItemByName == null) return;
    let listItemIndex = this._list.getListItemIndex(listItemByName);
    this._populatingList = true;
    this._list.autoArrangeItems = false;
    this._list.removeListItemAt(listItemIndex);
    this._list.addListItemAt(this.createListItem(messageData), listItemIndex);
    this._populatingList = false;
    this.updateItemSizes();
  }
  handleButtonVisibility(e, messageData, r) {
    let canModerate = this._forumData.canModerate;
    let isStaff = this._forumData.isStaff;
    let canReport = this._forumData.canReport;
    let canPostMessage = this._forumData.canPostMessage;
    let c = e.findChildByName("delete_message");
    c.removeEventListener(WindowMouseEvent.CLICK, this.onDelete);
    c.removeEventListener(WindowMouseEvent.CLICK, this.onUndelete);
    if (canModerate) {
      c.id = messageData.messageId;
      let childByName = c.getChildByName("icon");
      switch (r) {
        case ForumMessageStateEnum.HIDDEN_BY_ADMIN:
          c.addEventListener(WindowMouseEvent.CLICK, this.onUndelete);
          childByName.assetUri = "forum_forum_unhide";
          break;
        case ForumMessageStateEnum.PERMANENTLY_HIDDEN_BY_MOD:
          if (isStaff) {
            c.addEventListener(WindowMouseEvent.CLICK, this.onUndelete);
            childByName.assetUri = "forum_forum_unhide";
          } else {
            c.visible = false;
          }
          break;
        case ForumMessageStateEnum.DEFAULT_STATE:
        case ForumMessageStateEnum.RESTORED_BY_ADMIN:
        default:
          c.addEventListener(WindowMouseEvent.CLICK, this.onDelete);
          childByName.assetUri = "forum_forum_hide";
          break;
      }
    } else c.visible = false;
    c = e.findChildByName("report_message");
    if (canReport) {
      c.id = messageData.messageId;
      c.removeEventListener(WindowMouseEvent.CLICK, this.onReport);
      c.addEventListener(WindowMouseEvent.CLICK, this.onReport);
    } else {
      c.visible = false;
    }
    c = e.findChildByName("reply_message");
    if (canPostMessage) {
      c.id = messageData.messageId;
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
  getModerationMessage(messageData) {
    switch (messageData.state) {
      case ForumMessageStateEnum.HIDDEN_BY_ADMIN:
        return this._controller.localizationManager.getLocalizationWithParams(
          "groupforum.view.message_hidden_by_admin",
          "",
          "admin_name",
          messageData.adminName,
        );
      case ForumMessageStateEnum.PERMANENTLY_HIDDEN_BY_MOD:
        return this._controller.localizationManager.getLocalizationWithParams(
          "groupforum.view.message_hidden_by_staff",
          "",
          "admin_name",
          messageData.adminName,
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
    let value = this._messagesListData.messagesById.getValue(t);
    if (value != null) {
      this._mainView.openComposeMessageView(this._threadData, value);
    }
  }, "onReply");
  static initMessageText(textWindow, t) {
    let parent = textWindow.parent;
    parent.removeChild(textWindow);
    let a = t.split("\r");
    let stringBuffer = new StringBuffer();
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
        MessageListView.addTextBlock(parent, textWindow, stringBuffer, o);
        o = f;
      } else {
        if (stringBuffer.length > 0) {
          stringBuffer.add("\r");
        }
      }
      MessageListView.parseMessageChunk(stringBuffer, c);
    }
    MessageListView.addTextBlock(parent, textWindow, stringBuffer, o);
  }
  static parseMessageChunk(stringBuffer, t) {
    for (;;) {
      let r = MessageListView.MARKUP_PATTERN.exec(t);
      if (r == null) break;
      if (r.index > 0) {
        stringBuffer.addEscaped(t.substring(0, r.index));
      }
      let length = r[0].length;
      switch (t.charAt(r.index)) {
        case "*":
          stringBuffer.add(" <b>");
          MessageListView.parseMessageChunk(stringBuffer, t.substring(r.index + 1, r.index + length - 1));
          stringBuffer.add("</b> ");
          break;
        case "_":
          stringBuffer.add(" <i>");
          MessageListView.parseMessageChunk(stringBuffer, t.substring(r.index + 1, r.index + length - 1));
          stringBuffer.add("</i> ");
          break;
        case "@":
          if (r.index === 0 || (r.index > 0 && t.substring(r.index - 1, r.index) === " ")) {
            let s = t.substring(r.index + 1, r.index + length);
            stringBuffer.add("<u>").addEscaped(s).add("</u>");
            break;
          } else stringBuffer.add("@");
        default:
          stringBuffer.add(t.charAt(r.index + 1));
          t = t.substring(r.index + 2);
          continue;
      }
      t = t.substring(r.index + length);
    }
    stringBuffer.addEscaped(t);
  }
  static addTextBlock(e, textWindow, stringBuffer, a) {
    let s = stringBuffer.toString();
    let o = textWindow.clone();
    e.addChild(o);
    o.htmlText = s;
    if (a > 0) {
      o.x += a * MessageListView.QUOTE_INDENT;
      o.width -= (a + 1) * MessageListView.QUOTE_INDENT;
      o.color = MessageListView.QUOTE_BG_COLOR;
      o.background = true;
    }
    stringBuffer.reset();
  }
};

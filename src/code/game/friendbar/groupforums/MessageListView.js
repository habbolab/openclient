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
    for (let messageData of this._messagesListData.messages) {
      let isUnread = messageData.messageIndex > threadLastReadMessageIndex;
      this._list.addListItem(this.createListItem(messageData, isUnread));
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
      let listItem = this._list.getListItemAt(i);
      let textsContainer = listItem.findChildByName("texts_container");
      let messageTextContainer = listItem.findChildByName("message_text_container");
      listItem.width = this._list.scrollableWindow.width - 2;
      let nextY = 2;
      for (let j = 0; j < messageTextContainer.numChildren; j++) {
        let child = messageTextContainer.getChildAt(j);
        child.y = nextY;
        nextY = child.bottom | 0;
      }
      messageTextContainer.height = nextY;
      listItem.height = textsContainer.height + messageTextContainer.bottom;
    }
    this._list.autoArrangeItems = true;
  }
  createListItem(messageData, isUnread = false) {
    let listItem = this._listItemTemplate.clone();
    listItem.name = "message_" + messageData.messageId;
    let state = messageData.state;
    let canModerate = this._forumData.canModerate;
    let isStaff = this._forumData.isStaff;
    let textsContainer = listItem.findChildByName("texts_container");
    textsContainer.id = messageData.messageId;
    textsContainer.findChildByName("date").caption = this._mainView.getAsDaysHoursMinutes(
      messageData.creationTimeAsSecondsAgo,
    );
    textsContainer.findChildByName("reply_num").caption = "#" + (messageData.messageIndex + 1);
    let messageText = listItem.findChildByName("message_text");
    if (isUnread) {
      state = MessageListView.UNREAD_MESSAGE_STATUS;
    }
    if (state === ForumMessageStateEnum.PERMANENTLY_HIDDEN_BY_MOD && !isStaff) {
      messageText.text = this.getModerationMessage(messageData) ?? "";
    } else {
      if (state > ForumMessageStateEnum.RESTORED_BY_ADMIN && !canModerate) {
        messageText.text = this.getModerationMessage(messageData) ?? "";
      } else {
        MessageListView.initMessageText(messageText, messageData.messageText);
      }
    }
    let messageContainer = listItem.findChildByName("msg_container");
    let messageColor = MessageListView.getMessageColor(state);
    messageContainer.color = messageColor[0];
    let avatarImage = listItem.findChildByName("avatar_image");
    let avatarColor = MessageListView.getMessageColor(state);
    avatarImage.color = avatarColor[1];
    avatarImage.id = messageData.authorId;
    avatarImage.removeEventListener(WindowMouseEvent.CLICK, this.onSelectAuthor);
    avatarImage.addEventListener(WindowMouseEvent.CLICK, this.onSelectAuthor);
    avatarImage.findChildByName("avatar_widget").widget.figure = messageData.authorFigure;
    avatarImage.findChildByName("author").caption = messageData.authorName;
    avatarImage.findChildByName("author_post_count").caption =
      messageData.authorPostCount +
      " " +
      this._controller.localizationManager.getLocalization("messageboard.messages", "posts");
    this.handleButtonVisibility(listItem, messageData, state);
    return listItem;
  }
  updateElement(messageData) {
    let messageId = messageData.messageId;
    let listItem = this._list.getListItemByName("message_" + messageId);
    if (listItem == null) return;
    let listItemIndex = this._list.getListItemIndex(listItem);
    this._populatingList = true;
    this._list.autoArrangeItems = false;
    this._list.removeListItemAt(listItemIndex);
    this._list.addListItemAt(this.createListItem(messageData), listItemIndex);
    this._populatingList = false;
    this.updateItemSizes();
  }
  handleButtonVisibility(listItem, messageData, state) {
    let canModerate = this._forumData.canModerate;
    let isStaff = this._forumData.isStaff;
    let canReport = this._forumData.canReport;
    let canPostMessage = this._forumData.canPostMessage;
    let button = listItem.findChildByName("delete_message");
    button.removeEventListener(WindowMouseEvent.CLICK, this.onDelete);
    button.removeEventListener(WindowMouseEvent.CLICK, this.onUndelete);
    if (canModerate) {
      button.id = messageData.messageId;
      let icon = button.getChildByName("icon");
      switch (state) {
        case ForumMessageStateEnum.HIDDEN_BY_ADMIN:
          button.addEventListener(WindowMouseEvent.CLICK, this.onUndelete);
          icon.assetUri = "forum_forum_unhide";
          break;
        case ForumMessageStateEnum.PERMANENTLY_HIDDEN_BY_MOD:
          if (isStaff) {
            button.addEventListener(WindowMouseEvent.CLICK, this.onUndelete);
            icon.assetUri = "forum_forum_unhide";
          } else {
            button.visible = false;
          }
          break;
        case ForumMessageStateEnum.DEFAULT_STATE:
        case ForumMessageStateEnum.RESTORED_BY_ADMIN:
        default:
          button.addEventListener(WindowMouseEvent.CLICK, this.onDelete);
          icon.assetUri = "forum_forum_hide";
          break;
      }
    } else button.visible = false;
    button = listItem.findChildByName("report_message");
    if (canReport) {
      button.id = messageData.messageId;
      button.removeEventListener(WindowMouseEvent.CLICK, this.onReport);
      button.addEventListener(WindowMouseEvent.CLICK, this.onReport);
    } else {
      button.visible = false;
    }
    button = listItem.findChildByName("reply_message");
    if (canPostMessage) {
      button.id = messageData.messageId;
      button.removeEventListener(WindowMouseEvent.CLICK, this.onReply);
      button.addEventListener(WindowMouseEvent.CLICK, this.onReply);
    } else {
      button.visible = false;
    }
  }
  static getMessageColor(state) {
    switch (state) {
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
  scrollToSpecificElement(messageIdOrIndex, byIndex = false) {
    let listItem;
    if (byIndex) {
      listItem = this._list.getListItemAt(messageIdOrIndex - 1);
    } else {
      listItem = this._list.getListItemByName("message_" + messageIdOrIndex);
    }
    if (listItem != null) {
      this._list.scrollV = listItem.bottom / this._list.maxScrollV;
    }
  }
  onReport = __name((event) => {
    this._controller.reportMessage(this._forumData, this._threadData.threadId, event.target.id | 0);
  }, "onReport");
  onUndelete = __name((event) => {
    this._controller.unDeleteMessage(this._forumData, this._threadData.threadId, event.target.id | 0);
  }, "onUndelete");
  onDelete = __name((event) => {
    this._controller.deleteMessage(this._forumData, this._threadData.threadId, event.target.id | 0);
  }, "onDelete");
  onSelectAuthor = __name((event) => {
    this._controller.getUserInfo(event.target.id | 0);
  }, "onSelectAuthor");
  onReply = __name((event) => {
    let messageId = event.target.id | 0;
    let value = this._messagesListData.messagesById.getValue(messageId);
    if (value != null) {
      this._mainView.openComposeMessageView(this._threadData, value);
    }
  }, "onReply");
  static initMessageText(textWindow, messageText) {
    let parent = textWindow.parent;
    parent.removeChild(textWindow);
    let lines = messageText.split("\r");
    let stringBuffer = new StringBuffer();
    let quoteLevel = 0;
    for (let line of lines) {
      let text = line;
      let level = 0;
      let quoteMatch = MessageListView.QUOTE_PATTERN.exec(text);
      if (quoteMatch != null) {
        level = 1;
        text = text.substring(quoteMatch[0].length);
      }
      if (level !== quoteLevel) {
        MessageListView.addTextBlock(parent, textWindow, stringBuffer, quoteLevel);
        quoteLevel = level;
      } else {
        if (stringBuffer.length > 0) {
          stringBuffer.add("\r");
        }
      }
      MessageListView.parseMessageChunk(stringBuffer, text);
    }
    MessageListView.addTextBlock(parent, textWindow, stringBuffer, quoteLevel);
  }
  static parseMessageChunk(stringBuffer, text) {
    for (;;) {
      let match = MessageListView.MARKUP_PATTERN.exec(text);
      if (match == null) break;
      if (match.index > 0) {
        stringBuffer.addEscaped(text.substring(0, match.index));
      }
      let length = match[0].length;
      switch (text.charAt(match.index)) {
        case "*":
          stringBuffer.add(" <b>");
          MessageListView.parseMessageChunk(stringBuffer, text.substring(match.index + 1, match.index + length - 1));
          stringBuffer.add("</b> ");
          break;
        case "_":
          stringBuffer.add(" <i>");
          MessageListView.parseMessageChunk(stringBuffer, text.substring(match.index + 1, match.index + length - 1));
          stringBuffer.add("</i> ");
          break;
        case "@":
          if (match.index === 0 || (match.index > 0 && text.substring(match.index - 1, match.index) === " ")) {
            let mention = text.substring(match.index + 1, match.index + length);
            stringBuffer.add("<u>").addEscaped(mention).add("</u>");
            break;
          } else stringBuffer.add("@");
        default:
          stringBuffer.add(text.charAt(match.index + 1));
          text = text.substring(match.index + 2);
          continue;
      }
      text = text.substring(match.index + length);
    }
    stringBuffer.addEscaped(text);
  }
  static addTextBlock(parent, textWindow, stringBuffer, quoteLevel) {
    let htmlText = stringBuffer.toString();
    let textBlock = textWindow.clone();
    parent.addChild(textBlock);
    textBlock.htmlText = htmlText;
    if (quoteLevel > 0) {
      textBlock.x += quoteLevel * MessageListView.QUOTE_INDENT;
      textBlock.width -= (quoteLevel + 1) * MessageListView.QUOTE_INDENT;
      textBlock.color = MessageListView.QUOTE_BG_COLOR;
      textBlock.background = true;
    }
    stringBuffer.reset();
  }
};

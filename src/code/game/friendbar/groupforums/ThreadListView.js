var ThreadListView = class ThreadListView {
  static {
    __name(this, "ThreadListView");
  }
  _controller;
  _mainView;
  _list;
  _listItemTemplate;
  _forumData;
  _threadsListData;
  constructor(mainView, list, forumData, threadsListData) {
    this._mainView = mainView;
    this._controller = this._mainView.controller;
    this._list = list;
    this._listItemTemplate = this._controller.windowManager.buildFromXML(
      this._controller.assets.getAssetByName("groupforum_thread_list_item_xml")?.content,
    );
    this._forumData = forumData;
    this._threadsListData = threadsListData;
  }
  update() {
    this._list.invalidate();
    for (let i = 0; i < this._threadsListData.size; i++) {
      let threadData = this._threadsListData.threads[i];
      let listItem = this._listItemTemplate.clone();
      listItem.name = "thread_" + threadData.threadId;
      this.updateListItem(listItem, threadData, i);
      this._list.addListItem(listItem);
    }
    this.updateItemWidths();
  }
  updateListItem(itemWindow, threadData, index) {
    let listItem = itemWindow;
    let state = threadData.state;
    let canModerate = this._forumData.canModerate;
    let isStaff = this._forumData.isStaff;
    let isSticky = threadData.isSticky;
    let isLocked = threadData.isLocked;
    let unreadCount = threadData.nMessages - this._controller.getThreadLastReadMessageIndex(threadData.threadId) - 1;
    let childWindow = listItem.findChildByName("texts_container");
    if (childWindow != null) {
      childWindow.id = threadData.threadId;
      childWindow.color = ThreadListView.getThreadColor(state, index);
    }
    let textWindow = listItem.findChildByName("header");
    if (textWindow != null) {
      textWindow.bold = unreadCount > 0;
      let headerText = threadData.header;
      if (threadData.header === "") {
        headerText = "(No Subject)";
      }
      if (state > ForumMessageStateEnum.RESTORED_BY_ADMIN && !canModerate && !isStaff) {
        headerText = this.getModerationMessage(threadData) ?? "";
      }
      textWindow.text = headerText;
    }
    childWindow = listItem.findChildByName("header_region");
    if (childWindow != null) {
      childWindow.id = threadData.threadId;
      childWindow.removeEventListener(WindowMouseEvent.CLICK, this.onGoToFirstUnread);
      childWindow.addEventListener(WindowMouseEvent.CLICK, this.onGoToFirstUnread);
    }
    childWindow = listItem.findChildByName("details");
    if (childWindow != null) {
      childWindow.caption = this._controller.localizationManager.getLocalizationWithParams(
        "groupforum.view.thread_details",
        "",
        "thread_author_id",
        String(threadData.threadAuthorId),
        "thread_author_name",
        threadData.threadAuthorName,
        "last_author_id",
        String(threadData.lastMessageAuthorId),
        "last_author_name",
        threadData.lastMessageAuthorName,
        "creation_time",
        this._mainView.getAsDaysHoursMinutes(threadData.creationTimeAsSecondsAgo),
        "update_time",
        this._mainView.getAsDaysHoursMinutes(threadData.lastMessageTimeAsSecondsAgo),
      );
    }
    childWindow = listItem.findChildByName("unread_texts_container");
    if (childWindow != null) {
      childWindow.id = threadData.threadId;
      childWindow.color = ThreadListView.getThreadColor(state, index);
    }
    childWindow = listItem.findChildByName("unread_region");
    if (childWindow != null) {
      childWindow.id = threadData.threadId;
      childWindow.removeEventListener(WindowMouseEvent.CLICK, this.onGoToFirstUnread);
      childWindow.addEventListener(WindowMouseEvent.CLICK, this.onGoToFirstUnread);
    }
    textWindow = listItem.findChildByName("messages1");
    if (textWindow != null) {
      textWindow.bold = unreadCount > 0;
      textWindow.text = this._controller.localizationManager.getLocalizationWithParams(
        "groupforum.view.thread_details1",
        "",
        "total_messages",
        String(threadData.nMessages),
        "new_messages",
        String(unreadCount),
      );
    }
    textWindow = listItem.findChildByName("messages2");
    if (textWindow != null) {
      textWindow.bold = unreadCount > 0;
      textWindow.text = this._controller.localizationManager.getLocalizationWithParams(
        "groupforum.view.thread_details2",
        "",
        "total_messages",
        String(threadData.nMessages),
        "new_messages",
        String(unreadCount),
      );
    }
    childWindow = listItem.findChildByName("button_container");
    if (childWindow != null) {
      childWindow.id = threadData.threadId;
      childWindow.color = ThreadListView.getThreadColor(state, index);
      this.handleButtonVisibility(childWindow, threadData, state);
      childWindow.color = ThreadListView.getThreadColor(state, index);
    }
    childWindow = listItem.findChildByName("left_button_container");
    if (childWindow != null) {
      childWindow.id = threadData.threadId;
      childWindow.color = ThreadListView.getThreadColor(state, index);
      this.handleLeftButtonsVisibility(childWindow, threadData, isLocked, isSticky);
      childWindow.color = ThreadListView.getThreadColor(state, index);
    }
  }
  updateItemWidths() {
    for (let i = 0; i < this._list.numListItems; i++)
      this._list.getListItemAt(i).width = this._list.scrollableWindow.width - 2;
  }
  handleButtonVisibility(container, threadData, state) {
    let canModerate = this._forumData.canModerate;
    let isStaff = this._forumData.isStaff;
    let canReport = this._forumData.canReport;
    let childByName = container.findChildByName("mod_buttons");
    let button = childByName.getListItemAt(0);
    if (button != null)
      if (
        (button.removeEventListener(WindowMouseEvent.CLICK, this.onDelete),
        button.removeEventListener(WindowMouseEvent.CLICK, this.onUndelete),
        canModerate || isStaff)
      ) {
        button.id = threadData.threadId;
        let childByName = button.getChildByName("icon");
        switch (state) {
          case ForumMessageStateEnum.DEFAULT_STATE:
          case ForumMessageStateEnum.RESTORED_BY_ADMIN:
            button.addEventListener(WindowMouseEvent.CLICK, this.onDelete);
            childByName.assetUri = "forum_forum_hide";
            break;
          case ForumMessageStateEnum.HIDDEN_BY_ADMIN:
            button.addEventListener(WindowMouseEvent.CLICK, this.onUndelete);
            childByName.assetUri = "forum_forum_unhide";
            break;
          case ForumMessageStateEnum.PERMANENTLY_HIDDEN_BY_MOD:
            if (isStaff) {
              button.addEventListener(WindowMouseEvent.CLICK, this.onUndelete);
              childByName.assetUri = "forum_forum_unhide";
            } else {
              button.visible = false;
            }
            break;
        }
      } else button.visible = false;
    button = childByName.getListItemAt(1);
    if (button != null) {
      button.removeEventListener(WindowMouseEvent.CLICK, this.onReport);
      if (canModerate || isStaff || canReport) {
        button.id = threadData.threadId;
        button.addEventListener(WindowMouseEvent.CLICK, this.onReport);
      } else {
        button.visible = false;
      }
    }
  }
  handleLeftButtonsVisibility(container, threadData, isLocked, isSticky) {
    let canModerate = this._forumData.canModerate;
    let isStaff = this._forumData.isStaff;
    let childByName = container.findChildByName("info_buttons");
    let listItemByName = childByName.getListItemByName("thread_lock");
    if (listItemByName != null) {
      listItemByName.removeEventListener(WindowMouseEvent.CLICK, this.onToggleLock);
      let childByName = listItemByName.getChildByName("icon");
      if (canModerate || isStaff) {
        listItemByName.id = threadData.threadId;
        listItemByName.addEventListener(WindowMouseEvent.CLICK, this.onToggleLock);
        childByName.assetUri = isLocked ? "forum_forum_locked" : "forum_forum_unlocked";
        listItemByName.visible = true;
      } else {
        if (isLocked) {
          childByName.assetUri = "forum_forum_locked";
        }
        listItemByName.visible = isLocked;
        listItemByName.disable();
      }
    }
    let listItemByName2 = childByName.getListItemByName("thread_pin");
    if (listItemByName2 != null) {
      listItemByName2.removeEventListener(WindowMouseEvent.CLICK, this.onToggleSticky);
      let childByName = listItemByName2.getChildByName("icon");
      if (canModerate || isStaff) {
        listItemByName2.id = threadData.threadId;
        listItemByName2.addEventListener(WindowMouseEvent.CLICK, this.onToggleSticky);
        childByName.assetUri = isSticky ? "forum_forum_pinned" : "forum_forum_unpinned";
        listItemByName2.visible = true;
      } else {
        if (isSticky) {
          childByName.assetUri = "forum_forum_pinned";
        }
        listItemByName2.visible = isSticky;
        listItemByName2.disable();
      }
    }
  }
  static getThreadColor(state, index) {
    switch (state) {
      case ForumMessageStateEnum.HIDDEN_BY_ADMIN:
        return 4289374890;
      case ForumMessageStateEnum.PERMANENTLY_HIDDEN_BY_MOD:
        return 4294946981;
      case ForumMessageStateEnum.DEFAULT_STATE:
      case ForumMessageStateEnum.RESTORED_BY_ADMIN:
      default:
        return (index + 1) % 2 ? 4293852927 : 4289914618;
    }
  }
  getModerationMessage(threadData) {
    let message = null;
    switch (threadData.state) {
      case ForumMessageStateEnum.DEFAULT_STATE:
        break;
      case ForumMessageStateEnum.RESTORED_BY_ADMIN:
        break;
      case ForumMessageStateEnum.HIDDEN_BY_ADMIN:
        message = this._controller.localizationManager.getLocalizationWithParams(
          "groupforum.view.thread_hidden_by_admin",
          "",
          "admin_name",
          threadData.adminName,
        );
        break;
      case ForumMessageStateEnum.PERMANENTLY_HIDDEN_BY_MOD:
        message = this._controller.localizationManager.getLocalizationWithParams(
          "groupforum.view.thread_hidden_by_staff",
          "",
          "admin_name",
          threadData.adminName,
        );
        break;
    }
    return message;
  }
  updateElement(threadData) {
    let threadId = threadData.threadId;
    let listItemByName = this._list.getListItemByName("thread_" + threadId);
    let listItemIndex = this._list.getListItemIndex(listItemByName);
    if (listItemByName != null) {
      this.updateListItem(listItemByName, threadData, listItemIndex);
    }
  }
  onToggleLock = __name((event) => {
    let threadId = event.target.id | 0;
    let value = this._threadsListData.threadsById.getValue(threadId);
    if (value != null) {
      this._controller.stickThread(this._forumData, threadId, !value.isLocked, value.isSticky);
    }
  }, "onToggleLock");
  onToggleSticky = __name((event) => {
    let threadId = event.target.id | 0;
    let value = this._threadsListData.threadsById.getValue(threadId);
    if (value != null) {
      this._controller.lockThread(this._forumData, threadId, value.isLocked, !value.isSticky);
    }
  }, "onToggleSticky");
  onReport = __name((event) => {
    this._controller.reportThread(this._forumData, event.target.id | 0);
  }, "onReport");
  onDelete = __name((event) => {
    this._controller.deleteThread(this._forumData, event.target.id | 0);
  }, "onDelete");
  onUndelete = __name((event) => {
    this._controller.unDeleteThread(this._forumData, event.target.id | 0);
  }, "onUndelete");
  onGoToFirstUnread = __name((event) => {
    let threadId = event.target.id | 0;
    let value = this._threadsListData.threadsById.getValue(threadId);
    if (value) {
      let messageIndex = Math.min(this._controller.getThreadLastReadMessageIndex(threadId) + 1, value.nMessages - 1);
      this._controller.goToMessageIndex(this._forumData.groupId, threadId, messageIndex);
    }
  }, "onGoToFirstUnread");
};

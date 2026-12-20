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
      let t = this._threadsListData.threads[i];
      let r = this._listItemTemplate.clone();
      r.name = "thread_" + t.threadId;
      this.updateListItem(r, t, i);
      this._list.addListItem(r);
    }
    this.updateItemWidths();
  }
  updateListItem(e, threadData, r) {
    let a = e;
    let state = threadData.state;
    let canModerate = this._forumData.canModerate;
    let isStaff = this._forumData.isStaff;
    let isSticky = threadData.isSticky;
    let isLocked = threadData.isLocked;
    let l = threadData.nMessages - this._controller.getThreadLastReadMessageIndex(threadData.threadId) - 1;
    let b = a.findChildByName("texts_container");
    if (b != null) {
      b.id = threadData.threadId;
      b.color = ThreadListView.getThreadColor(state, r);
    }
    let _ = a.findChildByName("header");
    if (_ != null) {
      _.bold = l > 0;
      let u = threadData.header;
      if (threadData.header === "") {
        u = "(No Subject)";
      }
      if (state > ForumMessageStateEnum.RESTORED_BY_ADMIN && !canModerate && !isStaff) {
        u = this.getModerationMessage(threadData) ?? "";
      }
      _.text = u;
    }
    b = a.findChildByName("header_region");
    if (b != null) {
      b.id = threadData.threadId;
      b.removeEventListener(WindowMouseEvent.CLICK, this.onGoToFirstUnread);
      b.addEventListener(WindowMouseEvent.CLICK, this.onGoToFirstUnread);
    }
    b = a.findChildByName("details");
    if (b != null) {
      b.caption = this._controller.localizationManager.getLocalizationWithParams(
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
    b = a.findChildByName("unread_texts_container");
    if (b != null) {
      b.id = threadData.threadId;
      b.color = ThreadListView.getThreadColor(state, r);
    }
    b = a.findChildByName("unread_region");
    if (b != null) {
      b.id = threadData.threadId;
      b.removeEventListener(WindowMouseEvent.CLICK, this.onGoToFirstUnread);
      b.addEventListener(WindowMouseEvent.CLICK, this.onGoToFirstUnread);
    }
    _ = a.findChildByName("messages1");
    if (_ != null) {
      _.bold = l > 0;
      _.text = this._controller.localizationManager.getLocalizationWithParams(
        "groupforum.view.thread_details1",
        "",
        "total_messages",
        String(threadData.nMessages),
        "new_messages",
        String(l),
      );
    }
    _ = a.findChildByName("messages2");
    if (_ != null) {
      _.bold = l > 0;
      _.text = this._controller.localizationManager.getLocalizationWithParams(
        "groupforum.view.thread_details2",
        "",
        "total_messages",
        String(threadData.nMessages),
        "new_messages",
        String(l),
      );
    }
    b = a.findChildByName("button_container");
    if (b != null) {
      b.id = threadData.threadId;
      b.color = ThreadListView.getThreadColor(state, r);
      this.handleButtonVisibility(b, threadData, state);
      b.color = ThreadListView.getThreadColor(state, r);
    }
    b = a.findChildByName("left_button_container");
    if (b != null) {
      b.id = threadData.threadId;
      b.color = ThreadListView.getThreadColor(state, r);
      this.handleLeftButtonsVisibility(b, threadData, isLocked, isSticky);
      b.color = ThreadListView.getThreadColor(state, r);
    }
  }
  updateItemWidths() {
    for (let i = 0; i < this._list.numListItems; i++)
      this._list.getListItemAt(i).width = this._list.scrollableWindow.width - 2;
  }
  handleButtonVisibility(e, threadData, r) {
    let canModerate = this._forumData.canModerate;
    let isStaff = this._forumData.isStaff;
    let canReport = this._forumData.canReport;
    let childByName = e.findChildByName("mod_buttons");
    let c = childByName.getListItemAt(0);
    if (c != null)
      if (
        (c.removeEventListener(WindowMouseEvent.CLICK, this.onDelete),
        c.removeEventListener(WindowMouseEvent.CLICK, this.onUndelete),
        canModerate || isStaff)
      ) {
        c.id = threadData.threadId;
        let childByName = c.getChildByName("icon");
        switch (r) {
          case ForumMessageStateEnum.DEFAULT_STATE:
          case ForumMessageStateEnum.RESTORED_BY_ADMIN:
            c.addEventListener(WindowMouseEvent.CLICK, this.onDelete);
            childByName.assetUri = "forum_forum_hide";
            break;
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
        }
      } else c.visible = false;
    c = childByName.getListItemAt(1);
    if (c != null) {
      c.removeEventListener(WindowMouseEvent.CLICK, this.onReport);
      if (canModerate || isStaff || canReport) {
        c.id = threadData.threadId;
        c.addEventListener(WindowMouseEvent.CLICK, this.onReport);
      } else {
        c.visible = false;
      }
    }
  }
  handleLeftButtonsVisibility(e, threadData, r, a) {
    let canModerate = this._forumData.canModerate;
    let isStaff = this._forumData.isStaff;
    let childByName = e.findChildByName("info_buttons");
    let listItemByName = childByName.getListItemByName("thread_lock");
    if (listItemByName != null) {
      listItemByName.removeEventListener(WindowMouseEvent.CLICK, this.onToggleLock);
      let childByName = listItemByName.getChildByName("icon");
      if (canModerate || isStaff) {
        listItemByName.id = threadData.threadId;
        listItemByName.addEventListener(WindowMouseEvent.CLICK, this.onToggleLock);
        childByName.assetUri = r ? "forum_forum_locked" : "forum_forum_unlocked";
        listItemByName.visible = true;
      } else {
        if (r) {
          childByName.assetUri = "forum_forum_locked";
        }
        listItemByName.visible = r;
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
        childByName.assetUri = a ? "forum_forum_pinned" : "forum_forum_unpinned";
        listItemByName2.visible = true;
      } else {
        if (a) {
          childByName.assetUri = "forum_forum_pinned";
        }
        listItemByName2.visible = a;
        listItemByName2.disable();
      }
    }
  }
  static getThreadColor(e, t) {
    switch (e) {
      case ForumMessageStateEnum.HIDDEN_BY_ADMIN:
        return 4289374890;
      case ForumMessageStateEnum.PERMANENTLY_HIDDEN_BY_MOD:
        return 4294946981;
      case ForumMessageStateEnum.DEFAULT_STATE:
      case ForumMessageStateEnum.RESTORED_BY_ADMIN:
      default:
        return (t + 1) % 2 ? 4293852927 : 4289914618;
    }
  }
  getModerationMessage(threadData) {
    let t = null;
    switch (threadData.state) {
      case ForumMessageStateEnum.DEFAULT_STATE:
        break;
      case ForumMessageStateEnum.RESTORED_BY_ADMIN:
        break;
      case ForumMessageStateEnum.HIDDEN_BY_ADMIN:
        t = this._controller.localizationManager.getLocalizationWithParams(
          "groupforum.view.thread_hidden_by_admin",
          "",
          "admin_name",
          threadData.adminName,
        );
        break;
      case ForumMessageStateEnum.PERMANENTLY_HIDDEN_BY_MOD:
        t = this._controller.localizationManager.getLocalizationWithParams(
          "groupforum.view.thread_hidden_by_staff",
          "",
          "admin_name",
          threadData.adminName,
        );
        break;
    }
    return t;
  }
  updateElement(threadData) {
    let threadId = threadData.threadId;
    let listItemByName = this._list.getListItemByName("thread_" + threadId);
    let listItemIndex = this._list.getListItemIndex(listItemByName);
    if (listItemByName != null) {
      this.updateListItem(listItemByName, threadData, listItemIndex);
    }
  }
  onToggleLock = __name((e) => {
    let t = e.target.id | 0;
    let value = this._threadsListData.threadsById.getValue(t);
    if (value != null) {
      this._controller.stickThread(this._forumData, t, !value.isLocked, value.isSticky);
    }
  }, "onToggleLock");
  onToggleSticky = __name((e) => {
    let t = e.target.id | 0;
    let value = this._threadsListData.threadsById.getValue(t);
    if (value != null) {
      this._controller.lockThread(this._forumData, t, value.isLocked, !value.isSticky);
    }
  }, "onToggleSticky");
  onReport = __name((e) => {
    this._controller.reportThread(this._forumData, e.target.id | 0);
  }, "onReport");
  onDelete = __name((e) => {
    this._controller.deleteThread(this._forumData, e.target.id | 0);
  }, "onDelete");
  onUndelete = __name((e) => {
    this._controller.unDeleteThread(this._forumData, e.target.id | 0);
  }, "onUndelete");
  onGoToFirstUnread = __name((e) => {
    let t = e.target.id | 0;
    let value = this._threadsListData.threadsById.getValue(t);
    if (value) {
      let a = Math.min(this._controller.getThreadLastReadMessageIndex(t) + 1, value.nMessages - 1);
      this._controller.goToMessageIndex(this._forumData.groupId, t, a);
    }
  }, "onGoToFirstUnread");
};

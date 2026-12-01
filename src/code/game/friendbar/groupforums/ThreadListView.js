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
  constructor(e, t, r, a) {
    this._mainView = e;
    this._controller = this._mainView.controller;
    this._list = t;
    this._listItemTemplate = this._controller.windowManager.buildFromXML(
      this._controller.assets.getAssetByName("groupforum_thread_list_item_xml")?.content,
    );
    this._forumData = r;
    this._threadsListData = a;
  }
  update() {
    this._list.invalidate();
    for (let e = 0; e < this._threadsListData.size; e++) {
      let t = this._threadsListData.threads[e];
      let r = this._listItemTemplate.clone();
      r.name = "thread_" + t.threadId;
      this.updateListItem(r, t, e);
      this._list.addListItem(r);
    }
    this.updateItemWidths();
  }
  updateListItem(e, t, r) {
    let a = e;
    let s = t.state;
    let o = this._forumData.canModerate;
    let d = this._forumData.isStaff;
    let c = t.isSticky;
    let f = t.isLocked;
    let l = t.nMessages - this._controller.getThreadLastReadMessageIndex(t.threadId) - 1;
    let b = a.findChildByName("texts_container");
    if (b != null) {
      b.id = t.threadId;
      b.color = ThreadListView.getThreadColor(s, r);
    }
    let _ = a.findChildByName("header");
    if (_ != null) {
      _.bold = l > 0;
      let u = t.header;
      if (t.header === "") {
        u = "(No Subject)";
      }
      if (s > ForumMessageStateEnum.RESTORED_BY_ADMIN && !o && !d) {
        u = this.getModerationMessage(t) ?? "";
      }
      _.text = u;
    }
    b = a.findChildByName("header_region");
    if (b != null) {
      b.id = t.threadId;
      b.removeEventListener(WindowMouseEvent.CLICK, this.onGoToFirstUnread);
      b.addEventListener(WindowMouseEvent.CLICK, this.onGoToFirstUnread);
    }
    b = a.findChildByName("details");
    if (b != null) {
      b.caption = this._controller.localizationManager.getLocalizationWithParams(
        "groupforum.view.thread_details",
        "",
        "thread_author_id",
        String(t.threadAuthorId),
        "thread_author_name",
        t.threadAuthorName,
        "last_author_id",
        String(t.lastMessageAuthorId),
        "last_author_name",
        t.lastMessageAuthorName,
        "creation_time",
        this._mainView.getAsDaysHoursMinutes(t.creationTimeAsSecondsAgo),
        "update_time",
        this._mainView.getAsDaysHoursMinutes(t.lastMessageTimeAsSecondsAgo),
      );
    }
    b = a.findChildByName("unread_texts_container");
    if (b != null) {
      b.id = t.threadId;
      b.color = ThreadListView.getThreadColor(s, r);
    }
    b = a.findChildByName("unread_region");
    if (b != null) {
      b.id = t.threadId;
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
        String(t.nMessages),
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
        String(t.nMessages),
        "new_messages",
        String(l),
      );
    }
    b = a.findChildByName("button_container");
    if (b != null) {
      b.id = t.threadId;
      b.color = ThreadListView.getThreadColor(s, r);
      this.handleButtonVisibility(b, t, s);
      b.color = ThreadListView.getThreadColor(s, r);
    }
    b = a.findChildByName("left_button_container");
    if (b != null) {
      b.id = t.threadId;
      b.color = ThreadListView.getThreadColor(s, r);
      this.handleLeftButtonsVisibility(b, t, f, c);
      b.color = ThreadListView.getThreadColor(s, r);
    }
  }
  updateItemWidths() {
    for (let e = 0; e < this._list.numListItems; e++)
      this._list.getListItemAt(e).width = this._list.scrollableWindow.width - 2;
  }
  handleButtonVisibility(e, t, r) {
    let a = this._forumData.canModerate;
    let s = this._forumData.isStaff;
    let o = this._forumData.canReport;
    let d = e.findChildByName("mod_buttons");
    let c = d.getListItemAt(0);
    if (c != null)
      if (
        (c.removeEventListener(WindowMouseEvent.CLICK, this.onDelete),
        c.removeEventListener(WindowMouseEvent.CLICK, this.onUndelete),
        a || s)
      ) {
        c.id = t.threadId;
        let f = c.getChildByName("icon");
        switch (r) {
          case ForumMessageStateEnum.DEFAULT_STATE:
          case ForumMessageStateEnum.RESTORED_BY_ADMIN:
            c.addEventListener(WindowMouseEvent.CLICK, this.onDelete);
            f.assetUri = "forum_forum_hide";
            break;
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
        }
      } else c.visible = false;
    c = d.getListItemAt(1);
    if (c != null) {
      c.removeEventListener(WindowMouseEvent.CLICK, this.onReport);
      if (a || s || o) {
        c.id = t.threadId;
        c.addEventListener(WindowMouseEvent.CLICK, this.onReport);
      } else {
        c.visible = false;
      }
    }
  }
  handleLeftButtonsVisibility(e, t, r, a) {
    let s = this._forumData.canModerate;
    let o = this._forumData.isStaff;
    let d = e.findChildByName("info_buttons");
    let c = d.getListItemByName("thread_lock");
    if (c != null) {
      c.removeEventListener(WindowMouseEvent.CLICK, this.onToggleLock);
      let l = c.getChildByName("icon");
      if (s || o) {
        c.id = t.threadId;
        c.addEventListener(WindowMouseEvent.CLICK, this.onToggleLock);
        l.assetUri = r ? "forum_forum_locked" : "forum_forum_unlocked";
        c.visible = true;
      } else {
        if (r) {
          l.assetUri = "forum_forum_locked";
        }
        c.visible = r;
        c.disable();
      }
    }
    let f = d.getListItemByName("thread_pin");
    if (f != null) {
      f.removeEventListener(WindowMouseEvent.CLICK, this.onToggleSticky);
      let l = f.getChildByName("icon");
      if (s || o) {
        f.id = t.threadId;
        f.addEventListener(WindowMouseEvent.CLICK, this.onToggleSticky);
        l.assetUri = a ? "forum_forum_pinned" : "forum_forum_unpinned";
        f.visible = true;
      } else {
        if (a) {
          l.assetUri = "forum_forum_pinned";
        }
        f.visible = a;
        f.disable();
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
  getModerationMessage(e) {
    let t = null;
    switch (e.state) {
      case ForumMessageStateEnum.DEFAULT_STATE:
        break;
      case ForumMessageStateEnum.RESTORED_BY_ADMIN:
        break;
      case ForumMessageStateEnum.HIDDEN_BY_ADMIN:
        t = this._controller.localizationManager.getLocalizationWithParams(
          "groupforum.view.thread_hidden_by_admin",
          "",
          "admin_name",
          e.adminName,
        );
        break;
      case ForumMessageStateEnum.PERMANENTLY_HIDDEN_BY_MOD:
        t = this._controller.localizationManager.getLocalizationWithParams(
          "groupforum.view.thread_hidden_by_staff",
          "",
          "admin_name",
          e.adminName,
        );
        break;
    }
    return t;
  }
  updateElement(e) {
    let t = e.threadId;
    let r = this._list.getListItemByName("thread_" + t);
    let a = this._list.getListItemIndex(r);
    if (r != null) {
      this.updateListItem(r, e, a);
    }
  }
  onToggleLock = __name((e) => {
    let t = e.target.id | 0;
    let r = this._threadsListData.threadsById.getValue(t);
    if (r != null) {
      this._controller.stickThread(this._forumData, t, !r.isLocked, r.isSticky);
    }
  }, "onToggleLock");
  onToggleSticky = __name((e) => {
    let t = e.target.id | 0;
    let r = this._threadsListData.threadsById.getValue(t);
    if (r != null) {
      this._controller.lockThread(this._forumData, t, r.isLocked, !r.isSticky);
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
    let r = this._threadsListData.threadsById.getValue(t);
    if (r) {
      let a = Math.min(this._controller.getThreadLastReadMessageIndex(t) + 1, r.nMessages - 1);
      this._controller.goToMessageIndex(this._forumData.groupId, t, a);
    }
  }, "onGoToFirstUnread");
};

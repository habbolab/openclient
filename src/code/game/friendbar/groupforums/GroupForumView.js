var GroupForumView = class GroupForumView {
  static {
    __name(this, "GroupForumView");
  }
  static DEFAULT_WINDOW_Y = 100;
  _controller;
  _forumsListView = null;
  _threadListView = null;
  _messageListView = null;
  _window = null;
  _scrollableMessageList = null;
  _showPrevious = null;
  _showNext = null;
  _showFirst = null;
  _showLast = null;
  _txtElement = null;
  _backButton = null;
  _postButton = null;
  _close = null;
  _listHeader = null;
  _myForumsShortcut = null;
  _forumsListData = null;
  _forumData = null;
  _threadsListData = null;
  _messagesListData = null;
  _currentPage = 1;
  _numOfPages = 1;
  _pageSize;
  constructor(e) {
    this._controller = e;
    this._pageSize = ThreadsListData.PAGE_SIZE;
  }
  get controller() {
    return this._controller;
  }
  dispose() {
    if (this._controller != null) {
      this._controller.closeMainView();
    }
    if (this._window != null) {
      this._window.removeEventListener(WindowMouseEvent.CLICK, this.onClickButton);
      this._window.dispose();
      this._window = null;
      this._controller = null;
    }
  }
  openForumsList(e) {
    this.resetWindow();
    this._forumsListData = e;
    this._forumData = null;
    this._threadsListData = null;
    this._messagesListData = null;
    this._numOfPages = this.calculateNumOfPagesAvailable(this._forumsListData.totalAmount);
    this._currentPage = Math.ceil(this._forumsListData.startIndex / ThreadsListData.PAGE_SIZE);
    this._forumsListView = new ForumsListView(this, this._scrollableMessageList, this._forumsListData.forums);
    this._forumsListView.update();
    this._listHeader.caption = this._controller.localizationManager.getLocalization(
      `groupforum.view.forums_list.${this._forumsListData.listCode}`,
    );
    let t = this._window.findChildByName("top_part");
    let r = t.findChildByName("group_icon");
    if (r != null) {
      r.visible = false;
    }
    let a = t.findChildByName("header_icon");
    if (a != null) {
      a.visible = true;
      a.assetUri = `forum_forum_list${this._forumsListData.listCode}`;
    }
    let s = t.findChildByName("top_header_text");
    if (s != null) {
      s.text = this._controller.localizationManager.getLocalization(
        `groupforum.view.forums_header.${this._forumsListData.listCode}`,
      );
    }
    let o = t.findChildByName("top_text");
    if (o != null) {
      o.text = this._controller.localizationManager.getLocalization(
        `groupforum.view.forums_description.${this._forumsListData.listCode}`,
      );
    }
    let d = t.findChildByName("top_click_area");
    d?.removeEventListener(WindowMouseEvent.CLICK, this.onTopAreaClick);
    d?.disable();
    this.initCommonControls();
    let c = this._window.findChildByName("status");
    if (c != null) {
      c.text = this._controller.localizationManager.getLocalization("groupforum.view.forums_list.status");
    }
  }
  get isForumsListOpened() {
    return this._forumsListView != null;
  }
  openThreadList(e, t, r) {
    this.resetWindow();
    this._forumsListData = e;
    this._forumData = t;
    this._threadsListData = r;
    this._messagesListData = null;
    this._numOfPages = this.calculateNumOfPagesAvailable(this._threadsListData.totalThreads);
    this._currentPage = Math.ceil(this._threadsListData.startIndex / ThreadsListData.PAGE_SIZE);
    this._threadListView = new ThreadListView(
      this,
      this._scrollableMessageList,
      this._forumData,
      this._threadsListData,
    );
    this._threadListView.update();
    this._listHeader.caption = this._controller.localizationManager.getLocalization("groupforum.view.all_threads");
    if (this._forumData.canPostThread) {
      this._postButton?.enable();
      this.setStatusTextError("post_thread", null);
    } else {
      this._postButton?.disable();
      this.setStatusTextError("post_thread", this._forumData.postThreadPermissionError);
    }
    let a = GroupForumView.initTopAreaForForum(this._window, this._forumData);
    a.removeEventListener(WindowMouseEvent.CLICK, this.onTopAreaClick);
    a.addEventListener(WindowMouseEvent.CLICK, this.onTopAreaClick);
    a.enable();
    this.initCommonControls();
  }
  updateThread(e) {
    this._threadListView?.updateElement(e);
  }
  updateMessage(e) {
    this._messageListView?.updateElement(e);
  }
  openMessagesList(e, t, r, a) {
    this.resetWindow();
    this._forumsListData = e;
    this._forumData = t;
    this._threadsListData = r;
    this._messagesListData = a;
    let s = a.threadId;
    let o = this._threadsListData.threadsById.getValue(s) ?? null;
    if (o == null) return;
    this._numOfPages = this.calculateNumOfPagesAvailable(a.totalMessages);
    this._currentPage = Math.ceil(a.startIndex / ThreadsListData.PAGE_SIZE);
    this._listHeader.caption = o.header;
    this._messageListView = new MessageListView(this, this._scrollableMessageList, this._forumData, o, a);
    this._messageListView.update();
    if (this._controller.getGoToMessageIndex() > 0 && this._controller.getGoToThreadId() === s) {
      this._messageListView.scrollToSpecificElement(this._controller.getGoToMessageIndex(), true);
      this._controller.resetGoTo();
    }
    if (this._forumData.canPostMessage) {
      if (this._forumData.canModerate || !o.isLocked) {
        this._postButton?.enable();
        this.setStatusTextError("post_message", null);
      } else {
        this._postButton?.disable();
        this.setStatusTextError("post_in_locked", this._forumData.moderatePermissionError);
      }
    } else {
      this._postButton?.disable();
      this.setStatusTextError("post_message", this._forumData.postMessagePermissionError);
    }
    let d = GroupForumView.initTopAreaForForum(this._window, this._forumData);
    d.removeEventListener(WindowMouseEvent.CLICK, this.onTopAreaClick);
    d.addEventListener(WindowMouseEvent.CLICK, this.onTopAreaClick);
    d.enable();
    this.initCommonControls();
  }
  getAsDaysHoursMinutes(e) {
    return FriendlyTime.getFriendlyTime(this._controller.localizationManager, e, ".ago", 1);
  }
  openComposeMessageView(e, t = null) {
    if (!(this._forumData == null || this._window == null)) {
      if (this._controller.composeMessageView != null) {
        this._controller.composeMessageView.focus(this._forumData, e, t);
      } else {
        this._controller.composeMessageView = new ComposeMessageView(
          this,
          this._window.x + this._window.width,
          this._window.y,
          this._forumData,
          e,
          t,
        );
      }
    }
  }
  openForumSettingsView() {
    if (!(this._forumData == null || this._window == null)) {
      if (this._controller.forumSettingsView != null) {
        this._controller.forumSettingsView.focus(this._forumData);
      } else {
        this._controller.forumSettingsView = new ForumSettingsView(
          this,
          this._window.x + this._window.width,
          this._window.y,
          this._forumData,
        );
      }
    }
  }
  updateUnreadForumsCount(e) {
    if (this._myForumsShortcut != null) {
      if (e > 0) {
        this._myForumsShortcut.htmlText = this._controller.localizationManager.getLocalizationWithParams(
          "groupforum.view.shortcuts.my.unread",
          "",
          "unread_count",
          String(e),
        );
      } else {
        this._myForumsShortcut.htmlText = this._controller.localizationManager.getLocalization(
          "groupforum.view.shortcuts.my",
          "",
        );
      }
    }
  }
  static initTopAreaForForum(e, t) {
    let r = e.findChildByName("top_part");
    let a = r.findChildByName("group_icon");
    if (a != null) {
      a.visible = true;
      let c = a.widget;
      if (c != null) {
        c.badgeId = t.icon;
        c.groupId = t.groupId;
        c.type = BadgeImageTypeEnum.GROUP;
      }
    }
    let s = r.findChildByName("header_icon");
    if (s != null) {
      s.visible = false;
    }
    let o = r.findChildByName("top_header_text");
    if (o != null) {
      o.text = t.name;
    }
    let d = r.findChildByName("top_text");
    if (d != null) {
      d.text = t.description;
    }
    return r.findChildByName("top_click_area");
  }
  initCommonControls() {
    let e = this._window.findChildByName("settings_button");
    if (this._forumData != null && this._forumData.canChangeSettings) {
      e?.removeEventListener(WindowMouseEvent.CLICK, this.onSettingsButtonClick);
      e?.addEventListener(WindowMouseEvent.CLICK, this.onSettingsButtonClick);
      if (e != null) {
        e.visible = true;
      }
    } else {
      if (e != null) {
        e.visible = false;
      }
    }
    let t = this._backButton?.findChildByName("back_button_label");
    if (this._threadListView != null) {
      if (this._backButton != null) {
        this._backButton.visible = true;
      }
      if (t != null) {
        t.text = this._controller.localizationManager.getLocalization("groupforum.view.mark_read");
      }
    } else {
      if (this._messageListView != null) {
        if (this._backButton != null) {
          this._backButton.visible = true;
        }
        if (t != null) {
          t.text = this._controller.localizationManager.getLocalization("groupforum.view.back");
        }
      } else {
        if (this._forumsListView != null) {
          if (this._backButton != null) {
            this._backButton.visible = true;
          }
          if (t != null) {
            t.text = this._controller.localizationManager.getLocalization("groupforum.view.mark_read");
          }
        } else {
          if (this._backButton != null) {
            this._backButton.visible = false;
          }
        }
      }
    }
    let r = this._postButton?.findChildByName("post_button_label");
    if (this._threadListView != null) {
      if (this._postButton != null) {
        this._postButton.visible = true;
      }
      if (r != null) {
        r.text = this._controller.localizationManager.getLocalization("groupforum.view.start_thread");
      }
    } else {
      if (this._messageListView != null) {
        if (this._postButton != null) {
          this._postButton.visible = true;
        }
        if (r != null) {
          r.text = this._controller.localizationManager.getLocalization("groupforum.view.reply");
        }
      } else {
        if (this._postButton != null) {
          this._postButton.visible = false;
        }
      }
    }
    if (this._txtElement != null) {
      this._txtElement.caption = `${this._currentPage + 1} / ${this._numOfPages}`;
    }
    this._window.scaler?.enable();
    if (this._window.scaler != null) {
      this._window.scaler.visible = true;
    }
    GroupForumView.enable(this._showFirst, this._currentPage > 0);
    GroupForumView.enable(this._showPrevious, this._currentPage > 0);
    GroupForumView.enable(this._showNext, this._currentPage < this._numOfPages - 1);
    GroupForumView.enable(this._showLast, this._currentPage < this._numOfPages - 1);
    this.updateUnreadForumsCount(this._controller.unreadForumsCount);
  }
  resetWindow() {
    if (this._window != null) {
      this._scrollableMessageList.destroyListItems();
      this._forumsListView = null;
      this._threadListView = null;
      this._messageListView = null;
      return;
    }
    this._window = this._controller.windowManager.buildFromXML(
      this._controller.assets.getAssetByName("groupforum_main_view_xml")?.content,
    );
    this._scrollableMessageList = this._window.findChildByName("scrollable_message_list");
    this._scrollableMessageList.scrollableWindow.addEventListener(
      WindowEvent.WINDOW_EVENT_RESIZED,
      this.onResized,
      100,
    );
    this._window.center();
    this._window.y = GroupForumView.DEFAULT_WINDOW_Y;
    this._txtElement = this._window.findChildByName("page_info");
    this._showPrevious = this._window.findChildByName("show_previous");
    this._showPrevious?.addEventListener(WindowMouseEvent.CLICK, this.onClickButton);
    this._showNext = this._window.findChildByName("show_next");
    this._showNext?.addEventListener(WindowMouseEvent.CLICK, this.onClickButton);
    this._showLast = this._window.findChildByName("show_last");
    this._showLast?.addEventListener(WindowMouseEvent.CLICK, this.onClickButton);
    this._showFirst = this._window.findChildByName("show_first");
    this._showFirst?.addEventListener(WindowMouseEvent.CLICK, this.onClickButton);
    this._backButton = this._window.findChildByName("back_button");
    this._backButton?.addEventListener(WindowMouseEvent.CLICK, this.onClickButton);
    this._postButton = this._window.findChildByName("post_button");
    this._postButton?.addEventListener(WindowMouseEvent.CLICK, this.onClickButton);
    this._close = this._window.findChildByTag("close");
    this._close?.addEventListener(WindowMouseEvent.CLICK, this.onClickButton);
    this._listHeader = this._window.findChildByName("list_header");
    let e = this._window.findChildByName("shortcuts");
    this._myForumsShortcut = e?.getListItemByName("my");
  }
  static enable(e, t) {
    if (e != null) {
      if (t) {
        e.enable();
      } else {
        e.disable();
      }
    }
  }
  setStatusTextError(e, t) {
    let r = this._window.findChildByName("status");
    if (r == null) return;
    if (t == null || t.length === 0) {
      r.caption = "";
      return;
    }
    let a = this._controller.localizationManager.getLocalization(`groupforum.view.error.operation_${e}`);
    r.text = this._controller.localizationManager.getLocalizationWithParams(
      `groupforum.view.error.${t}`,
      "",
      "operation",
      a,
    );
  }
  calculateNumOfPagesAvailable(e) {
    return Math.ceil(e / this._pageSize);
  }
  requestNewPageData(e) {
    let t = e * this._pageSize;
    if (this._forumsListView != null && this._forumsListData != null) {
      this._controller.openForumsList(this._forumsListData.listCode, t);
    } else {
      if (this._threadListView != null && this._forumData != null) {
        this._controller.requestThreadList(this._forumData.groupId, t);
      } else {
        if (this._messageListView != null && this._forumData != null && this._messagesListData != null) {
          this._controller.requestThreadMessageList(this._forumData.groupId, this._messagesListData.threadId, t);
        }
      }
    }
    this._currentPage = e;
  }
  getPreviousPageData() {
    let e = this._currentPage - 1;
    if (e >= 0) {
      this.requestNewPageData(e);
    }
  }
  getNextPageData() {
    let e = this._currentPage + 1;
    if (e <= this._numOfPages) {
      this.requestNewPageData(e);
    }
  }
  getFirstPageData() {
    if (this._currentPage !== 0) {
      this.requestNewPageData(0);
    }
  }
  getLastPageData() {
    if (this._currentPage < this._numOfPages) {
      this.requestNewPageData(this._numOfPages - 1);
    }
  }
  onResized = __name(() => {
    this._forumsListView?.updateItemWidths();
    this._threadListView?.updateItemWidths();
    this._messageListView?.updateItemSizes();
  }, "onResized");
  onSettingsButtonClick = __name(() => {
    this.openForumSettingsView();
  }, "onSettingsButtonClick");
  onTopAreaClick = __name(() => {
    if (this._forumData != null) {
      this._controller.context.createLinkEvent(`group/${this._forumData.groupId}`);
    }
  }, "onTopAreaClick");
  onClickButton = __name((e) => {
    switch (e.target?.name) {
      case "back_button":
        if (this._messageListView != null && this._forumData != null && this._threadsListData != null) {
          this._controller.requestThreadList(this._forumData.groupId, this._threadsListData.startIndex);
        } else {
          if (this._threadListView != null) {
            this._controller.markForumAsRead(true);
            if (this._forumsListData != null) {
              this._controller.openForumsList(this._forumsListData.listCode, this._forumsListData.startIndex);
            } else {
              this.dispose();
            }
          } else {
            if (this._forumsListView != null) {
              this._controller.markForumsAsRead();
              this.dispose();
            }
          }
        }
        break;
      case "show_previous":
        this.getPreviousPageData();
        break;
      case "show_next":
        this.getNextPageData();
        break;
      case "show_last":
        this.getLastPageData();
        break;
      case "show_first":
        this.getFirstPageData();
        break;
      case "header_button_close":
        if (this._window != null) {
          this._window.visible = false;
        }
        this.dispose();
        break;
      case "post_button":
        this.openComposeMessageView(
          this._messagesListData != null
            ? (this._threadsListData?.threadsById.getValue(this._messagesListData.threadId) ?? null)
            : null,
        );
        break;
    }
  }, "onClickButton");
};

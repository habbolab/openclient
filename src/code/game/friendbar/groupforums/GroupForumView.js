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
  constructor(controller) {
    this._controller = controller;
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
  openForumsList(forumsListData) {
    this.resetWindow();
    this._forumsListData = forumsListData;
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
    let childByName = this._window.findChildByName("top_part");
    let childByName2 = childByName.findChildByName("group_icon");
    if (childByName2 != null) {
      childByName2.visible = false;
    }
    let childByName3 = childByName.findChildByName("header_icon");
    if (childByName3 != null) {
      childByName3.visible = true;
      childByName3.assetUri = `forum_forum_list${this._forumsListData.listCode}`;
    }
    let headerText = childByName.findChildByName("top_header_text");
    if (headerText != null) {
      headerText.text = this._controller.localizationManager.getLocalization(
        `groupforum.view.forums_header.${this._forumsListData.listCode}`,
      );
    }
    let descriptionText = childByName.findChildByName("top_text");
    if (descriptionText != null) {
      descriptionText.text = this._controller.localizationManager.getLocalization(
        `groupforum.view.forums_description.${this._forumsListData.listCode}`,
      );
    }
    let clickArea = childByName.findChildByName("top_click_area");
    clickArea?.removeEventListener(WindowMouseEvent.CLICK, this.onTopAreaClick);
    clickArea?.disable();
    this.initCommonControls();
    let statusText = this._window.findChildByName("status");
    if (statusText != null) {
      statusText.text = this._controller.localizationManager.getLocalization("groupforum.view.forums_list.status");
    }
  }
  get isForumsListOpened() {
    return this._forumsListView != null;
  }
  openThreadList(forumsListData, forumData, threadsListData) {
    this.resetWindow();
    this._forumsListData = forumsListData;
    this._forumData = forumData;
    this._threadsListData = threadsListData;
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
    let topArea = GroupForumView.initTopAreaForForum(this._window, this._forumData);
    topArea.removeEventListener(WindowMouseEvent.CLICK, this.onTopAreaClick);
    topArea.addEventListener(WindowMouseEvent.CLICK, this.onTopAreaClick);
    topArea.enable();
    this.initCommonControls();
  }
  updateThread(threadData) {
    this._threadListView?.updateElement(threadData);
  }
  updateMessage(messageData) {
    this._messageListView?.updateElement(messageData);
  }
  openMessagesList(forumsListData, forumData, threadsListData, messagesListData) {
    this.resetWindow();
    this._forumsListData = forumsListData;
    this._forumData = forumData;
    this._threadsListData = threadsListData;
    this._messagesListData = messagesListData;
    let threadId = messagesListData.threadId;
    let value = this._threadsListData.threadsById.getValue(threadId) ?? null;
    if (value == null) return;
    this._numOfPages = this.calculateNumOfPagesAvailable(messagesListData.totalMessages);
    this._currentPage = Math.ceil(messagesListData.startIndex / ThreadsListData.PAGE_SIZE);
    this._listHeader.caption = value.header;
    this._messageListView = new MessageListView(
      this,
      this._scrollableMessageList,
      this._forumData,
      value,
      messagesListData,
    );
    this._messageListView.update();
    if (this._controller.getGoToMessageIndex() > 0 && this._controller.getGoToThreadId() === threadId) {
      this._messageListView.scrollToSpecificElement(this._controller.getGoToMessageIndex(), true);
      this._controller.resetGoTo();
    }
    if (this._forumData.canPostMessage) {
      if (this._forumData.canModerate || !value.isLocked) {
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
    let topArea = GroupForumView.initTopAreaForForum(this._window, this._forumData);
    topArea.removeEventListener(WindowMouseEvent.CLICK, this.onTopAreaClick);
    topArea.addEventListener(WindowMouseEvent.CLICK, this.onTopAreaClick);
    topArea.enable();
    this.initCommonControls();
  }
  getAsDaysHoursMinutes(secondsAgo) {
    return FriendlyTime.getFriendlyTime(this._controller.localizationManager, secondsAgo, ".ago", 1);
  }
  openComposeMessageView(threadData, messageData = null) {
    if (!(this._forumData == null || this._window == null)) {
      if (this._controller.composeMessageView != null) {
        this._controller.composeMessageView.focus(this._forumData, threadData, messageData);
      } else {
        this._controller.composeMessageView = new ComposeMessageView(
          this,
          this._window.x + this._window.width,
          this._window.y,
          this._forumData,
          threadData,
          messageData,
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
  updateUnreadForumsCount(unreadForumsCount) {
    if (this._myForumsShortcut != null) {
      if (unreadForumsCount > 0) {
        this._myForumsShortcut.htmlText = this._controller.localizationManager.getLocalizationWithParams(
          "groupforum.view.shortcuts.my.unread",
          "",
          "unread_count",
          String(unreadForumsCount),
        );
      } else {
        this._myForumsShortcut.htmlText = this._controller.localizationManager.getLocalization(
          "groupforum.view.shortcuts.my",
          "",
        );
      }
    }
  }
  static initTopAreaForForum(frameController, forumData) {
    let childByName = frameController.findChildByName("top_part");
    let childByName2 = childByName.findChildByName("group_icon");
    if (childByName2 != null) {
      childByName2.visible = true;
      let widget = childByName2.widget;
      if (widget != null) {
        widget.badgeId = forumData.icon;
        widget.groupId = forumData.groupId;
        widget.type = BadgeImageTypeEnum.GROUP;
      }
    }
    let childByName3 = childByName.findChildByName("header_icon");
    if (childByName3 != null) {
      childByName3.visible = false;
    }
    let headerText = childByName.findChildByName("top_header_text");
    if (headerText != null) {
      headerText.text = forumData.name;
    }
    let descriptionText = childByName.findChildByName("top_text");
    if (descriptionText != null) {
      descriptionText.text = forumData.description;
    }
    return childByName.findChildByName("top_click_area");
  }
  initCommonControls() {
    let childByName = this._window.findChildByName("settings_button");
    if (this._forumData != null && this._forumData.canChangeSettings) {
      childByName?.removeEventListener(WindowMouseEvent.CLICK, this.onSettingsButtonClick);
      childByName?.addEventListener(WindowMouseEvent.CLICK, this.onSettingsButtonClick);
      if (childByName != null) {
        childByName.visible = true;
      }
    } else {
      if (childByName != null) {
        childByName.visible = false;
      }
    }
    let childByName2 = this._backButton?.findChildByName("back_button_label");
    if (this._threadListView != null) {
      if (this._backButton != null) {
        this._backButton.visible = true;
      }
      if (childByName2 != null) {
        childByName2.text = this._controller.localizationManager.getLocalization("groupforum.view.mark_read");
      }
    } else {
      if (this._messageListView != null) {
        if (this._backButton != null) {
          this._backButton.visible = true;
        }
        if (childByName2 != null) {
          childByName2.text = this._controller.localizationManager.getLocalization("groupforum.view.back");
        }
      } else {
        if (this._forumsListView != null) {
          if (this._backButton != null) {
            this._backButton.visible = true;
          }
          if (childByName2 != null) {
            childByName2.text = this._controller.localizationManager.getLocalization("groupforum.view.mark_read");
          }
        } else {
          if (this._backButton != null) {
            this._backButton.visible = false;
          }
        }
      }
    }
    let childByName3 = this._postButton?.findChildByName("post_button_label");
    if (this._threadListView != null) {
      if (this._postButton != null) {
        this._postButton.visible = true;
      }
      if (childByName3 != null) {
        childByName3.text = this._controller.localizationManager.getLocalization("groupforum.view.start_thread");
      }
    } else {
      if (this._messageListView != null) {
        if (this._postButton != null) {
          this._postButton.visible = true;
        }
        if (childByName3 != null) {
          childByName3.text = this._controller.localizationManager.getLocalization("groupforum.view.reply");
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
    let childByName = this._window.findChildByName("shortcuts");
    this._myForumsShortcut = childByName?.getListItemByName("my");
  }
  static enable(windowModel, enabled) {
    if (windowModel != null) {
      if (enabled) {
        windowModel.enable();
      } else {
        windowModel.disable();
      }
    }
  }
  setStatusTextError(operation, permissionError) {
    let childByName = this._window.findChildByName("status");
    if (childByName == null) return;
    if (permissionError == null || permissionError.length === 0) {
      childByName.caption = "";
      return;
    }
    let localization = this._controller.localizationManager.getLocalization(
      `groupforum.view.error.operation_${operation}`,
    );
    childByName.text = this._controller.localizationManager.getLocalizationWithParams(
      `groupforum.view.error.${permissionError}`,
      "",
      "operation",
      localization,
    );
  }
  calculateNumOfPagesAvailable(totalItems) {
    return Math.ceil(totalItems / this._pageSize);
  }
  requestNewPageData(currentPage) {
    let startIndex = currentPage * this._pageSize;
    if (this._forumsListView != null && this._forumsListData != null) {
      this._controller.openForumsList(this._forumsListData.listCode, startIndex);
    } else {
      if (this._threadListView != null && this._forumData != null) {
        this._controller.requestThreadList(this._forumData.groupId, startIndex);
      } else {
        if (this._messageListView != null && this._forumData != null && this._messagesListData != null) {
          this._controller.requestThreadMessageList(
            this._forumData.groupId,
            this._messagesListData.threadId,
            startIndex,
          );
        }
      }
    }
    this._currentPage = currentPage;
  }
  getPreviousPageData() {
    let previousPage = this._currentPage - 1;
    if (previousPage >= 0) {
      this.requestNewPageData(previousPage);
    }
  }
  getNextPageData() {
    let nextPage = this._currentPage + 1;
    if (nextPage <= this._numOfPages) {
      this.requestNewPageData(nextPage);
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
  onClickButton = __name((event) => {
    switch (event.target?.name) {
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

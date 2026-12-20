var UserClassificationCtrl = class UserClassificationCtrl {
  constructor(main, classificationRequestId) {
    this._main = main;
    this._classificationRequestId = classificationRequestId;
  }
  static {
    __name(this, "UserClassificationCtrl");
  }
  static CLASSIFICATION_ROW_POOL = [];
  static CLASSIFICATION_ROW_POOL_MAX_SIZE = 200;
  _frame = null;
  _list = null;
  _classifications = [];
  _disposed = false;
  _row = null;
  _resizeTimer = null;
  _classificationRowWindows = [];
  get disposed() {
    return this._disposed;
  }
  show() {
    this._resizeTimer = new Timer(300, 1);
    this._resizeTimer.addEventListener(TimerEvent.TIMER, this.onResizeTimer);
    this._main.messageHandler.addUserClassificationListener(this);
    this._frame = this._main.getXmlWindow("userclassification_frame");
    this._list = this._frame?.findChildByName("userclassification_list");
    this._row = this._list?.getListItemAt(0);
    this._list?.removeListItems();
    if (this._frame != null) {
      this._frame.procedure = this.onWindow;
    }
    this._frame?.findChildByTag("close")?.addEventListener(WindowMouseEvent.CLICK, this.onClose);
  }
  onUserClassification(requestId, classifications) {
    if (!(requestId !== this._classificationRequestId || this._disposed)) {
      this._classifications = classifications;
      if (this._frame != null) {
        this._frame.caption = "";
      }
      this.populate();
      this.onResizeTimer();
      if (this._frame != null) {
        this._frame.visible = true;
      }
      this._main.messageHandler.removeUserClassificationListener(this);
    }
  }
  getType() {
    return WindowTracker.TYPE_ROOMVISITS;
  }
  getId() {
    return `${this._classificationRequestId}`;
  }
  getFrame() {
    return this._frame;
  }
  dispose() {
    if (!this._disposed) {
      this._disposed = true;
      if (this._list != null) {
        this._list.removeListItems();
        this._list.dispose();
        this._list = null;
      }
      this._frame?.destroy();
      this._frame = null;
      this._resizeTimer?.stop();
      this._resizeTimer?.removeEventListener(TimerEvent.TIMER, this.onResizeTimer);
      this._resizeTimer = null;
      for (let rowWindow of this._classificationRowWindows) this.storeClassificationRowWindow(rowWindow);
      this._row?.dispose();
      this._row = null;
      this._classificationRowWindows = [];
    }
  }
  populate() {
    let shaded = true;
    for (let classification of this._classifications) {
      this.populateRoomRow(classification, shaded);
      shaded = !shaded;
    }
  }
  populateRoomRow(userClassificationData, shaded) {
    let roomRowWindow = this.getRoomRowWindow();
    let rowColor = shaded ? 4288861930 : 4294967295;
    roomRowWindow.color = rowColor;
    let userNameText = roomRowWindow.findChildByName("user_name_txt");
    if (userNameText != null) {
      userNameText.caption = userClassificationData.username;
      userNameText.color = rowColor;
    }
    let visitRoomText = roomRowWindow.findChildByName("visit_room_txt");
    if (visitRoomText != null) {
      visitRoomText.color = rowColor;
    }
    let userClassificationText = roomRowWindow.findChildByName("user_classification_txt");
    if (userClassificationText != null) {
      userClassificationText.text = userClassificationData.classType;
    }
    if (userClassificationText != null && visitRoomText != null && !this._main.isModerator) {
      userClassificationText.visible = false;
      visitRoomText.visible = false;
    }
    this.addClassificationRowToList(roomRowWindow, this._list);
    if (this._main.isModerator) {
      if (userNameText != null) {
        new OpenUserInfo(this._frame, this._main, userNameText, userClassificationData.userId);
      }
      if (visitRoomText != null) {
        visitRoomText.procedure = (event, window) => {
          this._main.connection?.send(new VisitUserMessageComposer(userClassificationData.username));
          window?.removeEventListener?.(WindowMouseEvent.CLICK, null);
        };
      }
    }
  }
  addClassificationRowToList(rowWindow, itemListWindow) {
    itemListWindow?.addListItem(rowWindow);
    this._classificationRowWindows.push(rowWindow);
  }
  getRoomRowWindow() {
    return UserClassificationCtrl.CLASSIFICATION_ROW_POOL.length > 0
      ? UserClassificationCtrl.CLASSIFICATION_ROW_POOL.pop()
      : this._row?.clone();
  }
  storeClassificationRowWindow(rowWindow) {
    if (
      UserClassificationCtrl.CLASSIFICATION_ROW_POOL.length < UserClassificationCtrl.CLASSIFICATION_ROW_POOL_MAX_SIZE &&
      this._row != null
    ) {
      let userNameText = rowWindow.findChildByName("user_name_txt");
      let visitRoomText = rowWindow.findChildByName("visit_room_txt");
      if (userNameText != null) {
        userNameText.procedure = null;
      }
      if (visitRoomText != null) {
        visitRoomText.procedure = null;
      }
      rowWindow.width = this._row.width;
      rowWindow.height = this._row.height;
      UserClassificationCtrl.CLASSIFICATION_ROW_POOL.push(rowWindow);
      return;
    }
    rowWindow.dispose();
  }
  onClose = __name((event) => {
    if (event.type === WindowMouseEvent.CLICK) {
      this.dispose();
    }
  }, "onClose");
  onWindow = __name((event, window) => {
    if (!(event.type !== WindowEvent.WINDOW_EVENT_RESIZED || window !== this._frame || this._resizeTimer?.running)) {
      this._resizeTimer?.reset();
      this._resizeTimer?.start();
    }
  }, "onWindow");
  onResizeTimer = __name(() => {
    let scroller = this._list?.parent?.getChildByName("scroller") ?? null;
    let hasOverflow = (this._list?.scrollableRegion.height ?? 0) > (this._list?.height ?? 0);
    let scrollerWidth = 17;
    if (scroller?.visible ?? false) {
      if (!hasOverflow && this._list != null) {
        scroller.visible = false;
        this._list.width += scrollerWidth;
      }
    } else {
      if (hasOverflow && this._list != null && scroller != null) {
        scroller.visible = true;
        this._list.width -= scrollerWidth;
      }
    }
  }, "onResizeTimer");
};

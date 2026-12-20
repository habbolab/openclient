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
  onUserClassification(e, classifications) {
    if (!(e !== this._classificationRequestId || this._disposed)) {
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
      for (let e of this._classificationRowWindows) this.storeClassificationRowWindow(e);
      this._row?.dispose();
      this._row = null;
      this._classificationRowWindows = [];
    }
  }
  populate() {
    let e = true;
    for (let t of this._classifications) {
      this.populateRoomRow(t, e);
      e = !e;
    }
  }
  populateRoomRow(userClassificationData, t) {
    let roomRowWindow = this.getRoomRowWindow();
    let a = t ? 4288861930 : 4294967295;
    roomRowWindow.color = a;
    let childByName = roomRowWindow.findChildByName("user_name_txt");
    if (childByName != null) {
      childByName.caption = userClassificationData.username;
      childByName.color = a;
    }
    let childByName2 = roomRowWindow.findChildByName("visit_room_txt");
    if (childByName2 != null) {
      childByName2.color = a;
    }
    let childByName3 = roomRowWindow.findChildByName("user_classification_txt");
    if (childByName3 != null) {
      childByName3.text = userClassificationData.classType;
    }
    if (childByName3 != null && childByName2 != null && !this._main.isModerator) {
      childByName3.visible = false;
      childByName2.visible = false;
    }
    this.addClassificationRowToList(roomRowWindow, this._list);
    if (this._main.isModerator) {
      if (childByName != null) {
        new OpenUserInfo(this._frame, this._main, childByName, userClassificationData.userId);
      }
      if (childByName2 != null) {
        childByName2.procedure = (c, f) => {
          this._main.connection?.send(new VisitUserMessageComposer(userClassificationData.username));
          f?.removeEventListener?.(WindowMouseEvent.CLICK, null);
        };
      }
    }
  }
  addClassificationRowToList(e, itemListWindow) {
    itemListWindow?.addListItem(e);
    this._classificationRowWindows.push(e);
  }
  getRoomRowWindow() {
    return UserClassificationCtrl.CLASSIFICATION_ROW_POOL.length > 0
      ? UserClassificationCtrl.CLASSIFICATION_ROW_POOL.pop()
      : this._row?.clone();
  }
  storeClassificationRowWindow(e) {
    if (
      UserClassificationCtrl.CLASSIFICATION_ROW_POOL.length < UserClassificationCtrl.CLASSIFICATION_ROW_POOL_MAX_SIZE &&
      this._row != null
    ) {
      let childByName = e.findChildByName("user_name_txt");
      let childByName2 = e.findChildByName("visit_room_txt");
      if (childByName != null) {
        childByName.procedure = null;
      }
      if (childByName2 != null) {
        childByName2.procedure = null;
      }
      e.width = this._row.width;
      e.height = this._row.height;
      UserClassificationCtrl.CLASSIFICATION_ROW_POOL.push(e);
      return;
    }
    e.dispose();
  }
  onClose = __name((e) => {
    if (e.type === WindowMouseEvent.CLICK) {
      this.dispose();
    }
  }, "onClose");
  onWindow = __name((e, t) => {
    if (!(e.type !== WindowEvent.WINDOW_EVENT_RESIZED || t !== this._frame || this._resizeTimer?.running)) {
      this._resizeTimer?.reset();
      this._resizeTimer?.start();
    }
  }, "onWindow");
  onResizeTimer = __name(() => {
    let childByName = this._list?.parent?.getChildByName("scroller") ?? null;
    let r = (this._list?.scrollableRegion.height ?? 0) > (this._list?.height ?? 0);
    let a = 17;
    if (childByName?.visible ?? false) {
      if (!r && this._list != null) {
        childByName.visible = false;
        this._list.width += a;
      }
    } else {
      if (r && this._list != null && childByName != null) {
        childByName.visible = true;
        this._list.width -= a;
      }
    }
  }, "onResizeTimer");
};

var RoomVisitsCtrl = class RoomVisitsCtrl {
  constructor(main, userId) {
    this._main = main;
    this._userId = userId;
  }
  static {
    __name(this, "RoomVisitsCtrl");
  }
  static ROOM_ROW_POOL = [];
  static ROOM_ROW_POOL_MAX_SIZE = 200;
  _frame = null;
  _list = null;
  _rooms = [];
  _disposed = false;
  _row = null;
  _resizeTimer = null;
  _roomRowWindows = [];
  get disposed() {
    return this._disposed;
  }
  show() {
    this._resizeTimer = new Timer(300, 1);
    this._resizeTimer.addEventListener(TimerEvent.TIMER, this.onResizeTimer);
    this._main.messageHandler.addRoomVisitsListener(this);
    this._main.connection?.send(new GetRoomVisitsMessageComposer(this._userId));
    this._frame = this._main.getXmlWindow("roomvisits_frame");
    this._list = this._frame?.findChildByName("visits_list");
    this._row = this._list?.getListItemAt(0);
    this._list?.removeListItems();
    if (this._frame != null) {
      this._frame.procedure = this.onWindow;
    }
    this._frame?.findChildByTag("close")?.addEventListener(WindowMouseEvent.CLICK, this.onClose);
  }
  onRoomVisits(roomVisitsData) {
    if (!(roomVisitsData.userId !== this._userId || this._disposed)) {
      this._rooms = roomVisitsData.rooms ?? [];
      if (this._frame != null) {
        this._frame.caption = `Room visits: ${roomVisitsData.userName}`;
      }
      this.populate();
      this.onResizeTimer();
      if (this._frame != null) {
        this._frame.visible = true;
      }
      this._main.messageHandler.removeRoomVisitsListener(this);
    }
  }
  getType() {
    return WindowTracker.TYPE_ROOMVISITS;
  }
  getId() {
    return `${this._userId}`;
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
      for (let e of this._roomRowWindows) this.storeRoomRowWindow(e);
      this._row?.dispose();
      this._row = null;
      this._roomRowWindows = [];
    }
  }
  static getFormattedTime(e, t) {
    return `${RoomVisitsCtrl.padToTwoDigits(e)}:${RoomVisitsCtrl.padToTwoDigits(t)}`;
  }
  static padToTwoDigits(e) {
    return e < 10 ? `0${e}` : `${e}`;
  }
  populate() {
    let e = true;
    for (let t of this._rooms) {
      this.populateRoomRow(t, e);
      e = !e;
    }
  }
  populateRoomRow(roomVisitData, t) {
    let roomRowWindow = this.getRoomRowWindow();
    let a = t ? 4288861930 : 4294967295;
    roomRowWindow.color = a;
    let childByName = roomRowWindow.findChildByName("room_name_txt");
    if (childByName != null) {
      childByName.caption = roomVisitData.roomName;
      childByName.color = a;
      new OpenRoomTool(this._frame, this._main, childByName, roomVisitData.roomId);
    }
    let childByName2 = roomRowWindow.findChildByName("time_txt");
    if (childByName2 != null) {
      childByName2.text = RoomVisitsCtrl.getFormattedTime(roomVisitData.enterHour, roomVisitData.enterMinute);
    }
    let childByName3 = roomRowWindow.findChildByName("view_room_txt");
    if (childByName3 != null) {
      childByName3.color = a;
      new OpenRoomInSpectatorMode(this._main, childByName3, roomVisitData.roomId);
    }
    this.addRoomRowToList(roomRowWindow, this._list);
  }
  addRoomRowToList(e, itemListWindow) {
    itemListWindow?.addListItem(e);
    this._roomRowWindows.push(e);
  }
  getRoomRowWindow() {
    return RoomVisitsCtrl.ROOM_ROW_POOL.length > 0 ? RoomVisitsCtrl.ROOM_ROW_POOL.pop() : this._row?.clone();
  }
  storeRoomRowWindow(e) {
    if (RoomVisitsCtrl.ROOM_ROW_POOL.length < RoomVisitsCtrl.ROOM_ROW_POOL_MAX_SIZE && this._row != null) {
      let childByName = e.findChildByName("room_name_txt");
      let childByName2 = e.findChildByName("view_room_txt");
      if (childByName != null) {
        childByName.procedure = null;
      }
      if (childByName2 != null) {
        childByName2.procedure = null;
      }
      e.width = this._row.width;
      e.height = this._row.height;
      RoomVisitsCtrl.ROOM_ROW_POOL.push(e);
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

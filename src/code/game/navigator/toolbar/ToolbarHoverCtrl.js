var ToolbarHoverCtrl = class ToolbarHoverCtrl {
  constructor(navigator) {
    this._navigator = navigator;
    this._window = this._navigator?.getXmlWindow("toolbar_hover");
    this._list = this._window?.findChildByName(ToolbarHoverCtrl.ITEM_LIST);
    this._simpleItemBase = this._list?.getListItemByTag(ToolbarHoverCtrl.SIMPLE_ITEM_TAG);
    if (this._list != null && this._simpleItemBase != null) {
      this._list.removeListItem(this._simpleItemBase);
    }
    this._window?.addEventListener(WindowMouseEvent.OVER, this.onHoverOverWindow);
    this._window?.addEventListener(WindowMouseEvent.HOVERING, this.onHoverOverWindow);
    this._window?.addEventListener(WindowMouseEvent.OUT, this.onHoverOutWindow);
    this.addSimpleItem("navigator", "${navigator.title}", this.onNavigatorClick);
    this.addSimpleItem("home", "${toolbar.icon.label.exitroom.home}", this.onHomeClick);
    this.addSimpleItem("favorites", "${navigator.navisel.myfavourites}", this.onFavouritesClick);
    this.addSimpleItem("create", "${navigator.createroom.create}", this.onCreateRoomClick);
    this.addSimpleItem("history", "${navigator.navisel.visitedrooms}", this.onHistoryClick);
    this.addSimpleItem("frequent", "${navigator.navisel.frequentvisits}", this.onFrequentHistoryClick);
  }
  static {
    __name(this, "ToolbarHoverCtrl");
  }
  static ITEM_BG_COLOR_OVER = 7433577;
  static ITEM_BG_COLOR_OUT = 5723213;
  static ITEM_LIST = "item_list";
  static SIMPLE_ITEM_TAG = "SIMPLE_ITEM";
  _disposed = false;
  _window;
  _list;
  _simpleItemBase;
  _hideTimeout = null;
  _isHoveredOver = false;
  dispose() {
    this._disposed = true;
    this._hideTimeout?.reset();
    this._hideTimeout = null;
    this._navigator = null;
  }
  show(position) {
    this.stopHideTimeout();
    if (this._window != null) {
      this._window.visible = true;
      this._window.position = position;
    }
  }
  hideDelayed() {
    if (!(this._disposed || this._isHoveredOver)) {
      this.startHideTimeout();
    }
  }
  hideForced() {
    if (!this._disposed) {
      this.stopHideTimeout();
      this._isHoveredOver = false;
      if (this._window != null) {
        this._window.visible = false;
      }
    }
  }
  hide() {
    if (!(this._disposed || this._isHoveredOver)) {
      this.stopHideTimeout();
      this._isHoveredOver = false;
      if (this._window != null) {
        this._window.visible = false;
      }
    }
  }
  addSimpleItem(name, text, callback) {
    if (this._list == null || this._simpleItemBase == null) return;
    let item = this._simpleItemBase.clone();
    item.name = name;
    let childByName = item.getChildByName("text");
    if (childByName != null) {
      childByName.text = text;
    }
    item.addEventListener(WindowMouseEvent.CLICK, callback);
    item.addEventListener(WindowMouseEvent.OVER, this.setItemBgHoverState);
    item.addEventListener(WindowMouseEvent.OUT, this.setItemBgHoverState);
    this._list.addListItem(item);
  }
  startHideTimeout() {
    if (this._hideTimeout == null) {
      this._hideTimeout = new Timer(500, 1);
      this._hideTimeout.addEventListener(TimerEvent.TIMER_COMPLETE, this.onHideTimeout);
      this._hideTimeout.start();
      return;
    }
    this._hideTimeout.reset();
    this._hideTimeout.start();
  }
  stopHideTimeout() {
    if (this._hideTimeout?.running) {
      this._hideTimeout.reset();
    }
  }
  onNavigatorClick = __name(() => {
    this._navigator?.openNavigator();
    this._navigator?.goToMainView();
    this.hideForced();
  }, "onNavigatorClick");
  onHomeClick = __name(() => {
    let homeRoomId = this._navigator?.data.homeRoomId ?? -1;
    if (homeRoomId > -1) {
      this._navigator?.goToPrivateRoom(homeRoomId);
      this.hideForced();
    }
  }, "onHomeClick");
  onFavouritesClick = __name(() => {
    this._navigator?.showFavouriteRooms();
    this.hideForced();
  }, "onFavouritesClick");
  onCreateRoomClick = __name(() => {
    this._navigator?.send(new CanCreateRoomMessageComposer());
    this.hideForced();
  }, "onCreateRoomClick");
  onHistoryClick = __name(() => {
    this._navigator?.showHistoryRooms();
    this.hideForced();
  }, "onHistoryClick");
  onFrequentHistoryClick = __name(() => {
    this._navigator?.showFrequentRooms();
    this.hideForced();
  }, "onFrequentHistoryClick");
  onHideTimeout = __name((event) => {
    this.hide();
  }, "onHideTimeout");
  setItemBgHoverState = __name((...args) => {
    let event = args[0];
    let childByName = event.target?.findChildByName("background");
    if (childByName != null) {
      let isOver = event.type === WindowMouseEvent.OVER;
      childByName.color = isOver ? ToolbarHoverCtrl.ITEM_BG_COLOR_OVER : ToolbarHoverCtrl.ITEM_BG_COLOR_OUT;
      this.onHoverOutWindow(event);
    }
  }, "setItemBgHoverState");
  onHoverOverWindow = __name(() => {
    this._isHoveredOver = true;
  }, "onHoverOverWindow");
  onHoverOutWindow = __name((...args) => {
    let event = args[0];
    if (this._window?.hitTestGlobalPoint(new FlashPoint(event.stageX, event.stageY))) {
      this._isHoveredOver = true;
      return;
    }
    this._isHoveredOver = false;
    this.hideDelayed();
  }, "onHoverOutWindow");
};

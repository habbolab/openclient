var FriendListView = class FriendListView {
  static {
    __name(this, "FriendListView");
  }
  static DEFAULT_LOCATION = new FlashPoint(110, 50);
  static MIN_LEFT_MARGIN = 110;
  static WINDOW_CONTEXT_LAYER = 1;
  _friendList;
  _friendListTabsView;
  _mainWindow = null;
  _mainContent = null;
  _customFooter = null;
  _infoText = null;
  _savedWindowHeight = -1;
  _lastWindowWidth = -1;
  _ignoreResizeEvents = false;
  constructor(friendList) {
    this._friendList = friendList;
    this._friendListTabsView = new FriendListTabsView(friendList);
  }
  openFriendList() {
    if (this._mainWindow == null) {
      this.prepare();
      let mainWindow = this._mainWindow;
      if (mainWindow != null) {
        mainWindow.x = FriendListView.DEFAULT_LOCATION.x;
        mainWindow.y = FriendListView.DEFAULT_LOCATION.y;
      }
    } else {
      this._mainWindow.visible = true;
      this._mainWindow.activate();
    }
  }
  showInfo(windowEvent, text) {
    let mouseEvent = windowEvent;
    if (!(mouseEvent == null || this._infoText == null)) {
      if (mouseEvent.type === WindowMouseEvent.OUT) {
        this._infoText.text = "";
      } else {
        if (mouseEvent.type === WindowMouseEvent.OVER) {
          this._infoText.text = text;
        }
      }
    }
  }
  refresh(reason) {
    if (this._mainWindow != null) {
      this._friendListTabsView.refresh(reason);
      this.refreshWindowSize();
    }
  }
  close() {
    if (this._mainWindow != null) {
      this._mainWindow.visible = false;
    }
  }
  isOpen() {
    return this._mainWindow != null && this._mainWindow.visible;
  }
  prepare() {
    this._mainWindow = this._friendList.getXmlWindow("main_window");
    if (this._mainWindow == null) return;
    this._mainWindow.findChildByTag("close").procedure = this.onWindowClose.bind(this);
    this._mainContent = this._mainWindow.content?.findChildByName("main_content");
    this._customFooter = this._mainWindow.content?.findChildByName("footer");
    if (this._mainContent != null) {
      this._friendListTabsView.prepare(this._mainContent);
    }
    this._mainWindow.procedure = this.onWindow.bind(this);
    this._mainWindow.content?.setParamFlag(HabboWindowParam.RELATIVE_VERTICAL_SCALE_MASK, false);
    this._mainWindow.content?.setParamFlag(HabboWindowParam.RELATIVE_VERTICAL_SCALE_FIXED, true);
    this._mainWindow.header?.setParamFlag(HabboWindowParam.RELATIVE_HORIZONTAL_SCALE_MASK, false);
    this._mainWindow.header?.setParamFlag(HabboWindowParam.RELATIVE_HORIZONTAL_SCALE_FIXED, true);
    this._mainWindow.content?.setParamFlag(HabboWindowParam.RELATIVE_HORIZONTAL_SCALE_MASK, false);
    this._mainWindow.content?.setParamFlag(HabboWindowParam.RELATIVE_HORIZONTAL_SCALE_FIXED, true);
    let boolean = this._friendList.getBoolean("friendship.category.management.enabled");
    let openEditCtgsButton = this._mainWindow.findChildByName("open_edit_ctgs_but");
    if (boolean && this._friendList.getInteger("spaweb", 0) !== 1) {
      if (openEditCtgsButton != null) {
        openEditCtgsButton.procedure = this.onEditCategoriesButtonClick.bind(this);
      }
    } else {
      if (openEditCtgsButton != null) {
        openEditCtgsButton.visible = false;
      }
    }
    this._infoText = this._mainWindow.findChildByName("info_text");
    if (this._infoText != null) {
      this._infoText.text = "";
    }
    this._friendList.refreshButton(this._mainWindow, "open_edit_ctgs", true, null, 0);
    this.refresh("prepare");
    this._mainWindow.height = 350;
    this._mainWindow.width = 230;
  }
  onWindowClose(windowEvent, windowModel) {
    if (!(windowEvent.type !== WindowMouseEvent.CLICK || this._mainWindow == null)) {
      this._mainWindow.visible = false;
      this._friendList.trackFriendListEvent(HabboFriendListTrackingEvent.HABBO_FRIENDLIST_TRACKING_EVENT_CLOSED);
      this._friendList.categories.view?.refreshed();
    }
  }
  onWindow(windowEvent, windowModel) {
    if (
      windowEvent.type === WindowEvent.WINDOW_EVENT_RELOCATE ||
      windowEvent.type === WindowEvent.WINDOW_EVENT_RESIZED
    ) {
      this._friendList.categories.view?.refreshed();
    }
    if (
      windowEvent.type !== WindowEvent.WINDOW_EVENT_RESIZED ||
      windowModel !== this._mainWindow ||
      this._ignoreResizeEvents ||
      this._mainWindow == null
    )
      return;
    let heightDelta = this._savedWindowHeight === -1 ? 0 : this._mainWindow.height - this._savedWindowHeight;
    let widthDelta = this._lastWindowWidth === -1 ? 0 : this._mainWindow.width - this._lastWindowWidth;
    this._friendList.tabs.tabContentHeight = Math.max(100, this._friendList.tabs.tabContentHeight + heightDelta);
    this._friendList.tabs.windowWidth = Math.max(147, this._friendList.tabs.windowWidth + widthDelta);
    this.refresh(`resize: ${heightDelta}`);
  }
  refreshWindowSize() {
    if (!(this._mainWindow == null || this._customFooter == null)) {
      this._ignoreResizeEvents = true;
      this._customFooter.visible = false;
      this._customFooter.y = Util.getLowestPoint(this._mainWindow.content);
      this._customFooter.width = this._friendList.tabs.windowWidth;
      this._customFooter.visible = true;
      this._mainWindow.content.height = Util.getLowestPoint(this._mainWindow.content);
      this._mainWindow.content.width = this._friendList.tabs.windowWidth - 10;
      if (this._mainWindow.header != null) {
        this._mainWindow.header.width = this._friendList.tabs.windowWidth - 10;
      }
      this._mainWindow.height = this._mainWindow.content.height + 30;
      this._mainWindow.width = this._friendList.tabs.windowWidth;
      this._ignoreResizeEvents = false;
      if (this._mainWindow.scaler != null) {
        this._mainWindow.scaler.setParamFlag(HabboWindowParam.MOUSE_SCALING_TRIGGER_MASK, false);
        this._mainWindow.scaler.setParamFlag(
          HabboWindowParam.MOUSE_SCALING_TRIGGER,
          this._friendList.tabs.findSelectedTab() != null,
        );
        this._mainWindow.scaler.setParamFlag(HabboWindowParam.RELATIVE_HORIZONTAL_SCALE_MASK, false);
        this._mainWindow.scaler.setParamFlag(HabboWindowParam.RELATIVE_VERTICAL_SCALE_MASK, false);
        this._mainWindow.scaler.x = this._mainWindow.width - this._mainWindow.scaler.width;
        this._mainWindow.scaler.y = this._mainWindow.height - this._mainWindow.scaler.height;
      }
      this._savedWindowHeight = this._mainWindow.height;
      this._lastWindowWidth = this._mainWindow.width;
    }
  }
  onEditCategoriesButtonClick(windowEvent, windowModel) {
    this.showInfo(windowEvent, "${friendlist.tip.preferences}");
    if (windowEvent.type !== WindowMouseEvent.CLICK) return;
    let mouseEvent = windowEvent;
    this._friendList.openHabboWebPage("link.format.friendlist.pref", new Map(), mouseEvent.stageX, mouseEvent.stageY);
  }
  get mainWindow() {
    return this._mainWindow;
  }
  alignBottomLeftTo(position) {
    if (this._mainWindow == null) return;
    let aligned = position.clone();
    aligned.y -= this._mainWindow.height;
    let width =
      this._friendList.windowManager.getWindowContext(FriendListView.WINDOW_CONTEXT_LAYER)?.getDesktopWindow().width ??
      0;
    aligned.x = Math.min(width - this._mainWindow.width, aligned.x);
    aligned.x = Math.max(FriendListView.MIN_LEFT_MARGIN, aligned.x);
    this._mainWindow.position = aligned;
  }
};

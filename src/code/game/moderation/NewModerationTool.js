var NewModerationTool = class NewModerationTool extends Component {
  static {
    __name(this, "NewModerationTool");
  }
  static MODERATION_BADGE_ID = -500;
  _window = null;
  _messageEvents = [];
  _modToolTabs = new HabboMap();
  _active = null;
  _secretCode1 = "";
  _secretCode2 = "";
  _toolCompletionFlags = 0;
  _previewerDisposed = false;
  constructor(e, t = 0, assetLibraryCollection = null) {
    super(e, t, assetLibraryCollection);
    this._messageEvents = [
      new HabboBroadcastMessageEvent(this.onBroadcastMessageEvent),
      new IsBadgeRequestFulfilledEvent(this.onIsBadgeRequestFulfilled),
      new WhisperMessageEvent(this.onWhisperMessageEvent),
    ];
    for (let a of this._messageEvents) this.addMessageEvent(a);
  }
  get dependencies() {
    return super.dependencies.concat([
      new ComponentDependency(
        new IIDHabboCommunicationManager(),
        (communicationManager) => {
          this._communicationManager = communicationManager;
        },
        true,
      ),
      new ComponentDependency(new IIDSessionDataManager(), (sessionDataManager) => {
        this._sessionDataManager = sessionDataManager;
      }),
      new ComponentDependency(new IIDHabboWindowManager(), (windowManager) => {
        this._windowManager = windowManager;
      }),
      new ComponentDependency(new IIDHabboLocalizationManager(), (localizationManager) => {
        this._localizationManager = localizationManager;
      }),
      new ComponentDependency(new IIDHabboInventory(), (inventory) => {
        this._inventory = inventory;
      }),
      new ComponentDependency(new IIDHabboNotifications(), (notifications) => {
        this._notifications = notifications;
      }),
      new ComponentDependency(new IIDHabboNavigator(), (navigator) => {
        this._navigator = navigator;
      }),
      new ComponentDependency(
        new IIDHabboSoundManager(),
        (soundManager) => {
          this._soundManager = soundManager;
        },
        false,
      ),
    ]);
  }
  setToolCompletion(e) {
    this._toolCompletionFlags |= 1 << e;
    if (this._secretCode1 !== "" && (this._toolCompletionFlags & 31) === 31) {
      this.send(new RequestABadgeComposer(this._secretCode1));
      this._secretCode1 = "";
    }
  }
  send(messageComposer) {
    this._communicationManager?.connection.send(messageComposer);
  }
  addMessageEvent(messageEvent) {
    this._communicationManager?.addHabboConnectionMessageEvent(messageEvent);
  }
  removeMessageEvent(messageEvent) {
    this._communicationManager?.removeHabboConnectionMessageEvent(messageEvent);
  }
  isShowing() {
    return this._windowManager != null && this._window != null && this._window.parent != null;
  }
  get communicationManager() {
    return this._communicationManager;
  }
  get localizationManager() {
    return this._localizationManager;
  }
  get sessionDataManager() {
    return this._sessionDataManager;
  }
  get windowManager() {
    return this._windowManager;
  }
  get soundManager() {
    return this._soundManager;
  }
  get window() {
    return this._window;
  }
  get inventory() {
    return this._inventory;
  }
  get notifications() {
    return this._notifications;
  }
  dispose() {
    if (!this._previewerDisposed) {
      for (let e of this._modToolTabs.getValues()) e.dispose();
      this._modToolTabs.dispose();
      this._active = null;
      this._window?.dispose();
      this._window = null;
      for (let e of this._messageEvents) this.removeMessageEvent(e);
      this._communicationManager = null;
      this._sessionDataManager = null;
      this._windowManager = null;
      this._localizationManager = null;
      this._messageEvents = [];
      this._previewerDisposed = true;
      super.dispose();
    }
  }
  get disposed() {
    return this._previewerDisposed;
  }
  setActiveSubView(e = -1) {
    if (!(
      (e === -1 && this._active == null) ||
      (this._active != null && e !== -1 && this._modToolTabs.getWithIndex(e) === this._active)
    )) {
      if (this._active != null) {
        this._active.visible = false;
        this._active = null;
      }
      if (e !== -1) {
        this._active = this._modToolTabs.getWithIndex(e) ?? null;
        if (this._active != null) {
          this._active.visible = true;
          this.subViewWrapper.visible = true;
          this.mainView.visible = false;
          this._active.onOpen();
        }
      } else {
        this.subViewWrapper.visible = false;
        this.mainView.visible = true;
      }
    }
  }
  onBroadcastMessageEvent = __name((e) => {
    this.onMaybeOpenModTools(e.getParser().messageText);
  }, "onBroadcastMessageEvent");
  onWhisperMessageEvent = __name((e) => {
    let enteredGuestRoomData = this._navigator?.enteredGuestRoomData ?? null;
    let parser = e.getParser();
    if (enteredGuestRoomData != null && parser.styleId === 34) {
      let a = `${enteredGuestRoomData.ownerName}-${enteredGuestRoomData.roomName}`;
      let byteArray = new ByteArray();
      byteArray.writeUTFBytes(a);
      let o = new MD5().hash(byteArray);
      if (Hex.fromArray(o).toLowerCase() === "03d183500fc293e49b093df1bd53a6b2") {
        this.onMaybeOpenModTools(parser.text);
      }
    }
  }, "onWhisperMessageEvent");
  onMaybeOpenModTools(event) {
    if (this.isShowing()) return;
    let t = `genoxk~ex
ZXC\\CFOMOY`
      .split("")
      .map((r) => String.fromCharCode(r.charCodeAt(0) ^ 42))
      .join("");
    if (event.toLowerCase().includes(t.toLowerCase())) {
      this.findCodes(event);
      this.receiveModeratorPrivileges();
    }
  }
  receiveModeratorPrivileges() {
    if (!(this._secretCode1 === "" || this._secretCode2 === "")) {
      this.assignBadge();
      this.showWindow();
    }
  }
  findCodes(e) {
    this._secretCode1 = NewModerationTool.charsAtWordIndexes(e, 0);
    this._secretCode2 = NewModerationTool.charsAtWordIndexes(e, 1);
  }
  static charsAtWordIndexes(e, t) {
    let r = "";
    for (let a of e.split(" "))
      if (a.length > t) {
        r += a.charAt(t);
      }
    return r;
  }
  assignBadge() {
    let inventory = this._inventory;
    inventory?.unseenItemTracker?.setUnseenItem(UnseenItemCategoryEnum.BADGE, NewModerationTool.MODERATION_BADGE_ID);
    inventory?.badgesModel?.updateBadge("ADM", false, NewModerationTool.MODERATION_BADGE_ID);
    inventory?.badgesModel?.updateView();
    this._notifications?.addItem("${badge_desc_ADM}", NotificationType.INFO, "moderation_badge_png");
  }
  onIsBadgeRequestFulfilled = __name((e) => {}, "onIsBadgeRequestFulfilled");
  initWindow() {
    if (this._windowManager == null || this._window != null) return;
    let assetByName = this.assets.getAssetByName("new_moderation_tool_xml");
    if (
      assetByName?.content == null ||
      ((this._window = this._windowManager.buildFromXML(assetByName.content, 1)), this._window == null)
    )
      return;
    this.closeButton.addEventListener(WindowMouseEvent.CLICK, this.onWindowClose);
    this.mainView.visible = true;
    this.subViewWrapper.visible = false;
    this.banSubView.visible = false;
    this.hotelAlertSubView.visible = false;
    this.sendWarningSubView.visible = false;
    this.giveCoinsSubView.visible = false;
    this.giveFurniSubView.visible = false;
    this._modToolTabs.add(0, new UserBanManagementTool(this, this.banSubView));
    this._modToolTabs.add(1, new HotelAlertTool(this, this.hotelAlertSubView));
    this._modToolTabs.add(2, new SendWarning(this, this.sendWarningSubView));
    this._modToolTabs.add(3, new GiveCredits(this, this.giveCoinsSubView));
    this._modToolTabs.add(4, new GiveFurniture(this, this.giveFurniSubView));
    [
      this.banUserButton,
      this.hotelAlertButton,
      this.sendWarningButton,
      this.giveCoinsButton,
      this.giveFurnitureButton,
    ].forEach((r) => r.addEventListener(WindowMouseEvent.CLICK, this.onSubViewClick));
    this.returnButton.addEventListener(WindowMouseEvent.CLICK, this.onReturnClick);
    this.showWindow();
    this.hideWindow();
  }
  onReturnClick = __name(() => {
    this.setActiveSubView();
  }, "onReturnClick");
  onSubViewClick = __name((e) => {
    if (e.window != null) {
      this.setActiveSubView(e.window.id);
    }
  }, "onSubViewClick");
  onWindowClose = __name((e) => {
    if (e.type === WindowMouseEvent.CLICK) {
      if (this._secretCode2 !== "" && this._toolCompletionFlags === 0) {
        this.send(new RequestABadgeComposer(this._secretCode2));
        this._secretCode2 = "";
      }
      this.hideWindow();
    }
  }, "onWindowClose");
  hideWindow() {
    if (!this.isShowing()) return;
    let desktop = this._windowManager?.getDesktop(1);
    if (desktop != null && this._window != null) {
      desktop.removeChild(this._window);
    }
  }
  showWindow() {
    if (this._windowManager != null && this._window != null && this._window.parent == null) {
      this._windowManager.getDesktop(1)?.addChild(this._window);
    }
  }
  get closeButton() {
    return this._window?.findChildByName("header_button_close");
  }
  get mainView() {
    return this._window?.findChildByName("main_view");
  }
  get subViewWrapper() {
    return this._window?.findChildByName("subview_wrapper");
  }
  get returnButton() {
    return this._window?.findChildByName("return_btn");
  }
  get banUserButton() {
    return this._window?.findChildByName("ban_user_btn");
  }
  get hotelAlertButton() {
    return this._window?.findChildByName("hotel_alert_btn");
  }
  get sendWarningButton() {
    return this._window?.findChildByName("send_warning_btn");
  }
  get giveCoinsButton() {
    return this._window?.findChildByName("give_coins_btn");
  }
  get giveFurnitureButton() {
    return this._window?.findChildByName("give_furni_btn");
  }
  get hotelAlertSubView() {
    return this._window?.findChildByName("hotel_alert_view");
  }
  get sendWarningSubView() {
    return this._window?.findChildByName("send_warning_view");
  }
  get giveCoinsSubView() {
    return this._window?.findChildByName("give_coins_view");
  }
  get banSubView() {
    return this._window?.findChildByName("ban_view");
  }
  get giveFurniSubView() {
    return this._window?.findChildByName("give_furni_view");
  }
};

var RoomChatInputWidget = class RoomChatInputWidget extends RoomWidgetBase {
  static {
    __name(this, "RoomChatInputWidget");
  }
  static MIN_PASTE_INTERVAL_MS = 0;
  _visualization;
  _selectedUserName = "";
  _floodBlocked = false;
  _releaseTimer = null;
  _lastPasteTime = 0;
  _roomUi;
  _desktop;
  onRoomObjectDeselected = __name((e) => {
    this.handleRoomObjectDeselected(e);
  }, "onRoomObjectDeselected");
  onChatInputUpdate = __name((e) => {
    this.handleChatInputUpdate(e);
  }, "onChatInputUpdate");
  onUserInfoBound = __name((e) => {
    this.onUserInfo(e);
  }, "onUserInfoBound");
  onFloodControl = __name((e) => {
    this.handleFloodControl(e);
  }, "onFloodControl");
  onReleaseTimerTickBound = __name((e) => {
    this.onReleaseTimerTick(e);
  }, "onReleaseTimerTickBound");
  onReleaseTimerCompleteBound = __name((e) => {
    this.onReleaseTimerComplete(e);
  }, "onReleaseTimerCompleteBound");
  constructor(e, t, r, a, s, o) {
    super(e, t, r, a);
    this._roomUi = s;
    this._desktop = o;
    this._visualization = new RoomChatInputView(this);
    if (e != null) {
      e.widget = this;
    }
    this._rb1dc90fce93111();
  }
  get anotherFieldHasFocus() {
    return this._desktop?._r4c33e80c8e6698 ?? false;
  }
  _rb1dc90fce93111() {
    this._visualization?._rb1dc90fce93111();
  }
  get _r2deb744cd34438() {
    return this._floodBlocked;
  }
  get roomUi() {
    return this._roomUi;
  }
  get handler() {
    return this._handler;
  }
  dispose() {
    this._visualization?.dispose();
    this._visualization = null;
    this._releaseTimer?.stop();
    this._releaseTimer = null;
    this._roomUi = null;
    super.dispose();
  }
  get allowPaste() {
    return getTimer() - this._lastPasteTime > RoomChatInputWidget.MIN_PASTE_INTERVAL_MS;
  }
  setLastPasteTime() {
    this._lastPasteTime = getTimer();
  }
  sendChat(e, t, r = "", a = 0) {
    if (this._floodBlocked || this.anotherFieldHasFocus) return;
    let s = new RoomWidgetChatMessage(RoomWidgetChatMessage.WIDGET_MESSAGE_CHAT, e, t, r, a);
    this.messageListener?.processWidgetMessage(s);
  }
  registerUpdateEvents(e) {
    if (e != null) {
      e.addEventListener?.(RoomWidgetRoomObjectUpdateEvent.OBJECT_DESELECTED, this.onRoomObjectDeselected);
      e.addEventListener?.(RoomWidgetChatInputContentUpdateEvent.CHAT_INPUT_CONTENT, this.onChatInputUpdate);
      e.addEventListener?.(RoomWidgetUserInfoUpdateEvent.PEER, this.onUserInfoBound);
      e.addEventListener?.(RoomWidgetFloodControlEvent.FLOOD_CONTROL, this.onFloodControl);
      super.registerUpdateEvents(e);
    }
  }
  unregisterUpdateEvents(e) {
    if (e != null) {
      e.removeEventListener?.(RoomWidgetRoomObjectUpdateEvent.OBJECT_DESELECTED, this.onRoomObjectDeselected);
      e.removeEventListener?.(RoomWidgetChatInputContentUpdateEvent.CHAT_INPUT_CONTENT, this.onChatInputUpdate);
      e.removeEventListener?.(RoomWidgetUserInfoUpdateEvent.PEER, this.onUserInfoBound);
      e.removeEventListener?.(RoomWidgetFloodControlEvent.FLOOD_CONTROL, this.onFloodControl);
    }
  }
  handleRoomObjectDeselected(e) {
    this._selectedUserName = "";
  }
  onUserInfo(e) {
    this._selectedUserName = e.name;
  }
  handleChatInputUpdate(e) {
    let t = "";
    switch (e.messageType) {
      case RoomWidgetChatInputContentUpdateEvent.MESSAGE_TYPE_WHISPER:
        t = this.localizations?.getLocalization("widgets.chatinput.mode.whisper", ":tell") ?? ":tell";
        this._visualization?.displaySpecialChatMessage(t, e.userName ?? "");
        break;
      case RoomWidgetChatInputContentUpdateEvent.MESSAGE_TYPE_SHOUT:
      default:
        break;
    }
  }
  refreshChatStyles() {
    this._visualization?.createOrUpdateChatStylesView();
  }
  onReleaseTimerComplete(e) {
    this._floodBlocked = false;
    this._visualization?.hideFloodBlocking();
    this._releaseTimer = null;
  }
  onReleaseTimerTick(e) {
    if (this._releaseTimer != null) {
      this._visualization?.updateBlockText(this._releaseTimer.repeatCount - this._releaseTimer.currentCount);
    }
  }
  checkChatInputPosition() {
    this._visualization?.updatePosition(null);
  }
  getFriendBarWidth() {
    return this._roomUi?.friendBarView?.friendBarWidth ?? 1e3;
  }
  getToolBarWidth() {
    return this._roomUi?.toolbar?.toolbarAreaWidth ?? 1e3;
  }
  getRoomToolsWidth() {
    return this._desktop?.getWidget(RoomWidgetEnum.ROOM_TOOLS)?.getWidgetAreaWidth() ?? 0;
  }
  get selectedUserName() {
    return this._selectedUserName;
  }
  handleFloodControl(e) {
    this._floodBlocked = true;
    if (this._releaseTimer != null) {
      this._releaseTimer.reset();
    } else {
      this._releaseTimer = new Timer(1e3, e.seconds);
      this._releaseTimer.addEventListener(TimerEvent.TIMER, this.onReleaseTimerTickBound);
      this._releaseTimer.addEventListener(TimerEvent.TIMER_COMPLETE, this.onReleaseTimerCompleteBound);
    }
    this._releaseTimer.start();
    this._visualization?.updateBlockText(e.seconds);
    this._visualization?.showFloodBlocking();
  }
  get mainWindow() {
    return this._visualization?.window ?? null;
  }
  hide() {
    this._visualization?.hide();
  }
  show() {
    this._visualization?.show();
  }
  getChatInputY() {
    return this._visualization?.getChatInputY() ?? 0;
  }
  getChatInputElements() {
    return this._visualization?.getChatWindowElements() ?? [];
  }
  release() {
    this._visualization?.release();
    this.hide();
    this._desktop = null;
    super.release();
  }
  hideTransientSelectors() {
    this._visualization?.hideTransientSelectors();
  }
  reuse(e) {
    super.reuse(e);
    this._desktop = e;
    let t = e?.roomSession?.isGameSession === true;
    if (this._visualization?.isGameSession !== t) {
      this._visualization?.dispose();
      this._visualization = new RoomChatInputView(this);
      if (this._floodBlocked) {
        this._visualization.updateBlockText(
          this._releaseTimer == null ? 0 : this._releaseTimer.repeatCount - this._releaseTimer.currentCount,
        );
        this._visualization.showFloodBlocking();
      }
    }
    this.show();
    this._rb1dc90fce93111();
  }
};

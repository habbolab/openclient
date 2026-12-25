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
  onRoomObjectDeselected = __name((event) => {
    this.handleRoomObjectDeselected(event);
  }, "onRoomObjectDeselected");
  onChatInputUpdate = __name((event) => {
    this.handleChatInputUpdate(event);
  }, "onChatInputUpdate");
  onUserInfoBound = __name((event) => {
    this.onUserInfo(event);
  }, "onUserInfoBound");
  onFloodControl = __name((event) => {
    this.handleFloodControl(event);
  }, "onFloodControl");
  onReleaseTimerTickBound = __name((timerEvent) => {
    this.onReleaseTimerTick(timerEvent);
  }, "onReleaseTimerTickBound");
  onReleaseTimerCompleteBound = __name((timerEvent) => {
    this.onReleaseTimerComplete(timerEvent);
  }, "onReleaseTimerCompleteBound");
  constructor(roomWidgetHandler, windowManagerComponent, assetLibraryCollection, localizationManager, roomUi, desktop) {
    super(roomWidgetHandler, windowManagerComponent, assetLibraryCollection, localizationManager);
    this._roomUi = roomUi;
    this._desktop = desktop;
    this._visualization = new RoomChatInputView(this);
    if (roomWidgetHandler != null) {
      roomWidgetHandler.widget = this;
    }
    this.refreshInputAvailability();
  }
  get anotherFieldHasFocus() {
    return this._desktop?.isChatInputBlockedByCinematic ?? false;
  }
  refreshInputAvailability() {
    this._visualization?.refreshInputAvailability();
  }
  get floodBlocked() {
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
  sendChat(text, chatType, recipientName = "", styleId = 0) {
    if (this._floodBlocked || this.anotherFieldHasFocus) return;
    let roomWidgetChatMessage = new RoomWidgetChatMessage(
      RoomWidgetChatMessage.WIDGET_MESSAGE_CHAT,
      text,
      chatType,
      recipientName,
      styleId,
    );
    this.messageListener?.processWidgetMessage(roomWidgetChatMessage);
  }
  registerUpdateEvents(eventDispatcher) {
    if (eventDispatcher != null) {
      eventDispatcher.addEventListener?.(
        RoomWidgetRoomObjectUpdateEvent.OBJECT_DESELECTED,
        this.onRoomObjectDeselected,
      );
      eventDispatcher.addEventListener?.(
        RoomWidgetChatInputContentUpdateEvent.CHAT_INPUT_CONTENT,
        this.onChatInputUpdate,
      );
      eventDispatcher.addEventListener?.(RoomWidgetUserInfoUpdateEvent.PEER, this.onUserInfoBound);
      eventDispatcher.addEventListener?.(RoomWidgetFloodControlEvent.FLOOD_CONTROL, this.onFloodControl);
      super.registerUpdateEvents(eventDispatcher);
    }
  }
  unregisterUpdateEvents(eventDispatcher) {
    if (eventDispatcher != null) {
      eventDispatcher.removeEventListener?.(
        RoomWidgetRoomObjectUpdateEvent.OBJECT_DESELECTED,
        this.onRoomObjectDeselected,
      );
      eventDispatcher.removeEventListener?.(
        RoomWidgetChatInputContentUpdateEvent.CHAT_INPUT_CONTENT,
        this.onChatInputUpdate,
      );
      eventDispatcher.removeEventListener?.(RoomWidgetUserInfoUpdateEvent.PEER, this.onUserInfoBound);
      eventDispatcher.removeEventListener?.(RoomWidgetFloodControlEvent.FLOOD_CONTROL, this.onFloodControl);
    }
  }
  handleRoomObjectDeselected(event) {
    this._selectedUserName = "";
  }
  onUserInfo(roomWidgetUserInfoUpdateEvent) {
    this._selectedUserName = roomWidgetUserInfoUpdateEvent.name;
  }
  handleChatInputUpdate(event) {
    let whisperCommand = "";
    switch (event.messageType) {
      case RoomWidgetChatInputContentUpdateEvent.MESSAGE_TYPE_WHISPER:
        whisperCommand = this.localizations?.getLocalization("widgets.chatinput.mode.whisper", ":tell") ?? ":tell";
        this._visualization?.displaySpecialChatMessage(whisperCommand, event.userName ?? "");
        break;
      case RoomWidgetChatInputContentUpdateEvent.MESSAGE_TYPE_SHOUT:
      default:
        break;
    }
  }
  refreshChatStyles() {
    this._visualization?.createOrUpdateChatStylesView();
  }
  onReleaseTimerComplete(timerEvent) {
    this._floodBlocked = false;
    this._visualization?.hideFloodBlocking();
    this._releaseTimer = null;
  }
  onReleaseTimerTick(timerEvent) {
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
  handleFloodControl(event) {
    this._floodBlocked = true;
    if (this._releaseTimer != null) {
      this._releaseTimer.reset();
    } else {
      this._releaseTimer = new Timer(1e3, event.seconds);
      this._releaseTimer.addEventListener(TimerEvent.TIMER, this.onReleaseTimerTickBound);
      this._releaseTimer.addEventListener(TimerEvent.TIMER_COMPLETE, this.onReleaseTimerCompleteBound);
    }
    this._releaseTimer.start();
    this._visualization?.updateBlockText(event.seconds);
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
  reuse(desktop) {
    super.reuse(desktop);
    this._desktop = desktop;
    let isGameSession = desktop?.roomSession?.isGameSession === true;
    if (this._visualization?.isGameSession !== isGameSession) {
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
    this.refreshInputAvailability();
  }
};

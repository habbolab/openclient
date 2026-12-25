var RoomToolsWidget = class RoomToolsWidget extends RoomWidgetBase {
  static {
    __name(this, "RoomToolsWidget");
  }
  static ROOM_ENTER_INFO_ENABLED_KEY = "room.enter.info.enabled";
  static ROOM_VISIT_HISTORY = RoomVisitHistory.shared;
  _currentRoomName = "";
  isRoomEnterInfoEnabled = false;
  _toolbarView;
  _roomInfoCtrl;
  _desktop;
  _freeFlowChat;
  _roomButtonTimer = null;
  constructor(handler, windowManager, assets, desktop, freeFlowChat) {
    super(handler, windowManager, assets, handler.containerRef?.localization ?? null);
    this._desktop = desktop;
    this._freeFlowChat = freeFlowChat;
    this._roomInfoCtrl = new RoomToolsInfoCtrl(this, windowManager, assets);
    this._toolbarView = new RoomToolsToolbarCtrl(this, windowManager, assets);
    this.handler.widget = this;
    this._toolbarView.updateRoomHistoryButtons();
    this._toolbarView.setChatHistoryButton(this._freeFlowChat != null);
    let property = this.handler.containerRef?.config?.getProperty("camera.launch.ui.position") ?? "";
    this._toolbarView.setCameraButton(
      this.handler.containerRef?.sessionDataManager?.isPerkAllowed("CAMERA") === true &&
        (property.trim() === "" || property === "room-menu"),
    );
    this._toolbarView.setLikeButton(this.handler.canRate);
    this._toolbarView.setAchievementsButton(
      (this.handler.containerRef?.userDefinedRoomEvents?.achievementsInRoom?.length ?? 0) > 0,
    );
    this.handler.containerRef?.userDefinedRoomEvents?.events.addEventListener?.(
      WiredAchievementsUpdatedEvent.WIRED_ACHIEVEMENTS_UPDATED,
      this.onAchievementsUpdated,
    );
    let sessionDataManager = this.handler.containerRef?.sessionDataManager;
    this._toolbarView.setCollapsed(
      sessionDataManager?.isNoob === true || !((sessionDataManager?.uiFlags ?? 0) & UiFlagsEnum.ROOM_TOOLS_OPEN),
    );
    this.isCinematicCameraActive = this.handler.containerRef?.roomEngine?.isCinematicCameraActive ?? false;
  }
  dispose() {
    this._roomButtonTimer?.stop();
    this._roomButtonTimer = null;
    this.handler.containerRef?.userDefinedRoomEvents?.events.removeEventListener?.(
      WiredAchievementsUpdatedEvent.WIRED_ACHIEVEMENTS_UPDATED,
      this.onAchievementsUpdated,
    );
    this._toolbarView?.dispose();
    this._toolbarView = null;
    this._roomInfoCtrl?.dispose();
    this._roomInfoCtrl = null;
    this._freeFlowChat = null;
    this._desktop = null;
    super.dispose();
  }
  release() {
    this._toolbarView?.release();
    if (this._toolbarView != null) {
      this._toolbarView.visible = false;
    }
    this._roomInfoCtrl?.hide();
    if (this._freeFlowChat != null) {
      this._freeFlowChat.visible = false;
    }
    super.release();
  }
  reuse(desktop) {
    super.reuse(desktop);
    this._desktop = desktop;
    this.isCinematicCameraActive = this.handler.containerRef?.roomEngine?.isCinematicCameraActive ?? false;
  }
  get handler() {
    return this._handler;
  }
  get freeFlowChat() {
    return this._freeFlowChat;
  }
  get roomHistory() {
    return RoomToolsWidget.ROOM_VISIT_HISTORY;
  }
  get currentRoomName() {
    return this._currentRoomName;
  }
  updateRoomData(guestRoomData) {
    RoomToolsWidget.ROOM_VISIT_HISTORY.updateRoomName(guestRoomData.flatId, guestRoomData.roomName);
  }
  storeRoomData(guestRoomData) {
    RoomToolsWidget.ROOM_VISIT_HISTORY.onRoomEntered(guestRoomData.flatId, guestRoomData.roomName);
    this._toolbarView?.setLikeButton(this.handler.canRate);
  }
  showRoomInfo(enterRoom, currentRoomName, ownerName, roomTags) {
    this._currentRoomName = currentRoomName;
    !(this.isRoomEnterInfoEnabled || !this.isRoomEnterInfoEnabledInConfig()) &&
      this._roomInfoCtrl?.showRoomInfo(enterRoom, currentRoomName, ownerName, roomTags);
  }
  enterNewRoom(flatId) {
    if (!(this._toolbarView == null || this._roomInfoCtrl == null)) {
      this._toolbarView.disableRoomHistoryButtons();
      this._roomButtonTimer?.stop();
      this._roomButtonTimer = new Timer(2e3, 1);
      this._roomButtonTimer.addEventListener(TimerEvent.TIMER, this.roomButtonTimerEventHandler);
      this._roomButtonTimer.start();
      this._roomInfoCtrl.setElementVisible("tags", true);
    }
  }
  setCollapsed(isCollapsed) {
    this._toolbarView?.setCollapsed(isCollapsed || this.isRoomEnterInfoEnabled);
  }
  get isCinematicCameraActive() {
    return this.isRoomEnterInfoEnabled;
  }
  set isCinematicCameraActive(isRoomEnterInfoEnabled) {
    this.isRoomEnterInfoEnabled = isRoomEnterInfoEnabled;
    if (isRoomEnterInfoEnabled) {
      this._toolbarView?.setCollapsed(true);
      this._toolbarView?.release();
      this._roomInfoCtrl?.hide();
    }
    if (this._toolbarView != null) {
      this._toolbarView.visible = !isRoomEnterInfoEnabled;
    }
  }
  getIconLocation(iconName) {
    return this._toolbarView?.window?.findChildByName(iconName) ?? null;
  }
  getWidgetAreaWidth() {
    return this._toolbarView?.right ?? 0;
  }
  getChatInputY() {
    return this._desktop?.getWidget(RoomWidgetEnum.CHAT_INPUT_WIDGET)?.getChatInputY() ?? 0;
  }
  getRoomToolbarRight() {
    return this._toolbarView?.right ?? 0;
  }
  getCurrentRoomZoomText() {
    let zoomScale = this._desktop != null ? this._desktop.getCurrentRoomCanvasZoomScale() : Number.NaN;
    if (Number.isNaN(zoomScale) || zoomScale <= 0) {
      zoomScale = 1;
    }
    return String(Math.round(Math.log(zoomScale) / Math.LN2) + 1);
  }
  canZoomRoom(direction) {
    return this._desktop != null && this._desktop.canZoomRoomCanvas(direction);
  }
  zoomRoom(direction) {
    this._desktop?.zoomRoomCanvas(direction);
  }
  goToNextRoom() {
    let entry = RoomToolsWidget.ROOM_VISIT_HISTORY.goForward();
    if (entry != null) {
      this.handler.goToPrivateRoom(entry.flatId);
      this._toolbarView?.disableRoomHistoryButtons();
    }
  }
  goToPreviousRoom() {
    let entry = RoomToolsWidget.ROOM_VISIT_HISTORY.goBack();
    if (entry != null) {
      this.handler.goToPrivateRoom(entry.flatId);
      this._toolbarView?.disableRoomHistoryButtons();
    }
  }
  onAchievementsUpdated = __name((event) => {
    this._toolbarView?.setAchievementsButton(event.achievements.length > 0);
  }, "onAchievementsUpdated");
  roomButtonTimerEventHandler = __name((event) => {
    let target = event.target;
    target?.stop();
    target?.removeEventListener(TimerEvent.TIMER, this.roomButtonTimerEventHandler);
    this._toolbarView?.updateRoomHistoryButtons();
  }, "roomButtonTimerEventHandler");
  isRoomEnterInfoEnabledInConfig() {
    let config = this.handler.containerRef?.config ?? null;
    return (
      config?.propertyExists(RoomToolsWidget.ROOM_ENTER_INFO_ENABLED_KEY) === true &&
      config.getBoolean(RoomToolsWidget.ROOM_ENTER_INFO_ENABLED_KEY)
    );
  }
};

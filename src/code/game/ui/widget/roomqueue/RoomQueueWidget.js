var RoomQueueWidget = class extends RoomWidgetBase {
  static {
    __name(this, "RoomQueueWidget");
  }
  _window = null;
  _config;
  _numberOfPlayers = 0;
  _hasClub = false;
  _activeTarget = "";
  _isClubQueue = false;
  _compact = false;
  _savedLayout = null;
  constructor(roomWidgetHandler, windowManagerComponent, assetLibraryCollection, localizationManager, config) {
    super(roomWidgetHandler, windowManagerComponent, assetLibraryCollection, localizationManager);
    this._config = config;
  }
  dispose() {
    this.removeWindow();
    this._config = null;
    super.dispose();
  }
  registerUpdateEvents(eventDispatcher) {
    if (eventDispatcher != null) {
      eventDispatcher.addEventListener?.(RoomWidgetRoomQueueUpdateEvent.VISITOR_QUEUE_STATUS, this.onQueueStatus);
      eventDispatcher.addEventListener?.(RoomWidgetRoomQueueUpdateEvent.SPECTATOR_QUEUE_STATUS, this.onQueueStatus);
      super.registerUpdateEvents(eventDispatcher);
    }
  }
  unregisterUpdateEvents(eventDispatcher) {
    if (eventDispatcher != null) {
      eventDispatcher.removeEventListener?.(RoomWidgetRoomQueueUpdateEvent.VISITOR_QUEUE_STATUS, this.onQueueStatus);
      eventDispatcher.removeEventListener?.(RoomWidgetRoomQueueUpdateEvent.SPECTATOR_QUEUE_STATUS, this.onQueueStatus);
    }
  }
  removeWindow() {
    this._window?.dispose();
    this._window = null;
    this._savedLayout = null;
  }
  setCompact(compact) {
    if (!(this.disposed || this._compact === compact)) {
      this._compact = compact;
      this.applyCompactLayout();
    }
  }
  applyCompactLayout = __name(() => {
    let window = this._window;
    if (window == null) return;
    let infoText = window.findChildByName("info_text");
    let cancelButton = window.findChildByName("cancel_button");
    let close = window.findChildByTag("close");
    if (!(infoText == null || cancelButton == null || close == null)) {
      if (!this._compact) {
        if (this._savedLayout == null) return;
        window.removeEventListener(WindowEvent.WINDOW_EVENT_PARENT_RESIZED, this.applyCompactLayout);
        window.rectangle = this._savedLayout.bounds;
        infoText.y = this._savedLayout.infoTextY;
        close.toolTipCaption = this._savedLayout.closeToolTip;
        cancelButton.visible = true;
        this._savedLayout = null;
        return;
      }
      if (this._savedLayout == null) {
        this._savedLayout = { bounds: window.rectangle, infoTextY: infoText.y, closeToolTip: close.toolTipCaption };
        close.toolTipCaption = cancelButton.caption;
        cancelButton.visible = false;
        infoText.y = 13;
        window.addEventListener(WindowEvent.WINDOW_EVENT_PARENT_RESIZED, this.applyCompactLayout);
      }
      window.height = window.margins.top + infoText.bottom + 9;
      window.x = Math.max(0, Math.min(10, window.desktop.width - window.width));
      window.y = Math.max(0, window.desktop.height - 64 - window.height);
    }
  }, "applyCompactLayout");
  onQueueStatus = __name((event) => {
    if (event != null) {
      if (event.isActive) {
        this._activeTarget = event.type;
        this._numberOfPlayers = event.position;
      }
      this._hasClub = event.hasHabboClub;
      this._isClubQueue = event.isClubQueue;
      this.localizations?.registerParameter("room.queue.position", "position", this._numberOfPlayers.toString());
      this.localizations?.registerParameter("room.queue.position.hc", "position", this._numberOfPlayers.toString());
      this.localizations?.registerParameter(
        "room.queue.spectator.position",
        "position",
        this._numberOfPlayers.toString(),
      );
      this.localizations?.registerParameter(
        "room.queue.spectator.position.hc",
        "position",
        this._numberOfPlayers.toString(),
      );
      this.showInterface();
    }
  }, "onQueueStatus");
  createWindow() {
    if (this._window != null) return true;
    let roomQueue = this.assets?.getAssetByName("room_queue");
    this._window = this.windowManager?.buildFromXML(roomQueue?.content);
    if (this._window == null) return false;
    this._window.visible = false;
    let element = this._window.findChildByTag("close");
    element?.addEventListener(WindowMouseEvent.CLICK, this.exitQueue);
    element = this._window.findChildByName("cancel_button");
    element?.addEventListener(WindowMouseEvent.CLICK, this.exitQueue);
    element = this._window.findChildByName("link_text");
    element?.addEventListener(WindowMouseEvent.CLICK, this.openLink);
    element = this._window.findChildByName("change_button");
    element?.addEventListener(WindowMouseEvent.CLICK, this.changeQueue);
    return true;
  }
  showInterface() {
    if (!this.createWindow() || this._window == null) return;
    let infoText = this._window.findChildByName("info_text");
    if (infoText != null)
      switch (this._activeTarget) {
        case RoomWidgetRoomQueueUpdateEvent.VISITOR_QUEUE_STATUS:
          infoText.caption = this._isClubQueue ? "${room.queue.position.hc}" : "${room.queue.position}";
          break;
        case RoomWidgetRoomQueueUpdateEvent.SPECTATOR_QUEUE_STATUS:
          infoText.caption = this._isClubQueue
            ? "${room.queue.spectator.position.hc}"
            : "${room.queue.spectator.position}";
          break;
      }
    let clubContainer = this._window.findChildByName("club_container");
    if (clubContainer != null) {
      clubContainer.visible = !this._hasClub;
    }
    if (this._compact) {
      this.applyCompactLayout();
    }
    this._window.visible = true;
  }
  exitQueue = __name((event) => {
    if (this.messageListener != null) {
      this.messageListener.processWidgetMessage(new RoomWidgetRoomQueueMessage(RoomWidgetRoomQueueMessage.EXIT_QUEUE));
      this.removeWindow();
    }
  }, "exitQueue");
  openLink = __name((event) => {
    this.messageListener?.processWidgetMessage(new RoomWidgetRoomQueueMessage(RoomWidgetRoomQueueMessage.CLUB_LINK));
  }, "openLink");
  changeQueue = __name((event) => {
    if (this.messageListener == null) return;
    let message;
    if (this._activeTarget === RoomWidgetRoomQueueUpdateEvent.VISITOR_QUEUE_STATUS) {
      message = new RoomWidgetRoomQueueMessage(RoomWidgetRoomQueueMessage.CHANGE_TO_SPECTATOR_QUEUE);
    } else {
      message = new RoomWidgetRoomQueueMessage(RoomWidgetRoomQueueMessage.CHANGE_TO_VISITOR_QUEUE);
    }
    this.messageListener.processWidgetMessage(message);
    this.removeWindow();
  }, "changeQueue");
};

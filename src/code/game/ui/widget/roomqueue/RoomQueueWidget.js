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
  constructor(e, t, r, a, s) {
    super(e, t, r, a);
    this._config = s;
  }
  dispose() {
    this.removeWindow();
    this._config = null;
    super.dispose();
  }
  registerUpdateEvents(e) {
    if (e != null) {
      e.addEventListener?.(RoomWidgetRoomQueueUpdateEvent.VISITOR_QUEUE_STATUS, this.onQueueStatus);
      e.addEventListener?.(RoomWidgetRoomQueueUpdateEvent.SPECTATOR_QUEUE_STATUS, this.onQueueStatus);
      super.registerUpdateEvents(e);
    }
  }
  unregisterUpdateEvents(e) {
    if (e != null) {
      e.removeEventListener?.(RoomWidgetRoomQueueUpdateEvent.VISITOR_QUEUE_STATUS, this.onQueueStatus);
      e.removeEventListener?.(RoomWidgetRoomQueueUpdateEvent.SPECTATOR_QUEUE_STATUS, this.onQueueStatus);
    }
  }
  removeWindow() {
    this._window?.dispose();
    this._window = null;
  }
  onQueueStatus = __name((e) => {
    if (e != null) {
      if (e.isActive) {
        this._activeTarget = e.type;
        this._numberOfPlayers = e.position;
      }
      this._hasClub = e.hasHabboClub;
      this._isClubQueue = e.isClubQueue;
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
    let e = this.assets?.getAssetByName("room_queue");
    this._window = this.windowManager?.buildFromXML(e?.content);
    if (this._window == null) return false;
    this._window.visible = false;
    let t = this._window.findChildByTag("close");
    t?.addEventListener(WindowMouseEvent.CLICK, this.exitQueue);
    t = this._window.findChildByName("cancel_button");
    t?.addEventListener(WindowMouseEvent.CLICK, this.exitQueue);
    t = this._window.findChildByName("link_text");
    t?.addEventListener(WindowMouseEvent.CLICK, this.openLink);
    t = this._window.findChildByName("change_button");
    t?.addEventListener(WindowMouseEvent.CLICK, this.changeQueue);
    return true;
  }
  showInterface() {
    if (!this.createWindow() || this._window == null) return;
    let e = this._window.findChildByName("info_text");
    if (e != null)
      switch (this._activeTarget) {
        case RoomWidgetRoomQueueUpdateEvent.VISITOR_QUEUE_STATUS:
          e.caption = this._isClubQueue ? "${room.queue.position.hc}" : "${room.queue.position}";
          break;
        case RoomWidgetRoomQueueUpdateEvent.SPECTATOR_QUEUE_STATUS:
          e.caption = this._isClubQueue ? "${room.queue.spectator.position.hc}" : "${room.queue.spectator.position}";
          break;
      }
    let t = this._window.findChildByName("club_container");
    if (t != null) {
      t.visible = !this._hasClub;
    }
    this._window.visible = true;
  }
  exitQueue = __name((e) => {
    if (this.messageListener != null) {
      this.messageListener.processWidgetMessage(new RoomWidgetRoomQueueMessage(RoomWidgetRoomQueueMessage.EXIT_QUEUE));
      this.removeWindow();
    }
  }, "exitQueue");
  openLink = __name((e) => {
    this.messageListener?.processWidgetMessage(new RoomWidgetRoomQueueMessage(RoomWidgetRoomQueueMessage.CLUB_LINK));
  }, "openLink");
  changeQueue = __name((e) => {
    if (this.messageListener == null) return;
    let t;
    if (this._activeTarget === RoomWidgetRoomQueueUpdateEvent.VISITOR_QUEUE_STATUS) {
      t = new RoomWidgetRoomQueueMessage(RoomWidgetRoomQueueMessage.CHANGE_TO_SPECTATOR_QUEUE);
    } else {
      t = new RoomWidgetRoomQueueMessage(RoomWidgetRoomQueueMessage.CHANGE_TO_VISITOR_QUEUE);
    }
    this.messageListener.processWidgetMessage(t);
    this.removeWindow();
  }, "changeQueue");
};

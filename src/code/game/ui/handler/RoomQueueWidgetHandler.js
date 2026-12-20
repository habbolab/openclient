var RoomQueueWidgetHandler = class {
  static {
    __name(this, "RoomQueueWidgetHandler");
  }
  _previewerDisposed = false;
  _container = null;
  get disposed() {
    return this._previewerDisposed;
  }
  get type() {
    return RoomWidgetEnum.ROOM_QUEUE;
  }
  set container(container) {
    this._container = container;
  }
  dispose() {
    this._previewerDisposed = true;
    this._container = null;
  }
  getWidgetMessages() {
    return [
      RoomWidgetRoomQueueMessage.EXIT_QUEUE,
      RoomWidgetRoomQueueMessage.CHANGE_TO_SPECTATOR_QUEUE,
      RoomWidgetRoomQueueMessage.CHANGE_TO_VISITOR_QUEUE,
      RoomWidgetRoomQueueMessage.CLUB_LINK,
    ];
  }
  processWidgetMessage(roomWidgetMessage) {
    if (
      this._container?.roomSession == null ||
      (roomWidgetMessage instanceof RoomWidgetRoomQueueMessage ? roomWidgetMessage : null) == null
    )
      return null;
    switch (roomWidgetMessage.type) {
      case RoomWidgetRoomQueueMessage.EXIT_QUEUE:
        this._container.roomSession.quit();
        break;
      case RoomWidgetRoomQueueMessage.CHANGE_TO_SPECTATOR_QUEUE:
        this._container.roomSession.changeQueue(RoomSessionQueueEvent.QUEUE_TARGET_SPECTATOR);
        break;
      case RoomWidgetRoomQueueMessage.CHANGE_TO_VISITOR_QUEUE:
        this._container.roomSession.changeQueue(RoomSessionQueueEvent.QUEUE_TARGET_VISITOR);
        break;
      case RoomWidgetRoomQueueMessage.CLUB_LINK:
        this._container.catalog?.openClubCenter();
        break;
    }
    return null;
  }
  getProcessedEvents() {
    return [RoomSessionQueueEvent.QUEUE_STATUS];
  }
  processEvent(event) {
    if (this._container?.events != null)
      switch (event.type) {
        case RoomSessionQueueEvent.QUEUE_STATUS: {
          let t = event;
          if (t == null) return;
          let r = null;
          switch (t.queueSetTarget) {
            case RoomSessionQueueEvent.QUEUE_TARGET_VISITOR:
              r = RoomWidgetRoomQueueUpdateEvent.VISITOR_QUEUE_STATUS;
              break;
            case RoomSessionQueueEvent.QUEUE_TARGET_SPECTATOR:
              r = RoomWidgetRoomQueueUpdateEvent.SPECTATOR_QUEUE_STATUS;
              break;
          }
          if (r == null) return;
          let a = true;
          if (this._container.inventory != null) {
            a = this._container.inventory.clubDays > 0;
          }
          let queueTypes = t.queueTypes;
          let o = 0;
          let d = false;
          if (queueTypes.length > 1) {
            if (a && t.queueTypes.indexOf(RoomSessionQueueEvent.QUEUE_TYPE_CLUB) !== -1) {
              o = t.getQueueSize(RoomSessionQueueEvent.QUEUE_TYPE_CLUB) + 1;
              d = true;
            } else {
              o = t.getQueueSize(RoomSessionQueueEvent.QUEUE_TYPE_NORMAL) + 1;
            }
          } else {
            o = t.getQueueSize(queueTypes[0]) + 1;
          }
          this._container.events.dispatchEvent?.(new RoomWidgetRoomQueueUpdateEvent(r, o, a, t.isActive, d));
          break;
        }
      }
  }
  update() {}
};

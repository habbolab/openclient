var PlayListEditorWidgetHandler = class {
  static {
    __name(this, "PlayListEditorWidgetHandler");
  }
  _disposed = false;
  _container = null;
  _connection = null;
  _furniListEvent = null;
  _furniListRemoveEvent = null;
  _furniListUpdateEvent = null;
  get disposed() {
    return this._disposed;
  }
  get type() {
    return RoomWidgetEnum.PLAYLIST_EDITOR_WIDGET;
  }
  set container(container) {
    if (this._container?.soundManager?.events != null) {
      this._container.soundManager.events.removeEventListener?.(
        SongDiskInventoryReceivedEvent.SONG_DISK_INVENTORY_RECEIVED,
        this.processSoundManagerEvent,
      );
      this._container.soundManager.events.removeEventListener?.(
        PlayListStatusEvent.PLAY_LIST_UPDATED,
        this.processSoundManagerEvent,
      );
      this._container.soundManager.events.removeEventListener?.(
        PlayListStatusEvent.PLAY_LIST_FULL,
        this.processSoundManagerEvent,
      );
      this._container.soundManager.events.removeEventListener?.(
        NowPlayingEvent.NOW_PLAYING_SONG_CHANGED,
        this.processSoundManagerEvent,
      );
      this._container.soundManager.events.removeEventListener?.(
        NowPlayingEvent.USER_PLAY_SONG,
        this.processSoundManagerEvent,
      );
      this._container.soundManager.events.removeEventListener?.(
        NowPlayingEvent.USER_STOP_SONG,
        this.processSoundManagerEvent,
      );
    }
    if (this._connection != null) {
      if (this._furniListEvent != null) {
        this._connection.removeMessageEvent(this._furniListEvent);
      }
      if (this._furniListRemoveEvent != null) {
        this._connection.removeMessageEvent(this._furniListRemoveEvent);
      }
      if (this._furniListUpdateEvent != null) {
        this._connection.removeMessageEvent(this._furniListUpdateEvent);
      }
    }
    this._container = container;
    this._connection = container?.connection ?? null;
    this._furniListEvent = new FurniListEvent(this.onFurniListUpdated);
    this._furniListRemoveEvent = new FurniListRemoveEvent(this.onFurniListUpdated);
    this._furniListUpdateEvent = new FurniListAddOrUpdateEvent(this.onFurniListUpdated);
    if (this._connection != null) {
      this._connection.addMessageEvent(this._furniListEvent);
      this._connection.addMessageEvent(this._furniListRemoveEvent);
      this._connection.addMessageEvent(this._furniListUpdateEvent);
    }
    if (this._container?.soundManager?.events != null) {
      this._container.soundManager.events.addEventListener?.(
        SongDiskInventoryReceivedEvent.SONG_DISK_INVENTORY_RECEIVED,
        this.processSoundManagerEvent,
      );
      this._container.soundManager.events.addEventListener?.(
        PlayListStatusEvent.PLAY_LIST_UPDATED,
        this.processSoundManagerEvent,
      );
      this._container.soundManager.events.addEventListener?.(
        PlayListStatusEvent.PLAY_LIST_FULL,
        this.processSoundManagerEvent,
      );
      this._container.soundManager.events.addEventListener?.(
        NowPlayingEvent.NOW_PLAYING_SONG_CHANGED,
        this.processSoundManagerEvent,
      );
      this._container.soundManager.events.addEventListener?.(
        NowPlayingEvent.USER_PLAY_SONG,
        this.processSoundManagerEvent,
      );
      this._container.soundManager.events.addEventListener?.(
        NowPlayingEvent.USER_STOP_SONG,
        this.processSoundManagerEvent,
      );
    }
  }
  dispose() {
    if (!this._disposed) {
      this._disposed = true;
      this.container = null;
      this._connection = null;
      this._furniListEvent = null;
      this._furniListRemoveEvent = null;
      this._furniListUpdateEvent = null;
      this._container = null;
    }
  }
  getWidgetMessages() {
    return [
      RoomWidgetFurniToWidgetMessage.WIDGET_MESSAGE_REQUEST_PLAYLIST_EDITOR_WIDGET,
      RoomWidgetPlayListModificationMessage.ADD_TO_PLAYLIST,
      RoomWidgetPlayListModificationMessage.REMOVE_FROM_PLAYLIST,
      RoomWidgetPlayListPlayStateMessage.TOGGLE_PLAY_PAUSE,
      RoomWidgetPlayListUserActionMessage.OPEN_CATALOGUE_BUTTON_PRESSED,
    ];
  }
  processWidgetMessage(roomWidgetMessage) {
    switch (roomWidgetMessage.type) {
      case RoomWidgetFurniToWidgetMessage.WIDGET_MESSAGE_REQUEST_PLAYLIST_EDITOR_WIDGET: {
        if (!(roomWidgetMessage instanceof RoomWidgetFurniToWidgetMessage)) break;
        let furniMessage = roomWidgetMessage;
        let roomObject = this._container?.roomEngine?.getRoomObject(
          furniMessage.roomId,
          furniMessage.id,
          furniMessage.category,
        );
        if (roomObject != null && this._container?.roomSession != null) {
          let isFurniOwner = this._container.isOwnerOfFurniture(roomObject);
          let isRoomOwner =
            this._container.roomSession.isRoomOwner ||
            this._container.roomSession.roomControllerLevel >= RoomControllerLevelEnum.ROOM_CONTROLLER ||
            this._container.sessionDataManager?.isAnyRoomController === true;
          if (isFurniOwner) {
            this._container.events?.dispatchEvent?.(
              new RoomWidgetPlayListEditorEvent(RoomWidgetPlayListEditorEvent.SHOW_PLAYLIST_EDITOR, furniMessage.id),
            );
          } else {
            if (isRoomOwner) {
              this._connection?.send(new UseFurnitureMessageComposer(roomObject.getId(), -2));
            }
          }
        }
        break;
      }
      case RoomWidgetPlayListModificationMessage.ADD_TO_PLAYLIST: {
        if (!(roomWidgetMessage instanceof RoomWidgetPlayListModificationMessage)) break;
        let modificationMessage = roomWidgetMessage;
        this._connection?.send(new AddJukeboxDiskComposer(modificationMessage.diskId, modificationMessage.slotNumber));
        break;
      }
      case RoomWidgetPlayListModificationMessage.REMOVE_FROM_PLAYLIST: {
        if (!(roomWidgetMessage instanceof RoomWidgetPlayListModificationMessage)) break;
        let modificationMessage = roomWidgetMessage;
        this._connection?.send(new RemoveJukeboxDiskComposer(modificationMessage.slotNumber));
        break;
      }
      case RoomWidgetPlayListPlayStateMessage.TOGGLE_PLAY_PAUSE: {
        if (!(roomWidgetMessage instanceof RoomWidgetPlayListPlayStateMessage)) break;
        let playStateMessage = roomWidgetMessage;
        this._connection?.send(new UseFurnitureMessageComposer(playStateMessage.furniId, playStateMessage.position));
        break;
      }
      case RoomWidgetPlayListUserActionMessage.OPEN_CATALOGUE_BUTTON_PRESSED:
        this._container?.habboTracking?.trackGoogle("playlistEditorPanelOpenCatalogue", "click");
        break;
    }
    return null;
  }
  getProcessedEvents() {
    return [RoomEngineSoundMachineEvent.JUKEBOX_DISPOSE];
  }
  processEvent(event) {
    if (event.type === RoomEngineSoundMachineEvent.JUKEBOX_DISPOSE) {
      let soundMachineEvent = event;
      this._container?.events?.dispatchEvent?.(
        new RoomWidgetPlayListEditorEvent(
          RoomWidgetPlayListEditorEvent.HIDE_PLAYLIST_EDITOR,
          soundMachineEvent.objectId,
        ),
      );
    }
  }
  update() {}
  onFurniListUpdated = __name((furniListEvent) => {
    if (furniListEvent?.getParser().fragmentNo === 0) {
      this._container?.events?.dispatchEvent?.(
        new RoomWidgetPlayListEditorEvent(RoomWidgetPlayListEditorEvent.INVENTORY_UPDATED, -1),
      );
    }
  }, "onFurniListUpdated");
  processSoundManagerEvent = __name((soundManagerEvent) => {
    switch (soundManagerEvent.type) {
      case SongDiskInventoryReceivedEvent.SONG_DISK_INVENTORY_RECEIVED:
        this._container?.events?.dispatchEvent?.(
          new RoomWidgetPlayListEditorEvent(RoomWidgetPlayListEditorEvent.SONG_DISK_INVENTORY_UPDATED),
        );
        break;
      case PlayListStatusEvent.PLAY_LIST_UPDATED:
        this._container?.events?.dispatchEvent?.(
          new RoomWidgetPlayListEditorEvent(RoomWidgetPlayListEditorEvent.PLAY_LIST_UPDATED),
        );
        break;
      case PlayListStatusEvent.PLAY_LIST_FULL:
        this._container?.events?.dispatchEvent?.(
          new RoomWidgetPlayListEditorEvent(RoomWidgetPlayListEditorEvent.PLAY_LIST_FULL),
        );
        break;
      case NowPlayingEvent.NOW_PLAYING_SONG_CHANGED:
      case NowPlayingEvent.USER_PLAY_SONG:
      case NowPlayingEvent.USER_STOP_SONG: {
        let nowPlayingEvent = soundManagerEvent;
        this._container?.events?.dispatchEvent?.(
          new RoomWidgetPlayListEditorNowPlayingEvent(
            soundManagerEvent.type,
            nowPlayingEvent.id,
            nowPlayingEvent.position,
            nowPlayingEvent.priority,
          ),
        );
        break;
      }
    }
  }, "processSoundManagerEvent");
};

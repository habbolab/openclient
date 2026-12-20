var FurnitureJukeboxLogic = class extends FurnitureMultiStateLogic {
  static {
    __name(this, "FurnitureJukeboxLogic");
  }
  _disposeEventsAllowed = false;
  _isInitialized = false;
  _currentState = -1;
  getEventTypes() {
    return this.getAllEventTypes(super.getEventTypes(), [
      RoomObjectFurnitureActionEvent.JUKEBOX_START,
      RoomObjectFurnitureActionEvent.JUKEBOX_MACHINE_STOP,
      RoomObjectFurnitureActionEvent.JUKEBOX_DISPOSE,
      RoomObjectFurnitureActionEvent.JUKEBOX_INIT,
      RoomObjectWidgetRequestEvent.PLAYLIST_EDITOR,
    ]);
  }
  dispose() {
    this.requestDispose();
    super.dispose();
  }
  processUpdateMessage(roomObjectUpdateMessage) {
    super.processUpdateMessage(roomObjectUpdateMessage);
    if (
      this.object == null ||
      this.object.getModelController().getNumber(RoomObjectVariableEnum.FURNITURE_REAL_ROOM_OBJECT) !== 1 ||
      (this._isInitialized || this.requestInit(),
      this.object
        .getModelController()
        .setString(
          RoomWidgetInfostandExtraParamEnum.INFOSTAND_EXTRAPARAM,
          RoomWidgetInfostandExtraParamEnum.INFOSTAND_EXTRAPARAM_JUKEBOX,
        ),
      !(roomObjectUpdateMessage instanceof RoomObjectDataUpdateMessage))
    )
      return;
    let state = this.object.getState(0);
    if (state !== this._currentState) {
      this._currentState = state;
      if (state === 1) {
        this.requestPlayList();
      } else {
        if (state === 0) {
          this.requestStopPlaying();
        }
      }
    }
  }
  mouseEvent(roomSpriteMouseEvent, roomGeometry) {
    if (!(roomSpriteMouseEvent == null || roomGeometry == null || this.object == null)) {
      if (roomSpriteMouseEvent.type === FlashMouseEvent.DOUBLE_CLICK) {
        this.useObject();
        return;
      }
      super.mouseEvent(roomSpriteMouseEvent, roomGeometry);
    }
  }
  useObject() {
    if (this.eventDispatcher != null && this.object != null) {
      this.eventDispatcher.dispatchEvent?.(
        new RoomObjectWidgetRequestEvent(RoomObjectWidgetRequestEvent.PLAYLIST_EDITOR, this.object),
      );
      this.eventDispatcher.dispatchEvent?.(
        new RoomObjectStateChangeEvent(RoomObjectStateChangeEvent.ROOM_OBJECT_STATE_CHANGE, this.object, -1),
      );
    }
  }
  requestInit() {
    if (!(this.object == null || this.eventDispatcher == null)) {
      this._disposeEventsAllowed = true;
      this.eventDispatcher.dispatchEvent?.(
        new RoomObjectFurnitureActionEvent(RoomObjectFurnitureActionEvent.JUKEBOX_INIT, this.object),
      );
      this._isInitialized = true;
    }
  }
  requestPlayList() {
    if (!(this.object == null || this.eventDispatcher == null)) {
      this._disposeEventsAllowed = true;
      this.eventDispatcher.dispatchEvent?.(
        new RoomObjectFurnitureActionEvent(RoomObjectFurnitureActionEvent.JUKEBOX_START, this.object),
      );
    }
  }
  requestStopPlaying() {
    if (!(this.object == null || this.eventDispatcher == null)) {
      this.eventDispatcher.dispatchEvent?.(
        new RoomObjectFurnitureActionEvent(RoomObjectFurnitureActionEvent.JUKEBOX_MACHINE_STOP, this.object),
      );
    }
  }
  requestDispose() {
    if (!(!this._disposeEventsAllowed || this.object == null || this.eventDispatcher == null)) {
      this.eventDispatcher.dispatchEvent?.(
        new RoomObjectFurnitureActionEvent(RoomObjectFurnitureActionEvent.JUKEBOX_DISPOSE, this.object),
      );
    }
  }
};

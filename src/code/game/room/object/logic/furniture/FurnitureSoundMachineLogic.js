var FurnitureSoundMachineLogic = class extends FurnitureMultiStateLogic {
  static {
    __name(this, "FurnitureSoundMachineLogic");
  }
  _disposeEventsAllowed = false;
  _isInitialized = false;
  _currentState = -1;
  getEventTypes() {
    return this.getAllEventTypes(super.getEventTypes(), [
      RoomObjectFurnitureActionEvent.SOUND_MACHINE_START,
      RoomObjectFurnitureActionEvent.SOUND_MACHINE_STOP,
      RoomObjectFurnitureActionEvent.SOUND_MACHINE_DISPOSE,
      RoomObjectFurnitureActionEvent.SOUND_MACHINE_INIT,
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
      (this._isInitialized || this.requestInitialize(),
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
  requestInitialize() {
    if (!(this.object == null || this.eventDispatcher == null)) {
      this._disposeEventsAllowed = true;
      this.eventDispatcher.dispatchEvent?.(
        new RoomObjectFurnitureActionEvent(RoomObjectFurnitureActionEvent.SOUND_MACHINE_INIT, this.object),
      );
      this._isInitialized = true;
    }
  }
  requestPlayList() {
    if (!(this.object == null || this.eventDispatcher == null)) {
      this._disposeEventsAllowed = true;
      this.eventDispatcher.dispatchEvent?.(
        new RoomObjectFurnitureActionEvent(RoomObjectFurnitureActionEvent.SOUND_MACHINE_START, this.object),
      );
    }
  }
  requestStopPlaying() {
    if (!(this.object == null || this.eventDispatcher == null)) {
      this.eventDispatcher.dispatchEvent?.(
        new RoomObjectFurnitureActionEvent(RoomObjectFurnitureActionEvent.SOUND_MACHINE_STOP, this.object),
      );
    }
  }
  requestDispose() {
    if (!(!this._disposeEventsAllowed || this.object == null || this.eventDispatcher == null)) {
      this.eventDispatcher.dispatchEvent?.(
        new RoomObjectFurnitureActionEvent(RoomObjectFurnitureActionEvent.SOUND_MACHINE_DISPOSE, this.object),
      );
    }
  }
};

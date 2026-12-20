var FurnitureDimmerWidgetHandler = class {
  static {
    __name(this, "FurnitureDimmerWidgetHandler");
  }
  _previewerDisposed = false;
  _container = null;
  get disposed() {
    return this._previewerDisposed;
  }
  get type() {
    return RoomWidgetEnum.DIMMER;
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
      RoomWidgetFurniToWidgetMessage.WIDGET_MESSAGE_REQUEST_DIMMER_WIDGET,
      RoomWidgetDimmerSavePresetMessage.WIDGET_MESSAGE_SAVE_DIMMER_PRESET,
      RoomWidgetDimmerChangeStateMessage.CHANGE_STATE,
      RoomWidgetDimmerPreviewMessage.PREVIEW,
    ];
  }
  processWidgetMessage(roomWidgetMessage) {
    switch (roomWidgetMessage.type) {
      case RoomWidgetFurniToWidgetMessage.WIDGET_MESSAGE_REQUEST_DIMMER_WIDGET: {
        if (this.validateRights()) {
          if (!(roomWidgetMessage instanceof RoomWidgetFurniToWidgetMessage)) break;
          let furniMessage = roomWidgetMessage;
          this._container?.roomSession?.sendRoomDimmerGetPresetsMessage(furniMessage.id);
        }
        break;
      }
      case RoomWidgetDimmerSavePresetMessage.WIDGET_MESSAGE_SAVE_DIMMER_PRESET: {
        if (this.validateRights()) {
          if (!(roomWidgetMessage instanceof RoomWidgetDimmerSavePresetMessage)) break;
          let savePresetMessage = roomWidgetMessage;
          this._container?.roomSession?.sendRoomDimmerSavePresetMessage(
            savePresetMessage.presetNumber,
            savePresetMessage.effectTypeId,
            savePresetMessage.color,
            savePresetMessage.brightness,
            savePresetMessage.apply,
            savePresetMessage.objectId,
            savePresetMessage.dimmerLighting,
          );
        }
        break;
      }
      case RoomWidgetDimmerChangeStateMessage.CHANGE_STATE: {
        if (this.validateRights()) {
          if (!(roomWidgetMessage instanceof RoomWidgetDimmerChangeStateMessage)) break;
          let changeStateMessage = roomWidgetMessage;
          this._container?.roomSession?.sendRoomDimmerChangeStateMessage(changeStateMessage.objectId);
        }
        break;
      }
      case RoomWidgetDimmerPreviewMessage.PREVIEW: {
        let roomId = this._container?.roomSession?.roomId ?? 0;
        if (!(roomWidgetMessage instanceof RoomWidgetDimmerPreviewMessage)) break;
        let previewMessage = roomWidgetMessage;
        if (this._container?.roomEngine == null) return null;
        this._container.roomEngine.updateObjectRoomColor(
          roomId,
          previewMessage.color,
          previewMessage.brightness,
          previewMessage.bgOnly,
          previewMessage.dimmerLighting,
        );
        break;
      }
    }
    return null;
  }
  validateRights() {
    let isRoomOwner = this._container?.roomSession?.isRoomOwner ?? false;
    let isRoomController =
      (this._container?.roomSession?.roomControllerLevel ?? 0) >= RoomControllerLevelEnum.ROOM_CONTROLLER;
    let isAnyRoomController = this._container?.sessionDataManager?.isAnyRoomController ?? false;
    return isRoomOwner || isAnyRoomController || isRoomController;
  }
  getProcessedEvents() {
    return [
      RoomSessionDimmerPresetsEvent.ROOM_DIMMER_PRESETS,
      RoomEngineDimmerStateEvent.DIMMER_STATE,
      RoomEngineToWidgetEvent.REMOVE_DIMMER,
    ];
  }
  processEvent(event) {
    if (this._container?.events != null)
      switch (event.type) {
        case RoomSessionDimmerPresetsEvent.ROOM_DIMMER_PRESETS: {
          let presetsEvent = event;
          let roomWidgetDimmerUpdateEvent = new RoomWidgetDimmerUpdateEvent(RoomWidgetDimmerUpdateEvent.PRESETS);
          roomWidgetDimmerUpdateEvent.selectedPresetId = presetsEvent.selectedPresetId;
          roomWidgetDimmerUpdateEvent.itemId = presetsEvent.itemId;
          roomWidgetDimmerUpdateEvent.isOn = presetsEvent.isOn;
          for (let i = 0; i < presetsEvent.presetCount; i++) {
            let preset = presetsEvent.getPreset(i);
            if (preset != null) {
              roomWidgetDimmerUpdateEvent.storePreset(
                preset.id,
                preset.type,
                preset.color,
                preset.light,
                preset.dimmerLighting,
              );
            }
          }
          this._container.events.dispatchEvent?.(roomWidgetDimmerUpdateEvent);
          break;
        }
        case RoomEngineDimmerStateEvent.DIMMER_STATE: {
          let stateEvent = event;
          let roomWidgetDimmerStateUpdateEvent = new RoomWidgetDimmerStateUpdateEvent(
            stateEvent.objectId,
            stateEvent.state,
            stateEvent.presetId,
            stateEvent.effectId,
            stateEvent.color,
            stateEvent.brightness,
            stateEvent.dimmerLighting,
          );
          this._container.events.dispatchEvent?.(roomWidgetDimmerStateUpdateEvent);
          break;
        }
        case RoomEngineToWidgetEvent.REMOVE_DIMMER: {
          let removeEvent = event;
          let roomWidgetDimmerUpdateEvent = new RoomWidgetDimmerUpdateEvent(RoomWidgetDimmerUpdateEvent.DIMMER_HIDE);
          roomWidgetDimmerUpdateEvent.itemId = removeEvent.objectId;
          this._container.events.dispatchEvent?.(roomWidgetDimmerUpdateEvent);
          break;
        }
      }
  }
  update() {}
};

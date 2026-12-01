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
  set container(e) {
    this._container = e;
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
  processWidgetMessage(e) {
    switch (e.type) {
      case RoomWidgetFurniToWidgetMessage.WIDGET_MESSAGE_REQUEST_DIMMER_WIDGET: {
        if (this.validateRights()) {
          if (!(e instanceof RoomWidgetFurniToWidgetMessage)) break;
          let t = e;
          this._container?.roomSession?.sendRoomDimmerGetPresetsMessage(t.id);
        }
        break;
      }
      case RoomWidgetDimmerSavePresetMessage.WIDGET_MESSAGE_SAVE_DIMMER_PRESET: {
        if (this.validateRights()) {
          if (!(e instanceof RoomWidgetDimmerSavePresetMessage)) break;
          let t = e;
          this._container?.roomSession?.sendRoomDimmerSavePresetMessage(
            t.presetNumber,
            t.effectTypeId,
            t.color,
            t.brightness,
            t.apply,
            t.objectId,
            t.dimmerLighting,
          );
        }
        break;
      }
      case RoomWidgetDimmerChangeStateMessage.CHANGE_STATE: {
        if (this.validateRights()) {
          if (!(e instanceof RoomWidgetDimmerChangeStateMessage)) break;
          let t = e;
          this._container?.roomSession?.sendRoomDimmerChangeStateMessage(t.objectId);
        }
        break;
      }
      case RoomWidgetDimmerPreviewMessage.PREVIEW: {
        let t = this._container?.roomSession?.roomId ?? 0;
        if (!(e instanceof RoomWidgetDimmerPreviewMessage)) break;
        let r = e;
        if (this._container?.roomEngine == null) return null;
        this._container.roomEngine.updateObjectRoomColor(t, r.color, r.brightness, r.bgOnly, r.dimmerLighting);
        break;
      }
    }
    return null;
  }
  validateRights() {
    let e = this._container?.roomSession?.isRoomOwner ?? false;
    let t = (this._container?.roomSession?.roomControllerLevel ?? 0) >= RoomControllerLevelEnum.ROOM_CONTROLLER;
    let r = this._container?.sessionDataManager?.isAnyRoomController ?? false;
    return e || r || t;
  }
  getProcessedEvents() {
    return [
      RoomSessionDimmerPresetsEvent.ROOM_DIMMER_PRESETS,
      RoomEngineDimmerStateEvent.DIMMER_STATE,
      RoomEngineToWidgetEvent.REMOVE_DIMMER,
    ];
  }
  processEvent(e) {
    if (this._container?.events != null)
      switch (e.type) {
        case RoomSessionDimmerPresetsEvent.ROOM_DIMMER_PRESETS: {
          let t = e;
          let r = new RoomWidgetDimmerUpdateEvent(RoomWidgetDimmerUpdateEvent.PRESETS);
          r.selectedPresetId = t.selectedPresetId;
          r.itemId = t.itemId;
          r.isOn = t.isOn;
          for (let a = 0; a < t.presetCount; a++) {
            let s = t.getPreset(a);
            if (s != null) {
              r.storePreset(s.id, s.type, s.color, s.light, s.dimmerLighting);
            }
          }
          this._container.events.dispatchEvent?.(r);
          break;
        }
        case RoomEngineDimmerStateEvent.DIMMER_STATE: {
          let t = e;
          let r = new RoomWidgetDimmerStateUpdateEvent(
            t.objectId,
            t.state,
            t.presetId,
            t.effectId,
            t.color,
            t.brightness,
            t.dimmerLighting,
          );
          this._container.events.dispatchEvent?.(r);
          break;
        }
        case RoomEngineToWidgetEvent.REMOVE_DIMMER: {
          let t = e;
          let r = new RoomWidgetDimmerUpdateEvent(RoomWidgetDimmerUpdateEvent.DIMMER_HIDE);
          r.itemId = t.objectId;
          this._container.events.dispatchEvent?.(r);
          break;
        }
      }
  }
  update() {}
};

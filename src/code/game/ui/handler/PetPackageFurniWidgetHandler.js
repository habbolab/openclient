var PetPackageFurniWidgetHandler = class {
  static {
    __name(this, "PetPackageFurniWidgetHandler");
  }
  _previewerDisposed = false;
  _container = null;
  _objectId = -1;
  get type() {
    return RoomWidgetEnum.FURNI_PET_PACKAGE_WIDGET;
  }
  get disposed() {
    return this._previewerDisposed;
  }
  set container(e) {
    this._container = e;
  }
  getWidgetMessages() {
    return [RoomWidgetOpenPetPackageMessage.WIDGET_MESSAGE_OPEN_PET_PACKAGE];
  }
  processWidgetMessage(e) {
    switch (e.type) {
      case RoomWidgetOpenPetPackageMessage.WIDGET_MESSAGE_OPEN_PET_PACKAGE: {
        if (!(e instanceof RoomWidgetOpenPetPackageMessage)) break;
        let t = e;
        this._container?.roomSession?.sendOpenPetPackageMessage(t.objectId, t.name);
        break;
      }
    }
    return null;
  }
  getProcessedEvents() {
    return [
      RoomSessionPetPackageEvent.ROOM_SESSION_OPEN_PET_PACKAGE_REQUESTED,
      RoomSessionPetPackageEvent.ROOM_SESSION_OPEN_PET_PACKAGE_RESULT,
    ];
  }
  processEvent(e) {
    if (this._container?.events != null)
      switch (e.type) {
        case RoomSessionPetPackageEvent.ROOM_SESSION_OPEN_PET_PACKAGE_REQUESTED: {
          let t = e;
          this._objectId = t.objectId;
          let r = this.getPetImage(t.figureData);
          let a = t.figureData == null ? -1 : t.figureData.typeId;
          this._container.events.dispatchEvent?.(
            new RoomWidgetPetPackageUpdateEvent(
              RoomWidgetPetPackageUpdateEvent.OPEN_PET_PACKAGE_REQUESTED,
              this._objectId,
              r,
              -1,
              null,
              a,
            ),
          );
          break;
        }
        case RoomSessionPetPackageEvent.ROOM_SESSION_OPEN_PET_PACKAGE_RESULT: {
          let t = e;
          this._objectId = t.objectId;
          this._container.events.dispatchEvent?.(
            new RoomWidgetPetPackageUpdateEvent(
              RoomWidgetPetPackageUpdateEvent.OPEN_PET_PACKAGE_RESULT,
              this._objectId,
              null,
              t.nameValidationStatus,
              t.nameValidationInfo,
              -1,
            ),
          );
          break;
        }
      }
  }
  update() {}
  dispose() {
    this._previewerDisposed = true;
    this._container = null;
    this._objectId = -1;
  }
  imageReady(e, t) {
    this._container?.events?.dispatchEvent?.(
      new RoomWidgetPetPackageUpdateEvent(
        RoomWidgetPetPackageUpdateEvent.OPEN_PET_PACKAGE_UPDATE_PET_IMAGE,
        this._objectId,
        t,
        -1,
        null,
        -1,
      ),
    );
  }
  imageFailed(e) {}
  getPetImage(e) {
    if (e == null) return null;
    let t = Number.parseInt(e.color, 16);
    return (
      this._container?.roomEngine?.getPetImage(e.typeId, e.paletteId, t, new Vector3d(90), 64, this, true, 0)?.data ??
      null
    );
  }
};

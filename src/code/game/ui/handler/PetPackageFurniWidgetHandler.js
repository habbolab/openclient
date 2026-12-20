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
  set container(container) {
    this._container = container;
  }
  getWidgetMessages() {
    return [RoomWidgetOpenPetPackageMessage.WIDGET_MESSAGE_OPEN_PET_PACKAGE];
  }
  processWidgetMessage(roomWidgetMessage) {
    switch (roomWidgetMessage.type) {
      case RoomWidgetOpenPetPackageMessage.WIDGET_MESSAGE_OPEN_PET_PACKAGE: {
        if (!(roomWidgetMessage instanceof RoomWidgetOpenPetPackageMessage)) break;
        let openPetPackageMessage = roomWidgetMessage;
        this._container?.roomSession?.sendOpenPetPackageMessage(
          openPetPackageMessage.objectId,
          openPetPackageMessage.name,
        );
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
  processEvent(event) {
    if (this._container?.events != null)
      switch (event.type) {
        case RoomSessionPetPackageEvent.ROOM_SESSION_OPEN_PET_PACKAGE_REQUESTED: {
          let requestEvent = event;
          this._objectId = requestEvent.objectId;
          let petImage = this.getPetImage(requestEvent.figureData);
          let petTypeId = requestEvent.figureData == null ? -1 : requestEvent.figureData.typeId;
          this._container.events.dispatchEvent?.(
            new RoomWidgetPetPackageUpdateEvent(
              RoomWidgetPetPackageUpdateEvent.OPEN_PET_PACKAGE_REQUESTED,
              this._objectId,
              petImage,
              -1,
              null,
              petTypeId,
            ),
          );
          break;
        }
        case RoomSessionPetPackageEvent.ROOM_SESSION_OPEN_PET_PACKAGE_RESULT: {
          let resultEvent = event;
          this._objectId = resultEvent.objectId;
          this._container.events.dispatchEvent?.(
            new RoomWidgetPetPackageUpdateEvent(
              RoomWidgetPetPackageUpdateEvent.OPEN_PET_PACKAGE_RESULT,
              this._objectId,
              null,
              resultEvent.nameValidationStatus,
              resultEvent.nameValidationInfo,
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
  imageReady(imageId, bitmapData) {
    this._container?.events?.dispatchEvent?.(
      new RoomWidgetPetPackageUpdateEvent(
        RoomWidgetPetPackageUpdateEvent.OPEN_PET_PACKAGE_UPDATE_PET_IMAGE,
        this._objectId,
        bitmapData,
        -1,
        null,
        -1,
      ),
    );
  }
  imageFailed(imageId) {}
  getPetImage(petFigureData) {
    if (petFigureData == null) return null;
    let petColor = Number.parseInt(petFigureData.color, 16);
    return (
      this._container?.roomEngine?.getPetImage(
        petFigureData.typeId,
        petFigureData.paletteId,
        petColor,
        new Vector3d(90),
        64,
        this,
        true,
        0,
      )?.data ?? null
    );
  }
};

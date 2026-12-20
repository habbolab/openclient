var PetPackageFurniWidget = class extends RoomWidgetBase {
  static {
    __name(this, "PetPackageFurniWidget");
  }
  _window = null;
  _typeId = -1;
  _objectId = -1;
  _petPackageImage = null;
  _openPetPackageRequested = false;
  constructor(roomWidgetHandler, windowManagerComponent, assetLibraryCollection, localizationManager) {
    super(roomWidgetHandler, windowManagerComponent, assetLibraryCollection, localizationManager);
  }
  dispose() {
    this.hideInterface();
    super.dispose();
  }
  registerUpdateEvents(eventDispatcher) {
    if (eventDispatcher != null) {
      eventDispatcher.addEventListener?.(
        RoomWidgetPetPackageUpdateEvent.OPEN_PET_PACKAGE_REQUESTED,
        this.onObjectUpdate,
      );
      eventDispatcher.addEventListener?.(RoomWidgetPetPackageUpdateEvent.OPEN_PET_PACKAGE_RESULT, this.onObjectUpdate);
      eventDispatcher.addEventListener?.(
        RoomWidgetPetPackageUpdateEvent.OPEN_PET_PACKAGE_UPDATE_PET_IMAGE,
        this.onObjectUpdate,
      );
      super.registerUpdateEvents(eventDispatcher);
    }
  }
  unregisterUpdateEvents(eventDispatcher) {
    if (eventDispatcher != null) {
      eventDispatcher.removeEventListener?.(
        RoomWidgetPetPackageUpdateEvent.OPEN_PET_PACKAGE_REQUESTED,
        this.onObjectUpdate,
      );
      eventDispatcher.removeEventListener?.(
        RoomWidgetPetPackageUpdateEvent.OPEN_PET_PACKAGE_RESULT,
        this.onObjectUpdate,
      );
      eventDispatcher.removeEventListener?.(
        RoomWidgetPetPackageUpdateEvent.OPEN_PET_PACKAGE_UPDATE_PET_IMAGE,
        this.onObjectUpdate,
      );
    }
  }
  onObjectUpdate = __name((event) => {
    switch (event.type) {
      case RoomWidgetPetPackageUpdateEvent.OPEN_PET_PACKAGE_REQUESTED:
        this.hideInterface();
        this._objectId = event.objectId;
        this._petPackageImage = event.image;
        this._typeId = event.typeId;
        this.showInterface();
        this.showPetImage();
        break;
      case RoomWidgetPetPackageUpdateEvent.OPEN_PET_PACKAGE_RESULT: {
        if (!this._openPetPackageRequested) return;
        this._openPetPackageRequested = false;
        let nameValidationStatus = event.nameValidationStatus;
        let nameValidationInfo = event.nameValidationInfo;
        let errorKey = "bobba";
        switch (nameValidationStatus) {
          case 0:
            this.hideInterface();
            return;
          case 1:
            errorKey = "long";
            break;
          case 2:
            errorKey = "short";
            break;
          case 3:
            errorKey = "chars";
            break;
        }
        let message = this.constructErrorMessage(errorKey, nameValidationInfo);
        this.windowManager?.alert("${widgets.petpackage.alert.petname.title}", message, 0, (alertDialog, dialogEvent) =>
          alertDialog.dispose(),
        );
        break;
      }
      case RoomWidgetPetPackageUpdateEvent.OPEN_PET_PACKAGE_UPDATE_PET_IMAGE:
        if (event.objectId !== this._objectId) return;
        this._petPackageImage = event.image;
        this.showPetImage();
        break;
    }
  }, "onObjectUpdate");
  constructErrorMessage(errorKey, additionalInfo) {
    let localizationKey = `catalog.alert.petname.${errorKey}`;
    let additionalInfoKey = `${localizationKey}.additionalInfo`;
    this.localizations?.registerParameter(additionalInfoKey, "additional_info", additionalInfo ?? "");
    let message = this.localizations?.getLocalization(localizationKey) ?? "";
    let localization = this.localizations?.getLocalization(additionalInfoKey) ?? "";
    if ((additionalInfo?.length ?? 0) > 0 && localization.length > 0) {
      message = localization;
    }
    return message;
  }
  hideInterface() {
    this._window?.dispose();
    this._window = null;
    this._objectId = -1;
    this._openPetPackageRequested = false;
    this._petPackageImage = null;
  }
  showInterface() {
    if (this._objectId < 0) return;
    let assetName = this._petPackageImage != null ? "petpackage" : "petpackage_new";
    let packageAsset = this.assets?.getAssetByName(assetName);
    if (packageAsset?.content == null) return;
    this._window?.dispose();
    this._window = this.windowManager?.buildFromXML(packageAsset.content);
    this._window?.center();
    this._window?.header?.findChildByTag("close")?.addEventListener(WindowMouseEvent.CLICK, this.onWindowClose);
    this._window?.findChildByName("pick_name")?.addEventListener(WindowMouseEvent.CLICK, this.onMouseEvent);
    this._window?.findChildByName("cancel")?.addEventListener(WindowMouseEvent.CLICK, this.onMouseEvent);
    this._window?.addEventListener(WindowMouseEvent.CLICK, this.onMouseEvent);
    this.showPetImage();
  }
  showPetImage() {
    if (this._petPackageImage == null || this._window == null) return;
    let petImage = this._window.findChildByName("pet_image");
    if (petImage == null) return;
    petImage.bitmap?.dispose();
    petImage.bitmap = new BitmapData(petImage.width, petImage.height, true, 0);
    let flashPoint = new FlashPoint(
      (petImage.width - this._petPackageImage.width) / 2,
      (petImage.height - this._petPackageImage.height) / 2,
    );
    petImage.bitmap.copyPixels(this._petPackageImage, this._petPackageImage.rect, flashPoint);
  }
  onWindowClose = __name((windowEvent) => {
    if (windowEvent.type === WindowMouseEvent.CLICK) {
      this.hideInterface();
    }
  }, "onWindowClose");
  onMouseEvent = __name((event) => {
    switch (event.target?.name ?? "") {
      case "pick_name":
        this.sendOpenPetPackage();
        break;
      case "cancel":
        this.hideInterface();
        break;
    }
  }, "onMouseEvent");
  sendOpenPetPackage() {
    if (this._openPetPackageRequested || this._objectId === -1) return;
    let name = this.getName();
    if (name == null || name.length < 1) {
      this.windowManager?.alert(
        "${widgets.petpackage.alert.petname.title}",
        "${catalog.alert.petname.short}",
        0,
        (alertDialog, dialogEvent) => alertDialog.dispose(),
      );
      return;
    }
    this._openPetPackageRequested = true;
    this.messageListener?.processWidgetMessage(
      new RoomWidgetOpenPetPackageMessage(
        RoomWidgetOpenPetPackageMessage.WIDGET_MESSAGE_OPEN_PET_PACKAGE,
        this._objectId,
        name,
      ),
    );
  }
  getName() {
    return this._window?.findChildByName("input")?.text ?? null;
  }
};

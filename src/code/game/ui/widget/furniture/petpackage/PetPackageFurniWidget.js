var PetPackageFurniWidget = class extends RoomWidgetBase {
  static {
    __name(this, "PetPackageFurniWidget");
  }
  _window = null;
  _typeId = -1;
  _objectId = -1;
  _petPackageImage = null;
  _openPetPackageRequested = false;
  constructor(e, t, r, a) {
    super(e, t, r, a);
  }
  dispose() {
    this.hideInterface();
    super.dispose();
  }
  registerUpdateEvents(e) {
    if (e != null) {
      e.addEventListener?.(RoomWidgetPetPackageUpdateEvent.OPEN_PET_PACKAGE_REQUESTED, this.onObjectUpdate);
      e.addEventListener?.(RoomWidgetPetPackageUpdateEvent.OPEN_PET_PACKAGE_RESULT, this.onObjectUpdate);
      e.addEventListener?.(RoomWidgetPetPackageUpdateEvent.OPEN_PET_PACKAGE_UPDATE_PET_IMAGE, this.onObjectUpdate);
      super.registerUpdateEvents(e);
    }
  }
  unregisterUpdateEvents(e) {
    if (e != null) {
      e.removeEventListener?.(RoomWidgetPetPackageUpdateEvent.OPEN_PET_PACKAGE_REQUESTED, this.onObjectUpdate);
      e.removeEventListener?.(RoomWidgetPetPackageUpdateEvent.OPEN_PET_PACKAGE_RESULT, this.onObjectUpdate);
      e.removeEventListener?.(RoomWidgetPetPackageUpdateEvent.OPEN_PET_PACKAGE_UPDATE_PET_IMAGE, this.onObjectUpdate);
    }
  }
  onObjectUpdate = __name((e) => {
    switch (e.type) {
      case RoomWidgetPetPackageUpdateEvent.OPEN_PET_PACKAGE_REQUESTED:
        this.hideInterface();
        this._objectId = e.objectId;
        this._petPackageImage = e.image;
        this._typeId = e.typeId;
        this.showInterface();
        this.showPetImage();
        break;
      case RoomWidgetPetPackageUpdateEvent.OPEN_PET_PACKAGE_RESULT: {
        if (!this._openPetPackageRequested) return;
        this._openPetPackageRequested = false;
        let t = e.nameValidationStatus;
        let r = e.nameValidationInfo;
        let a = "bobba";
        switch (t) {
          case 0:
            this.hideInterface();
            return;
          case 1:
            a = "long";
            break;
          case 2:
            a = "short";
            break;
          case 3:
            a = "chars";
            break;
        }
        let s = this.constructErrorMessage(a, r);
        this.windowManager?.alert("${widgets.petpackage.alert.petname.title}", s, 0, (o, d) => o.dispose());
        break;
      }
      case RoomWidgetPetPackageUpdateEvent.OPEN_PET_PACKAGE_UPDATE_PET_IMAGE:
        if (e.objectId !== this._objectId) return;
        this._petPackageImage = e.image;
        this.showPetImage();
        break;
    }
  }, "onObjectUpdate");
  constructErrorMessage(e, t) {
    let r = `catalog.alert.petname.${e}`;
    let a = `${r}.additionalInfo`;
    this.localizations?.registerParameter(a, "additional_info", t ?? "");
    let s = this.localizations?.getLocalization(r) ?? "";
    let o = this.localizations?.getLocalization(a) ?? "";
    if ((t?.length ?? 0) > 0 && o.length > 0) {
      s = o;
    }
    return s;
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
    let e = this._petPackageImage != null ? "petpackage" : "petpackage_new";
    let t = this.assets?.getAssetByName(e);
    if (t?.content == null) return;
    this._window?.dispose();
    this._window = this.windowManager?.buildFromXML(t.content);
    this._window?.center();
    this._window?.header?.findChildByTag("close")?.addEventListener(WindowMouseEvent.CLICK, this.onWindowClose);
    this._window?.findChildByName("pick_name")?.addEventListener(WindowMouseEvent.CLICK, this.onMouseEvent);
    this._window?.findChildByName("cancel")?.addEventListener(WindowMouseEvent.CLICK, this.onMouseEvent);
    this._window?.addEventListener(WindowMouseEvent.CLICK, this.onMouseEvent);
    this.showPetImage();
  }
  showPetImage() {
    if (this._petPackageImage == null || this._window == null) return;
    let e = this._window.findChildByName("pet_image");
    if (e == null) return;
    e.bitmap?.dispose();
    e.bitmap = new BitmapData(e.width, e.height, true, 0);
    let t = new FlashPoint((e.width - this._petPackageImage.width) / 2, (e.height - this._petPackageImage.height) / 2);
    e.bitmap.copyPixels(this._petPackageImage, this._petPackageImage.rect, t);
  }
  onWindowClose = __name((e) => {
    if (e.type === WindowMouseEvent.CLICK) {
      this.hideInterface();
    }
  }, "onWindowClose");
  onMouseEvent = __name((e) => {
    switch (e.target?.name ?? "") {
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
    let e = this.getName();
    if (e == null || e.length < 1) {
      this.windowManager?.alert(
        "${widgets.petpackage.alert.petname.title}",
        "${catalog.alert.petname.short}",
        0,
        (t, r) => t.dispose(),
      );
      return;
    }
    this._openPetPackageRequested = true;
    this.messageListener?.processWidgetMessage(
      new RoomWidgetOpenPetPackageMessage(
        RoomWidgetOpenPetPackageMessage.WIDGET_MESSAGE_OPEN_PET_PACKAGE,
        this._objectId,
        e,
      ),
    );
  }
  getName() {
    return this._window?.findChildByName("input")?.text ?? null;
  }
};

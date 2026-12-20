var WardrobeSlot = class WardrobeSlot {
  static {
    __name(this, "WardrobeSlot");
  }
  _controller;
  _figure = null;
  _gender = null;
  _isEnabled = false;
  _view = null;
  _avatarImageWrapper = null;
  _slotId;
  _previewerDisposed = false;
  constructor(windowModel, controller, slotId, isEnabled, figure = null, gender = null) {
    this._controller = controller;
    this._slotId = slotId;
    this.createView(windowModel);
    this.update(figure, gender, isEnabled);
  }
  dispose() {
    this._controller = null;
    this._figure = null;
    this._gender = null;
    this._avatarImageWrapper = null;
    this._view?.dispose();
    this._view = null;
    this._previewerDisposed = true;
  }
  update(figure, gender, isEnabled) {
    if (arguments.length === 3) {
      this._figure = figure ?? null;
      this._gender = WardrobeSlot.normalizeGender(gender ?? null);
      this._isEnabled = isEnabled ?? false;
    }
    this.updateView();
  }
  updateView() {
    let controller = this._controller;
    if (controller == null || this._avatarImageWrapper == null) return;
    let image = null;
    let disposeImage = true;
    let boolean = controller.manager.getBoolean("zoom.enabled");
    if (this._figure != null && this._isEnabled) {
      let avatarImage = controller.manager.avatarRenderManager_.createAvatarImage(
        this.figure,
        boolean ? AvatarScaleType.LARGE : AvatarScaleType.SMALL,
        this.gender,
        this,
      );
      if (avatarImage != null) {
        avatarImage.setDirection(AvatarSetType.FULL, FigureDataView.PREVIEW_AVATAR_DIRECTION);
        image = avatarImage.getCroppedImage(AvatarSetType.FULL, boolean ? 0.5 : 1);
        avatarImage.dispose();
      }
    } else {
      let editorWardrobeEmptySlot = controller.manager.windowManager.assets.getAssetByName(
        "avatar_editor_wardrobe_empty_slot",
      );
      if (editorWardrobeEmptySlot?.content instanceof BitmapData) {
        image = editorWardrobeEmptySlot.content;
        disposeImage = false;
      }
    }
    if (image == null) return;
    this._avatarImageWrapper.bitmap?.dispose();
    this._avatarImageWrapper.bitmap = new BitmapData(
      this._avatarImageWrapper.width,
      this._avatarImageWrapper.height,
      true,
      0,
    );
    let offsetX = Math.floor((this._avatarImageWrapper.width - image.width) / 2);
    let offsetY = Math.floor((this._avatarImageWrapper.height - image.height) / 2);
    this._avatarImageWrapper.bitmap.draw(image, new FlashMatrix(1, 0, 0, 1, offsetX, offsetY));
    if (disposeImage) {
      image.dispose();
    }
    let setButton = this._view?.findChildByName("set_button");
    if (setButton != null) {
      setButton.visible = this._isEnabled;
    }
    let getButton = this._view?.findChildByName("get_button");
    if (getButton != null) {
      getButton.visible = this._isEnabled && this._figure != null;
    }
  }
  avatarImageReady(figure) {
    this.updateView();
  }
  get id() {
    return this._slotId;
  }
  get disposed() {
    return this._previewerDisposed;
  }
  get figure() {
    return this._figure ?? "";
  }
  get gender() {
    return this._gender ?? FigureData.MALE;
  }
  get view() {
    if (this._view == null) throw new Error("Wardrobe slot view is not available.");
    return this._view;
  }
  createView(windowModel) {
    this._view = windowModel.clone();
    this._view.procedure = this.eventHandler;
    this._view.visible = false;
    this._avatarImageWrapper = this._view.findChildByName("image");
  }
  eventHandler = __name((event, target) => {
    if (!(event.type !== WindowMouseEvent.CLICK || this._controller == null) && this._controller.verifyClubLevel())
      switch (target.name) {
        case "set_button":
          this._figure = this._controller.figureData.getFigureString();
          this._gender = this._controller.gender;
          this._controller.handler?.saveWardrobeOutfit(this._slotId, this);
          this.updateView();
          break;
        case "get_button":
        case "get_figure":
          if (this._figure != null) {
            this._controller.setNftOutfit(null);
            this._controller.loadAvatarInEditor(this._figure, this.gender, this._controller.clubMemberLevel);
          }
          break;
      }
  }, "eventHandler");
  static normalizeGender(gender) {
    switch (gender) {
      case FigureData.MALE:
      case "m":
      case "M":
        return FigureData.MALE;
      case FigureData.FEMALE:
      case "f":
      case "F":
        return FigureData.FEMALE;
      default:
        return gender;
    }
  }
};

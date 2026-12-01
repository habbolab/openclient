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
  constructor(e, t, r, a, s = null, o = null) {
    this._controller = t;
    this._slotId = r;
    this.createView(e);
    this.update(s, o, a);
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
  update(e, t, r) {
    if (arguments.length === 3) {
      this._figure = e ?? null;
      this._gender = WardrobeSlot.normalizeGender(t ?? null);
      this._isEnabled = r ?? false;
    }
    this.updateView();
  }
  updateView() {
    let e = this._controller;
    if (e == null || this._avatarImageWrapper == null) return;
    let t = null;
    let r = true;
    let a = e.manager.getBoolean("zoom.enabled");
    if (this._figure != null && this._isEnabled) {
      let f = e.manager.avatarRenderManager_.createAvatarImage(
        this.figure,
        a ? AvatarScaleType.LARGE : AvatarScaleType.SMALL,
        this.gender,
        this,
      );
      if (f != null) {
        f.setDirection(AvatarSetType.FULL, FigureDataView.PREVIEW_AVATAR_DIRECTION);
        t = f.getCroppedImage(AvatarSetType.FULL, a ? 0.5 : 1);
        f.dispose();
      }
    } else {
      let f = e.manager.windowManager.assets.getAssetByName("avatar_editor_wardrobe_empty_slot");
      if (f?.content instanceof BitmapData) {
        t = f.content;
        r = false;
      }
    }
    if (t == null) return;
    this._avatarImageWrapper.bitmap?.dispose();
    this._avatarImageWrapper.bitmap = new BitmapData(
      this._avatarImageWrapper.width,
      this._avatarImageWrapper.height,
      true,
      0,
    );
    let s = Math.floor((this._avatarImageWrapper.width - t.width) / 2);
    let o = Math.floor((this._avatarImageWrapper.height - t.height) / 2);
    this._avatarImageWrapper.bitmap.draw(t, new FlashMatrix(1, 0, 0, 1, s, o));
    if (r) {
      t.dispose();
    }
    let d = this._view?.findChildByName("set_button");
    if (d != null) {
      d.visible = this._isEnabled;
    }
    let c = this._view?.findChildByName("get_button");
    if (c != null) {
      c.visible = this._isEnabled && this._figure != null;
    }
  }
  avatarImageReady(e) {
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
  createView(e) {
    this._view = e.clone();
    this._view.procedure = this.eventHandler;
    this._view.visible = false;
    this._avatarImageWrapper = this._view.findChildByName("image");
  }
  eventHandler = __name((e, t) => {
    if (!(e.type !== WindowMouseEvent.CLICK || this._controller == null) && this._controller.verifyClubLevel())
      switch (t.name) {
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
  static normalizeGender(e) {
    switch (e) {
      case FigureData.MALE:
      case "m":
      case "M":
        return FigureData.MALE;
      case FigureData.FEMALE:
      case "f":
      case "F":
        return FigureData.FEMALE;
      default:
        return e;
    }
  }
};

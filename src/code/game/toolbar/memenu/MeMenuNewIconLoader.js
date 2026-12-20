var MeMenuNewIconLoader = class {
  static {
    __name(this, "MeMenuNewIconLoader");
  }
  _toolbar;
  _lastFigure = "";
  _cachedFaceBitmap = null;
  _userObjectEvent;
  _figureUpdateEvent;
  constructor(toolbar) {
    this._toolbar = toolbar;
    this._userObjectEvent = new UserObjectEvent(this.onUserObject);
    this._figureUpdateEvent = new FigureUpdateEvent(this.onFigureUpdate);
    this.communicationManager.addHabboConnectionMessageEvent(this._userObjectEvent);
    this.communicationManager.addHabboConnectionMessageEvent(this._figureUpdateEvent);
    this.setMeMenuToolbarIcon();
  }
  get disposed() {
    return this._toolbar == null;
  }
  avatarImageReady(figure) {
    this._lastFigure = "";
    this.setMeMenuToolbarIcon();
  }
  dispose() {
    if (!this.disposed) {
      if (this._userObjectEvent != null) {
        this.communicationManager.removeHabboConnectionMessageEvent(this._userObjectEvent);
        this._userObjectEvent = null;
      }
      if (this._figureUpdateEvent != null) {
        this.communicationManager.removeHabboConnectionMessageEvent(this._figureUpdateEvent);
        this._figureUpdateEvent = null;
      }
      this._cachedFaceBitmap?.dispose();
      this._cachedFaceBitmap = null;
      this._toolbar = null;
    }
  }
  get toolbar() {
    if (this._toolbar == null) throw new Error("Toolbar is not available.");
    return this._toolbar;
  }
  get communicationManager() {
    return this.toolbar.communicationManager;
  }
  setMeMenuToolbarIcon(newFigure = null) {
    let faceBitmap = null;
    if (this.toolbar.avatarRenderManager_ != null) {
      let figure = newFigure ?? this.toolbar.sessionDataManager?.figure ?? "";
      if (figure !== this._lastFigure) {
        let gender = this.toolbar.sessionDataManager?.gender ?? "";
        let avatarImage = this.toolbar.avatarRenderManager_.createAvatarImage(
          figure,
          AvatarScaleType.LARGE,
          gender,
          this,
        );
        if (avatarImage != null && !avatarImage.isPlaceholder()) {
          faceBitmap = HabboFaceFocuser.focusUserFace(avatarImage, AvatarSetType.FULL, 3, 1);
          avatarImage.dispose();
        }
        this._lastFigure = figure;
        this._cachedFaceBitmap?.dispose();
        this._cachedFaceBitmap = faceBitmap;
      } else faceBitmap = this._cachedFaceBitmap;
    }
    if (faceBitmap != null) {
      faceBitmap = HabboFaceFocuser.cutCircleFromBitmap(faceBitmap, 20);
    }
    this.toolbar.setIconBitmap(HabboToolbarIconEnum.MEMENU, faceBitmap);
  }
  onUserObject = __name((event) => {
    this.setMeMenuToolbarIcon(event.getParser().figure);
  }, "onUserObject");
  onFigureUpdate = __name((event) => {
    if (!this.disposed) {
      this.setMeMenuToolbarIcon(event.figure);
    }
  }, "onFigureUpdate");
};

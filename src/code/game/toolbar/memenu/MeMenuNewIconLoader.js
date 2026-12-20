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
  avatarImageReady(e) {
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
  setMeMenuToolbarIcon(e = null) {
    let t = null;
    if (this.toolbar.avatarRenderManager_ != null) {
      let r = e ?? this.toolbar.sessionDataManager?.figure ?? "";
      if (r !== this._lastFigure) {
        let gender = this.toolbar.sessionDataManager?.gender ?? "";
        let avatarImage = this.toolbar.avatarRenderManager_.createAvatarImage(r, AvatarScaleType.LARGE, gender, this);
        if (avatarImage != null && !avatarImage.isPlaceholder()) {
          t = HabboFaceFocuser.focusUserFace(avatarImage, AvatarSetType.FULL, 3, 1);
          avatarImage.dispose();
        }
        this._lastFigure = r;
        this._cachedFaceBitmap?.dispose();
        this._cachedFaceBitmap = t;
      } else t = this._cachedFaceBitmap;
    }
    if (t != null) {
      t = HabboFaceFocuser.cutCircleFromBitmap(t, 20);
    }
    this.toolbar.setIconBitmap(HabboToolbarIconEnum.MEMENU, t);
  }
  onUserObject = __name((e) => {
    this.setMeMenuToolbarIcon(e.getParser().figure);
  }, "onUserObject");
  onFigureUpdate = __name((e) => {
    if (!this.disposed) {
      this.setMeMenuToolbarIcon(e.figure);
    }
  }, "onFigureUpdate");
};

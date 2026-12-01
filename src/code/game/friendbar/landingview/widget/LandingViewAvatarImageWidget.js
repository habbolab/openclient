var LandingViewAvatarImageWidget = class {
  constructor(e) {
    this._landingView = e;
  }
  static {
    __name(this, "AvatarImageWidget");
  }
  _hostWidgetWindow = null;
  _userObjectEvent = null;
  _userChangeMessageEvent = null;
  get container() {
    return this._hostWidgetWindow;
  }
  get disposed() {
    return this._landingView == null;
  }
  dispose() {
    if (this._userObjectEvent != null) {
      this._landingView?.communicationManager?.removeHabboConnectionMessageEvent(this._userObjectEvent);
    }
    if (this._userChangeMessageEvent != null) {
      this._landingView?.communicationManager?.removeHabboConnectionMessageEvent(this._userChangeMessageEvent);
    }
    this._userObjectEvent = null;
    this._userChangeMessageEvent = null;
    this._hostWidgetWindow = null;
    this._landingView = null;
  }
  initialize() {
    this._hostWidgetWindow = this._landingView?.getXmlWindow("avatar_image");
    this._userObjectEvent = new UserObjectEvent((e) => {
      this.onUserObject(e);
    });
    this._userChangeMessageEvent = new UserChangeMessageEvent((e) => {
      this.onUserChange(e);
    });
    this._landingView?.communicationManager?.addHabboConnectionMessageEvent(this._userObjectEvent);
    this._landingView?.communicationManager?.addHabboConnectionMessageEvent(this._userChangeMessageEvent);
  }
  refresh() {
    this.refreshAvatarInfo();
  }
  onUserObject(e) {
    this.refreshAvatarInfo(e.getParser()?.figure ?? null);
  }
  onUserChange(e) {
    if (e.id === -1) {
      this.refreshAvatarInfo(e.figure);
    }
  }
  refreshAvatarInfo(e = null) {
    e ??= this._landingView?.sessionDataManager?.figure ?? null;
    let t = this._hostWidgetWindow?.widget;
    if (t != null && e != null) {
      t.figure = e;
    }
  }
};

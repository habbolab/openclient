var LandingViewAvatarImageWidget = class {
  constructor(landingView) {
    this._landingView = landingView;
    this._userObjectEvent = new UserObjectEvent((t) => {
      this.onUserObject(t);
    });
    this._userChangeMessageEvent = new UserChangeMessageEvent((t) => {
      this.onUserChange(t);
    });
    this._figureUpdateEvent = new FigureUpdateEvent((t) => {
      this.refreshAvatarInfo(t.figure);
    });
    this._landingView?.communicationManager?.addHabboConnectionMessageEvent(this._userObjectEvent);
    this._landingView?.communicationManager?.addHabboConnectionMessageEvent(this._userChangeMessageEvent);
    this._landingView?.communicationManager?.addHabboConnectionMessageEvent(this._figureUpdateEvent);
    this._landingView?.avatarEditor?.events.addEventListener?.(
      AvatarUpdateEvent.AVATAR_FIGURE_UPDATED,
      this._r79016bc6f47884,
    );
  }
  static {
    __name(this, "AvatarImageWidget");
  }
  _hostWidgetWindow = null;
  _userObjectEvent = null;
  _userChangeMessageEvent = null;
  _figureUpdateEvent = null;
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
    if (this._figureUpdateEvent != null) {
      this._landingView?.communicationManager?.removeHabboConnectionMessageEvent(this._figureUpdateEvent);
    }
    this._userObjectEvent = null;
    this._userChangeMessageEvent = null;
    this._figureUpdateEvent = null;
    this._landingView?.avatarEditor?.events.removeEventListener?.(
      AvatarUpdateEvent.AVATAR_FIGURE_UPDATED,
      this._r79016bc6f47884,
    );
    this._hostWidgetWindow = null;
    this._landingView = null;
  }
  initialize() {
    this._hostWidgetWindow = this._landingView?.getXmlWindow("avatar_image");
  }
  refresh() {
    this.refreshAvatarInfo();
  }
  onUserObject(event) {
    this.refreshAvatarInfo(event.getParser()?.figure ?? null);
  }
  onUserChange(event) {
    if (event.id === -1) {
      this.refreshAvatarInfo(event.figure);
    }
  }
  _r79016bc6f47884 = __name((e) => {
    this.refreshAvatarInfo(e.figure);
  }, "_r79016bc6f47884");
  refreshAvatarInfo(e = null) {
    e ??= this._landingView?.sessionDataManager?.figure ?? null;
    let widget = this._hostWidgetWindow?.widget;
    if (widget != null && e != null) {
      widget.figure = e;
    }
  }
};

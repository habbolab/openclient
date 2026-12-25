var LandingViewAvatarImageWidget = class {
  constructor(landingView) {
    this._landingView = landingView;
    this._userObjectEvent = new UserObjectEvent((event) => {
      this.onUserObject(event);
    });
    this._userChangeMessageEvent = new UserChangeMessageEvent((event) => {
      this.onUserChange(event);
    });
    this._figureUpdateEvent = new FigureUpdateEvent((event) => {
      this.refreshAvatarInfo(event.figure);
    });
    this._landingView?.communicationManager?.addHabboConnectionMessageEvent(this._userObjectEvent);
    this._landingView?.communicationManager?.addHabboConnectionMessageEvent(this._userChangeMessageEvent);
    this._landingView?.communicationManager?.addHabboConnectionMessageEvent(this._figureUpdateEvent);
    this._landingView?.avatarEditor?.events.addEventListener?.(
      AvatarUpdateEvent.AVATAR_FIGURE_UPDATED,
      this.onAvatarFigureUpdated,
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
      this.onAvatarFigureUpdated,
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
  onAvatarFigureUpdated = __name((event) => {
    this.refreshAvatarInfo(event.figure);
  }, "onAvatarFigureUpdated");
  refreshAvatarInfo(figure = null) {
    figure ??= this._landingView?.sessionDataManager?.figure ?? null;
    let widget = this._hostWidgetWindow?.widget;
    if (widget != null && figure != null) {
      widget.figure = figure;
    }
  }
};

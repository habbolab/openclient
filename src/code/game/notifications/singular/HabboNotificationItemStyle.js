var HabboNotificationItemStyle = class {
  static {
    __name(this, "HabboNotificationItemStyle");
  }
  _icon = null;
  _disposeIcon;
  _iconSrc;
  _internalLink = null;
  _iconAssetUri;
  _customLayout = null;
  _customView = null;
  _extraData;
  _styleName;
  constructor(e, t, r, a, s, o, d) {
    this._iconAssetUri = r;
    if (e != null && r == null) {
      this._icon = e.getValue("icon") ?? null;
      this._internalLink = e.getValue("internallink") ?? null;
      this._customLayout = e.getValue("customlayout") ?? null;
      this._customView = e.getValue("customview") ?? null;
    }
    if (t != null) {
      this._icon = t;
      this._disposeIcon = a;
    } else {
      this._disposeIcon = false;
    }
    this._iconSrc = s;
    this._extraData = o;
    this._styleName = d;
  }
  dispose() {
    if (this._disposeIcon && this._icon != null) {
      this._icon.dispose();
      this._icon = null;
    }
  }
  get icon() {
    return this._icon;
  }
  get internalLink() {
    return this._internalLink;
  }
  set internalLink(e) {
    this._internalLink = e;
  }
  get iconSrc() {
    return this._iconSrc;
  }
  get iconAssetUri() {
    return this._iconAssetUri;
  }
  get customLayout() {
    return this._customLayout;
  }
  get customView() {
    return this._customView;
  }
  get extraData() {
    return this._extraData;
  }
  get styleName() {
    return this._styleName;
  }
};

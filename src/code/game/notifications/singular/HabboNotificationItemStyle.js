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
  constructor(map, icon, iconAssetUri, disposeIcon, iconSrc, extraData, styleName) {
    this._iconAssetUri = iconAssetUri;
    if (map != null && iconAssetUri == null) {
      this._icon = map.getValue("icon") ?? null;
      this._internalLink = map.getValue("internallink") ?? null;
      this._customLayout = map.getValue("customlayout") ?? null;
      this._customView = map.getValue("customview") ?? null;
    }
    if (icon != null) {
      this._icon = icon;
      this._disposeIcon = disposeIcon;
    } else {
      this._disposeIcon = false;
    }
    this._iconSrc = iconSrc;
    this._extraData = extraData;
    this._styleName = styleName;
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
  set internalLink(internalLink) {
    this._internalLink = internalLink;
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

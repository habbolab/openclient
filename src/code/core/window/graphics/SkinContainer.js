var SkinContainer = class SkinContainer {
  static {
    __name(this, "SkinContainer");
  }
  static MAX_STYLE_COUNT = 100;
  static statesByRenderPriority = null;
  _disposed = false;
  _skinRenderersByType = new Map();
  _defaultAttributesByType = new Map();
  _windowLayoutsByType = new Map();
  _intentsByType = new Map();
  get disposed() {
    return this._disposed;
  }
  constructor() {
    if (SkinContainer.statesByRenderPriority == null) {
      SkinContainer.statesByRenderPriority = [
        WindowState.WINDOW_STATE_LOCKED,
        WindowState.WINDOW_STATE_DISABLED,
        WindowState.WINDOW_STATE_PRESSED,
        WindowState.WINDOW_STATE_SELECTED,
        WindowState.WINDOW_STATE_HOVERING,
        WindowState.WINDOW_STATE_FOCUSED,
        WindowState.WINDOW_STATE_ACTIVE,
        WindowState.WINDOW_STATE_DEFAULT,
      ];
    }
  }
  dispose() {
    this._skinRenderersByType.clear();
    this._defaultAttributesByType.clear();
    this._windowLayoutsByType.clear();
    this._intentsByType.clear();
    this._disposed = true;
  }
  addSkinRenderer(e, t, r, skinRenderer, s, defaultAttStruct) {
    let d = this._skinRenderersByType.get(e) ?? this.createStyleArray();
    let c = this._defaultAttributesByType.get(e) ?? this.createStyleArray();
    let f = this._windowLayoutsByType.get(e) ?? this.createStyleArray();
    let l = this._intentsByType.get(e) ?? this.createStyleArray();
    d[t] = skinRenderer;
    c[t] = defaultAttStruct;
    f[t] = s;
    l[t] = r.length > 0 ? r : t.toString();
    this._skinRenderersByType.set(e, d);
    this._defaultAttributesByType.set(e, c);
    this._windowLayoutsByType.set(e, f);
    this._intentsByType.set(e, l);
  }
  getSkinRendererByTypeAndStyle(e, t) {
    let r = this._skinRenderersByType.get(e) ?? null;
    return r == null
      ? null
      : (r[t] ?? (t !== WindowStyle.WINDOW_STYLE_DEFAULT ? (r[WindowStyle.WINDOW_STYLE_DEFAULT] ?? null) : null));
  }
  skinRendererExists(e, t) {
    let r = this._skinRenderersByType.get(e) ?? null;
    return r != null && r[t] != null;
  }
  getDefaultAttributesByTypeAndStyle(e, t) {
    let r = this._defaultAttributesByType.get(e) ?? null;
    return r == null
      ? null
      : (r[t] ?? (t !== WindowStyle.WINDOW_STYLE_DEFAULT ? (r[WindowStyle.WINDOW_STYLE_DEFAULT] ?? null) : null));
  }
  getWindowLayoutByTypeAndStyle(e, t) {
    let r = this._windowLayoutsByType.get(e) ?? null;
    return r == null ? null : (r[t] ?? r[0] ?? null);
  }
  getIntentByTypeAndStyle(e, t) {
    return (this._intentsByType.get(e) ?? null)?.[t] ?? null;
  }
  getTheActualState(e, t, r) {
    let skinRendererByTypeAndStyle = this.getSkinRendererByTypeAndStyle(e, t);
    if (skinRendererByTypeAndStyle == null || SkinContainer.statesByRenderPriority == null) return 0;
    for (let s of SkinContainer.statesByRenderPriority)
      if ((r & s) === s && skinRendererByTypeAndStyle.isStateDrawable(s)) return s;
    return 0;
  }
  createStyleArray() {
    return new Array(SkinContainer.MAX_STYLE_COUNT).fill(null);
  }
};

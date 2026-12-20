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
  addSkinRenderer(type, style, intent, skinRenderer, windowLayout, defaultAttStruct) {
    let skinRenderers = this._skinRenderersByType.get(type) ?? this.createStyleArray();
    let defaultAttributes = this._defaultAttributesByType.get(type) ?? this.createStyleArray();
    let windowLayouts = this._windowLayoutsByType.get(type) ?? this.createStyleArray();
    let intents = this._intentsByType.get(type) ?? this.createStyleArray();
    skinRenderers[style] = skinRenderer;
    defaultAttributes[style] = defaultAttStruct;
    windowLayouts[style] = windowLayout;
    intents[style] = intent.length > 0 ? intent : style.toString();
    this._skinRenderersByType.set(type, skinRenderers);
    this._defaultAttributesByType.set(type, defaultAttributes);
    this._windowLayoutsByType.set(type, windowLayouts);
    this._intentsByType.set(type, intents);
  }
  getSkinRendererByTypeAndStyle(type, style) {
    let byStyle = this._skinRenderersByType.get(type) ?? null;
    return byStyle == null
      ? null
      : (byStyle[style] ??
          (style !== WindowStyle.WINDOW_STYLE_DEFAULT ? (byStyle[WindowStyle.WINDOW_STYLE_DEFAULT] ?? null) : null));
  }
  skinRendererExists(type, style) {
    let byStyle = this._skinRenderersByType.get(type) ?? null;
    return byStyle != null && byStyle[style] != null;
  }
  getDefaultAttributesByTypeAndStyle(type, style) {
    let byStyle = this._defaultAttributesByType.get(type) ?? null;
    return byStyle == null
      ? null
      : (byStyle[style] ??
          (style !== WindowStyle.WINDOW_STYLE_DEFAULT ? (byStyle[WindowStyle.WINDOW_STYLE_DEFAULT] ?? null) : null));
  }
  getWindowLayoutByTypeAndStyle(type, style) {
    let byStyle = this._windowLayoutsByType.get(type) ?? null;
    return byStyle == null ? null : (byStyle[style] ?? byStyle[0] ?? null);
  }
  getIntentByTypeAndStyle(type, style) {
    return (this._intentsByType.get(type) ?? null)?.[style] ?? null;
  }
  getTheActualState(type, style, state) {
    let skinRendererByTypeAndStyle = this.getSkinRendererByTypeAndStyle(type, style);
    if (skinRendererByTypeAndStyle == null || SkinContainer.statesByRenderPriority == null) return 0;
    for (let candidate of SkinContainer.statesByRenderPriority)
      if ((state & candidate) === candidate && skinRendererByTypeAndStyle.isStateDrawable(candidate)) return candidate;
    return 0;
  }
  createStyleArray() {
    return new Array(SkinContainer.MAX_STYLE_COUNT).fill(null);
  }
};

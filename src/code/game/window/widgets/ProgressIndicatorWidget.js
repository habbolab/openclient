var ProgressIndicatorWidget = class ProgressIndicatorWidget {
  constructor(widgetWindow, windowManager) {
    this._widgetWindow = widgetWindow;
    this._windowManager = windowManager;
    this._widgetRoot = this._windowManager?.buildFromXML(
      this._windowManager.assets.getAssetByName("progress_indicator_xml")?.content,
    );
    this._widgetWindow?.setParamFlag(WindowParam.WINDOW_PARAM_RESIZE_TO_ACCOMMODATE_CHILDREN);
    if (this._widgetWindow != null) {
      this._widgetWindow.rootWindow = this._widgetRoot;
    }
  }
  static {
    __name(this, "ProgressIndicatorWidget");
  }
  static TYPE = "progress_indicator";
  static STYLE_KEY = `${ProgressIndicatorWidget.TYPE}:style`;
  static SIZE_KEY = `${ProgressIndicatorWidget.TYPE}:size`;
  static POSITION_KEY = `${ProgressIndicatorWidget.TYPE}:position`;
  static MODE_KEY = `${ProgressIndicatorWidget.TYPE}:mode`;
  static STYLE_DEFAULT = new PropertyStruct(
    ProgressIndicatorWidget.STYLE_KEY,
    ProgressIndicatorStyle.FLAT,
    PropertyStruct.STRING,
    false,
    ProgressIndicatorStyle.ALL,
  );
  static SIZE_DEFAULT = new PropertyStruct(ProgressIndicatorWidget.SIZE_KEY, 1, PropertyStruct.UINT);
  static POSITION_DEFAULT = new PropertyStruct(ProgressIndicatorWidget.POSITION_KEY, 0, PropertyStruct.UINT);
  static MODE_DEFAULT = new PropertyStruct(
    ProgressIndicatorWidget.MODE_KEY,
    ProgressIndicatorMode.POSITION,
    PropertyStruct.STRING,
    false,
    ProgressIndicatorMode.ALL,
  );
  static MAXIMUM_SIZE = 1e3;
  _disposed = false;
  _widgetRoot = null;
  _position = Number(ProgressIndicatorWidget.POSITION_DEFAULT.value);
  _style = String(ProgressIndicatorWidget.STYLE_DEFAULT.value);
  _mode = String(ProgressIndicatorWidget.MODE_DEFAULT.value);
  dispose() {
    if (!this._disposed) {
      this._widgetRoot?.dispose();
      this._widgetRoot = null;
      if (this._widgetWindow != null) {
        this._widgetWindow.rootWindow = null;
        this._widgetWindow = null;
      }
      this._windowManager = null;
      this._disposed = true;
    }
  }
  get disposed() {
    return this._disposed;
  }
  get iterator() {
    return EmptyIterator.INSTANCE;
  }
  get properties() {
    return this._disposed
      ? []
      : [
          ProgressIndicatorWidget.STYLE_DEFAULT.withValue(this._style),
          ProgressIndicatorWidget.SIZE_DEFAULT.withValue(this.size),
          ProgressIndicatorWidget.POSITION_DEFAULT.withValue(this._position),
          ProgressIndicatorWidget.MODE_DEFAULT.withValue(this._mode),
        ];
  }
  set properties(e) {
    if (!this._disposed)
      for (let t of e)
        switch (t.key) {
          case ProgressIndicatorWidget.STYLE_KEY:
            this.style = String(t.value);
            break;
          case ProgressIndicatorWidget.SIZE_KEY:
            this.size = Number(t.value);
            break;
          case ProgressIndicatorWidget.POSITION_KEY:
            this.position = Number(t.value);
            break;
          case ProgressIndicatorWidget.MODE_KEY:
            this.mode = String(t.value);
            break;
        }
  }
  get style() {
    return this._style;
  }
  set style(style) {
    this._style = style;
    this.refresh();
  }
  get size() {
    return this._widgetRoot?.numListItems ?? 0;
  }
  set size(e) {
    let t = Math.min(Math.max(Math.trunc(e), 1), ProgressIndicatorWidget.MAXIMUM_SIZE);
    if (!(t === this.size || this._widgetRoot == null)) {
      for (; t < this.size;) this._widgetRoot.removeListItemAt(this.size - 1);
      for (; t > this.size;) {
        let r = this._widgetRoot.getListItemAt(0);
        if (r == null) break;
        this._widgetRoot.addListItem(r.clone());
      }
      this.refresh();
    }
  }
  get position() {
    return this._position;
  }
  set position(e) {
    this._position = Math.max(0, Math.trunc(e));
    this.refresh();
  }
  get mode() {
    return this._mode;
  }
  set mode(mode) {
    this._mode = mode;
    this.refresh();
  }
  refresh() {
    if (this._widgetRoot != null)
      for (let i = 0; i < this.size; i++) {
        let t = this._widgetRoot.getListItemAt(i);
        if (t == null) continue;
        let r = false;
        switch (this._mode) {
          case ProgressIndicatorMode.POSITION:
            r = i + 1 === this._position;
            break;
          case ProgressIndicatorMode.PROGRESS:
            r = i < this._position;
            break;
        }
        t.assetUri = `progress_disk_${this._style}${r ? "_on" : "_off"}`;
        let bitmapData = t.bitmapData;
        if (bitmapData != null) {
          t.width = bitmapData.width;
          t.height = bitmapData.height;
          this._widgetRoot.height = bitmapData.height;
        }
      }
  }
};

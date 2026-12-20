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
  set properties(properties) {
    if (!this._disposed)
      for (let property of properties)
        switch (property.key) {
          case ProgressIndicatorWidget.STYLE_KEY:
            this.style = String(property.value);
            break;
          case ProgressIndicatorWidget.SIZE_KEY:
            this.size = Number(property.value);
            break;
          case ProgressIndicatorWidget.POSITION_KEY:
            this.position = Number(property.value);
            break;
          case ProgressIndicatorWidget.MODE_KEY:
            this.mode = String(property.value);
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
  set size(size) {
    let newSize = Math.min(Math.max(Math.trunc(size), 1), ProgressIndicatorWidget.MAXIMUM_SIZE);
    if (!(newSize === this.size || this._widgetRoot == null)) {
      for (; newSize < this.size;) this._widgetRoot.removeListItemAt(this.size - 1);
      for (; newSize > this.size;) {
        let templateItem = this._widgetRoot.getListItemAt(0);
        if (templateItem == null) break;
        this._widgetRoot.addListItem(templateItem.clone());
      }
      this.refresh();
    }
  }
  get position() {
    return this._position;
  }
  set position(position) {
    this._position = Math.max(0, Math.trunc(position));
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
        let listItem = this._widgetRoot.getListItemAt(i);
        if (listItem == null) continue;
        let active = false;
        switch (this._mode) {
          case ProgressIndicatorMode.POSITION:
            active = i + 1 === this._position;
            break;
          case ProgressIndicatorMode.PROGRESS:
            active = i < this._position;
            break;
        }
        listItem.assetUri = `progress_disk_${this._style}${active ? "_on" : "_off"}`;
        let bitmapData = listItem.bitmapData;
        if (bitmapData != null) {
          listItem.width = bitmapData.width;
          listItem.height = bitmapData.height;
          this._widgetRoot.height = bitmapData.height;
        }
      }
  }
};

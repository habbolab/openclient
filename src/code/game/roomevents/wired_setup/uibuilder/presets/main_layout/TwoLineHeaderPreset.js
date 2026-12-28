var TwoLineHeaderPreset = class extends HeaderPreset {
  static {
    __name(this, "TwoLineHeaderPreset");
  }
  _topText;
  _nameText;
  constructor(roomEvents, presetManager, presetWiredStyle) {
    super(roomEvents, presetManager, presetWiredStyle);
  }
  setupPreset(
    name,
    holder,
    buttonMode,
    onApplySnapshot,
    onViewInMenu,
    onViewLogs,
    onOpenApiDocs,
    sourceTypeSelectorParam = null,
  ) {
    super.setupPreset(
      name,
      holder,
      buttonMode,
      onApplySnapshot,
      onViewInMenu,
      onViewLogs,
      onOpenApiDocs,
      sourceTypeSelectorParam,
    );
  }
  createTopHeaderElement_(name, unused) {
    let parts = this.splitTitle(name);
    let textParam = new TextParam(TextParam.MODE_MULTILINE, true);
    let holidays = this._presetWiredStyle.name === IlluminaWiredStyle.NAME_HOLIDAYS;
    textParam.fontSize = 11;
    if (holidays) {
      textParam.textColor = 16767889;
    }
    this._topText = this._presetManager.createText(parts[0], textParam);
    textParam = new TextParam(TextParam.MODE_MULTILINE, true);
    textParam.fontSize = this._presetWiredStyle.headerNameFontSize;
    textParam.textColor = holidays
      ? 12838907
      : (IlluminaWiredStyle.palette(this._presetWiredStyle.name)?.title ?? 4802889);
    this._nameText = this._presetManager.createText(parts[1], textParam);
    let simpleListView = this._presetManager.createSimpleListView(true, [
      this._presetManager.createSpacing(true, 3),
      this._topText,
      this._nameText,
    ]);
    simpleListView.spacing = -2;
    simpleListView.window.x = 3;
    return simpleListView;
  }
  splitTitle(name) {
    let parts = name.split(":", 2);
    for (; parts.length < 2;) parts.push("");
    for (; parts[1].indexOf(" ") === 0;) parts[1] = parts[1].substring(1);
    parts[0] = parts[0].toUpperCase();
    return parts;
  }
  get textWidth_() {
    return Math.max(this._topText.window.textWidth, this._nameText.window.textWidth);
  }
  getTextBounds(bounds) {
    let window = this._topText.window;
    let window2 = this._nameText.window;
    window.getGlobalRectangle(bounds);
    bounds.width = Math.ceil(this.textWidth_) + 4;
    bounds.height = window2.y + window2.height - window.y;
  }
  updateName(name) {
    let parts = this.splitTitle(name);
    this._topText.text = parts[0];
    this._nameText.text = parts[1];
    this.resizeToWidth(this._width);
  }
  dispose() {
    super.dispose();
    this._topText = null;
    this._nameText = null;
  }
};

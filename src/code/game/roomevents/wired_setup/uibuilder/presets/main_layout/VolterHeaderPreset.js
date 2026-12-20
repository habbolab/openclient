var VolterHeaderPreset = class extends HeaderPreset {
  static {
    __name(this, "VolterHeaderPreset");
  }
  _titleText;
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
  createTopHeaderElement_(title, holder) {
    let textParam = new TextParam(TextParam.MODE_MULTILINE, true);
    textParam.fontSize = this._presetWiredStyle.headerNameFontSize;
    this._titleText = this._presetManager.createText(title, textParam);
    return this._presetManager.createSimpleListView(false, [
      this._presetManager.createBitmapWrapperPreset(`wired_type_icons_icon_${holder.getKey()}`),
      this._titleText,
    ]);
  }
  updateName(title) {
    this._titleText.text = title;
    this.resizeToWidth(this._width);
  }
  dispose() {
    super.dispose();
    this._titleText = null;
  }
};

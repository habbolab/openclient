var PlaceholderNameSection = class extends AbstractSectionPreset {
  static {
    __name(this, "PlaceholderNameSection");
  }
  _name;
  _preview;
  _list;
  _placeholderPrefix = "";
  constructor(roomEvents, presetManager, wiredStyle) {
    super(roomEvents, presetManager, wiredStyle);
  }
  setupPreset(title, placeholderPrefix) {
    this._placeholderPrefix = placeholderPrefix;
    this._name = this._presetManager.createTextInput(new TextInputParam("", 32, null, -1, "a-zA-Z_0-9 "));
    this._preview = this._presetManager.createHtml(
      this.l("texts.placeholder_preview").replace(
        "#ffffaa",
        RoomEventsUtil.uintToHexColor(this._presetWiredStyle.yellowTextColor),
      ),
      new HtmlTextParam(TextParam.MODE_MULTILINE, true, 2),
    );
    this._list = this._presetManager.createSimpleListView(true, [
      this._name,
      this._preview.staticHeight(this._preview.fontSize * 3),
    ]);
    this._name.addListener(this.onPlaceholderChange);
    this.initializeSection(title, this._list);
  }
  onPlaceholderChange = __name((input) => {
    let text = this._name.text;
    let normalizedName = input.split(" ").join("_").toLowerCase();
    if (text !== normalizedName) {
      this._name.text = normalizedName;
    }
    let previewText = this._roomEvents.localization
      .getLocalizationWithParams(
        "wiredfurni.params.texts.placeholder_preview",
        "",
        "placeholder",
        `${this._placeholderPrefix}(${normalizedName.toLowerCase()})`,
      )
      .replace("#ffffaa", RoomEventsUtil.uintToHexColor(this._presetWiredStyle.yellowTextColor));
    this._preview.text = previewText;
  }, "onPlaceholderChange");
  set placeholderName(placeholderName) {
    this._name.text = placeholderName;
    this.onPlaceholderChange(placeholderName);
  }
  get placeholderName() {
    return this._name.text.split(" ").join("_").toLowerCase();
  }
  dispose() {
    if (!this.disposed) {
      super.dispose();
      this._list = null;
      this._name = null;
      this._preview = null;
      this._placeholderPrefix = null;
    }
  }
};

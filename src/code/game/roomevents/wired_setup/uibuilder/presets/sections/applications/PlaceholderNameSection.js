var PlaceholderNameSection = class extends AbstractSectionPreset {
  static {
    __name(this, "PlaceholderNameSection");
  }
  _name;
  _preview;
  _list;
  _placeholderPrefix = "";
  constructor(e, t, r) {
    super(e, t, r);
  }
  setupPreset(e, placeholderPrefix) {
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
    this.initializeSection(e, this._list);
  }
  onPlaceholderChange = __name((e) => {
    let text = this._name.text;
    let r = e.split(" ").join("_").toLowerCase();
    if (text !== r) {
      this._name.text = r;
    }
    let a = this._roomEvents.localization
      .getLocalizationWithParams(
        "wiredfurni.params.texts.placeholder_preview",
        "",
        "placeholder",
        `${this._placeholderPrefix}(${r.toLowerCase()})`,
      )
      .replace("#ffffaa", RoomEventsUtil.uintToHexColor(this._presetWiredStyle.yellowTextColor));
    this._preview.text = a;
  }, "onPlaceholderChange");
  set placeholderName(e) {
    this._name.text = e;
    this.onPlaceholderChange(e);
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

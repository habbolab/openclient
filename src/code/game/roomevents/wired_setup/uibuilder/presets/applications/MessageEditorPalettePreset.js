var MessageEditorPalettePreset = class MessageEditorPalettePreset extends WiredUIPreset {
  static {
    __name(this, "MessageEditorPalettePreset");
  }
  static COLOR_OPTIONS = [
    ["red", 9115929, 10239036, "${wiredfurni.params.message_editor.color.red.tooltip}"],
    ["orange", 10238720, 11229215, "${wiredfurni.params.message_editor.color.orange.tooltip}"],
    ["yellow", 7297792, 8746022, "${wiredfurni.params.message_editor.color.yellow.tooltip}"],
    ["green", 32768, 2528038, "${wiredfurni.params.message_editor.color.green.tooltip}"],
    ["cyan", 32639, 2527890, "${wiredfurni.params.message_editor.color.cyan.tooltip}"],
    ["blue", 19609, 2516904, "${wiredfurni.params.message_editor.color.blue.tooltip}"],
    ["purple", 4980812, 6760039, "${wiredfurni.params.message_editor.color.purple.tooltip}"],
    ["pink", 10228827, 11220852, "${wiredfurni.params.message_editor.color.pink.tooltip}"],
  ];
  _container;
  _onColorSelected;
  _onHoverChanged;
  _swatches = [];
  _swatchHovered = false;
  constructor(userDefinedRoomEvents, presetManager, wiredStyle) {
    super(userDefinedRoomEvents, presetManager, wiredStyle);
  }
  setupPreset(onColorSelected, onHoverChanged) {
    this._onColorSelected = onColorSelected;
    this._onHoverChanged = onHoverChanged;
    this._container = this._presetWiredStyle.createMessageEditorPalette();
    this._container.enableLookupCache();
    this._container.visible = false;
    let swatchTemplate = this.swatchList.removeListItem(this.swatchList.findChildByName("swatch_template"));
    for (let colorOption of MessageEditorPalettePreset.COLOR_OPTIONS) {
      let messageEditorColorSwatchView = new MessageEditorColorSwatchView(
        swatchTemplate.clone(),
        ...colorOption,
        (tagName, rgb) => this.onSwatchSelected(tagName, rgb),
        (event) => this.onSwatchHoverChanged(event),
      );
      this._swatches.push(messageEditorColorSwatchView);
      this.swatchList.addListItem(messageEditorColorSwatchView.window);
    }
    swatchTemplate.dispose();
  }
  toggle() {
    this.visible = !this.visible;
  }
  hide() {
    this.onSwatchHoverChanged(false);
    this.visible = false;
  }
  get isOpen() {
    return this.visible;
  }
  onSwatchSelected(tagName, rgb) {
    this.hide();
    this._onColorSelected(tagName, rgb);
  }
  onSwatchHoverChanged(swatchHovered) {
    if (this._swatchHovered !== swatchHovered) {
      this._swatchHovered = swatchHovered;
      this._onHoverChanged(swatchHovered);
    }
  }
  get window() {
    return this._container;
  }
  dispose() {
    if (!this.disposed) {
      this.hide();
      for (let swatch of this._swatches) {
        this.swatchList.removeListItem(swatch.window);
        swatch.dispose();
      }
      this._container.dispose();
      this._container = this._onColorSelected = this._onHoverChanged = this._swatches = null;
      super.dispose();
    }
  }
  get swatchList() {
    return this._container.findChildByName("swatch_list");
  }
};

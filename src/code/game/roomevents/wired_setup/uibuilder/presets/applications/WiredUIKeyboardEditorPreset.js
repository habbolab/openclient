var KEYBOARD_MAX_KEY_SIZE = 32;
var KEYBOARD_KEY_GAP = 4;
var KEYBOARD_KEY_HEIGHT = 30;
var KEYBOARD_ROW_OFFSETS = [0, 0.5, 0.75, 1.25, 2.5];
var KEYBOARD_WIDTH_IN_KEY_UNITS = 11.75;
var KEYBOARD_ARROWS_OFFSET_IN_KEY_UNITS = 8.5;
var WiredUIKeyboardEditorPreset = class extends AbstractWiredUIEditorPreset {
  static {
    __name(this, "WiredUIKeyboardEditorPreset");
  }
  _container;
  _chatKeyTooltipRegion;
  _title;
  _bindWasdOption;
  _repeatTriggerOption;
  _buttons = new Map();
  _data;
  _editable = true;
  setupPreset() {
    let presetManager = this._presetManager;
    let textParam = new TextParam(TextParam.MODE_MULTILINE);
    textParam.textColor = this._presetWiredStyle.softTextColor;
    this._container = presetManager.createLayout("container_view");
    this._title = presetManager.createNamedTextInput(new TextInputParam("", 80), "${wired.ui.title}");
    this._bindWasdOption = presetManager.createCheckboxOption(
      new CheckboxOptionParam(
        "${wired.ui.keyboard.bind_wasd}",
        -1,
        null,
        presetManager.createText("${wired.ui.keyboard.bind_wasd.note}", textParam),
      ),
    );
    this._repeatTriggerOption = presetManager.createCheckboxOption(
      new CheckboxOptionParam(
        "${wired.ui.keyboard.repeat_trigger}",
        -1,
        null,
        presetManager.createText("${wired.ui.keyboard.repeat_trigger.note}", textParam),
      ),
      true,
    );
    this._bindWasdOption.checkbox.addEventListener(WindowEvent.WINDOW_EVENT_SELECTED, this.onBindWasdChanged);
    this._bindWasdOption.checkbox.addEventListener(WindowEvent.WINDOW_EVENT_UNSELECTED, this.onBindWasdChanged);
    for (let preset of [this._title, this._bindWasdOption, this._repeatTriggerOption])
      this._container.addChild(preset.window);
    for (let key of WiredUIKeyboardLayout.ROWS.flat()) {
      let button = presetManager.createButton("", () => this.toggleKey(key));
      button.window.height = KEYBOARD_KEY_HEIGHT;
      WiredUIKeyboardKey.setKeyCaption(button.window, key);
      if (key === WiredUIKeyboardLayout.CHAT_KEY_CODE) {
        WindowUtils.disableSection(button.window);
      }
      this._buttons.set(key, button);
      this._container.addChild(button.window);
    }
    this._chatKeyTooltipRegion = this._container.context.create(
      "chat_key_tooltip",
      "",
      WindowType.WINDOW_TYPE_REGION,
      0,
      WindowParam.WINDOW_PARAM_USE_PARENT_GRAPHIC_CONTEXT | WindowParam.WINDOW_PARAM_INPUT_EVENT_PROCESSOR,
      new FlashRectangle(0, 0, KEYBOARD_MAX_KEY_SIZE, KEYBOARD_KEY_HEIGHT),
      null,
      this._container,
      0,
    );
    this._chatKeyTooltipRegion.mouseThreshold = 0;
    this._chatKeyTooltipRegion.interactiveCursorDisabled = true;
    this._chatKeyTooltipRegion.toolTipCaption = "${wired.ui.keyboard.chat_shortcut}";
  }
  show(configuration) {
    this._data = configuration.clone();
    let index = this._data.keys.indexOf(WiredUIKeyboardLayout.CHAT_KEY_CODE);
    if (index >= 0) {
      this._data.keys.splice(index, 1);
    }
    this._title.text = configuration.title;
    this._bindWasdOption.checkbox.isSelected = configuration.bindWasdToArrows;
    this._repeatTriggerOption.checkbox.isSelected = configuration.repeatTriggerWhenPressed;
    this.updateAllKeys();
  }
  updateAllKeys() {
    for (let key of this._buttons.keys()) this.updateKey(key);
  }
  toggleKey(key) {
    if (
      !this._editable ||
      key === WiredUIKeyboardLayout.CHAT_KEY_CODE ||
      (this._data.bindWasdToArrows && WiredUIKeyboardLayout.WASD_KEY_CODES.includes(key))
    )
      return;
    let index = this._data.keys.indexOf(key);
    if (index === -1) {
      this._data.keys.push(key);
    } else {
      this._data.keys.splice(index, 1);
    }
    this.updateKey(key);
    let wasdKey = WiredUIKeyboardLayout.WASD_KEY_CODES[WiredUIKeyboardLayout.ARROW_KEY_CODES.indexOf(key)];
    if (this._data.bindWasdToArrows && wasdKey !== void 0) {
      this.updateKey(wasdKey);
    }
  }
  updateKey(key) {
    let mappedKey = this._data.bindWasdToArrows ? WiredUIKeyboardLayout.toArrowKeyCode(key) : key;
    let window = this._buttons.get(key).window;
    window.color = this._data.keys.includes(mappedKey) ? 4288599794 : 4294967295;
    window.toolTipCaption =
      key === WiredUIKeyboardLayout.CHAT_KEY_CODE
        ? ""
        : this._data.inputPrefix + "." + WiredUIKeyboardLayout.inputKey(mappedKey);
    WindowUtils.disableSection(
      window,
      !this._editable || key === WiredUIKeyboardLayout.CHAT_KEY_CODE || key !== mappedKey,
    );
  }
  onBindWasdChanged = __name(() => {
    if (this._editable) {
      this._data.bindWasdToArrows = this._bindWasdOption.selected;
      for (let key of WiredUIKeyboardLayout.WASD_KEY_CODES) this.updateKey(key);
    }
  }, "onBindWasdChanged");
  getWiredConfiguration() {
    this._data.title = this._title.text;
    this._data.bindWasdToArrows = this._bindWasdOption.selected;
    this._data.repeatTriggerWhenPressed = this._repeatTriggerOption.selected;
    return this._data;
  }
  set editable(editable) {
    this._editable = editable;
    WindowUtils.disableSection(this._container, !editable);
    WindowUtils.disableSection(this._buttons.get(WiredUIKeyboardLayout.CHAT_KEY_CODE).window);
    if (this._data) {
      this.updateAllKeys();
    }
  }
  resizeToWidth(width) {
    super.resizeToWidth(width);
    this._container.width = width;
    this._title.resizeToWidth(width);
    let top = this._title.window.bottom + 10;
    let keyUnit = Math.min(
      KEYBOARD_MAX_KEY_SIZE + KEYBOARD_KEY_GAP,
      Math.floor((width + KEYBOARD_KEY_GAP) / KEYBOARD_WIDTH_IN_KEY_UNITS),
    );
    let left = Math.floor((width - Math.round(KEYBOARD_WIDTH_IN_KEY_UNITS * keyUnit) + KEYBOARD_KEY_GAP) / 2);
    WiredUIKeyboardLayout.ROWS.forEach((row, rowIndex) => {
      let x = left + Math.round(KEYBOARD_ROW_OFFSETS[rowIndex] * keyUnit);
      let y = top + rowIndex * (KEYBOARD_KEY_HEIGHT + KEYBOARD_KEY_GAP);
      for (let key of row) {
        if (WiredUIKeyboardLayout.ARROW_KEY_CODES.includes(key)) continue;
        let keyWidth = Math.round(WiredUIKeyboardLayout.units(key) * keyUnit) - KEYBOARD_KEY_GAP;
        this.positionKey(key, x, y, keyWidth);
        x += keyWidth + KEYBOARD_KEY_GAP;
      }
    });
    let arrowsX = left + Math.round(KEYBOARD_ARROWS_OFFSET_IN_KEY_UNITS * keyUnit);
    let arrowsY = top + 3 * (KEYBOARD_KEY_HEIGHT + KEYBOARD_KEY_GAP);
    WiredUIKeyboardLayout.ARROW_KEY_CODES.forEach((key, index) =>
      this.positionKey(
        key,
        arrowsX + (index === 0 ? 1 : index - 1) * keyUnit,
        arrowsY + (index === 0 ? 0 : KEYBOARD_KEY_HEIGHT + KEYBOARD_KEY_GAP),
        keyUnit - KEYBOARD_KEY_GAP,
      ),
    );
    this._bindWasdOption.resizeToWidth(width);
    this._bindWasdOption.window.y =
      top + WiredUIKeyboardLayout.ROWS.length * (KEYBOARD_KEY_HEIGHT + KEYBOARD_KEY_GAP) - KEYBOARD_KEY_GAP + 10;
    this._repeatTriggerOption.resizeToWidth(width);
    this._repeatTriggerOption.window.y = this._bindWasdOption.window.bottom;
    this._container.height = this._repeatTriggerOption.window.bottom;
  }
  positionKey(key, x, y, width) {
    let button = this._buttons.get(key);
    button.resizeToWidth(width);
    button.window.x = x;
    button.window.y = y;
    if (key === WiredUIKeyboardLayout.CHAT_KEY_CODE) {
      this._chatKeyTooltipRegion.rectangle = button.window.rectangle;
    }
  }
  get window() {
    return this._container;
  }
  get childPresets() {
    return [this._title, this._bindWasdOption, this._repeatTriggerOption, ...this._buttons.values()];
  }
  dispose() {
    if (!this.disposed) {
      this._bindWasdOption.checkbox.removeEventListener(WindowEvent.WINDOW_EVENT_SELECTED, this.onBindWasdChanged);
      this._bindWasdOption.checkbox.removeEventListener(WindowEvent.WINDOW_EVENT_UNSELECTED, this.onBindWasdChanged);
      super.dispose();
      this._container.dispose();
    }
  }
};

var __Pht = 32;
var __Y1 = 4;
var __Hq = 30;
var __pGr = [0, 0.5, 0.75, 1.25, 2.5];
var __Lht = 11.75;
var __mGr = 8.5;
var WiredUIKeyboardEditorPreset = class extends AbstractWiredUIEditorPreset {
  static {
    __name(this, "WiredUIKeyboardEditorPreset");
  }
  _container;
  _rf2704a84b1b7ad;
  _title;
  _r0eb133e05b6591;
  _r32454e28c0b869;
  _buttons = new Map();
  _data;
  _editable = true;
  setupPreset() {
    let presetManager = this._presetManager;
    let textParam = new TextParam(TextParam.MODE_MULTILINE);
    textParam.textColor = this._presetWiredStyle.softTextColor;
    this._container = presetManager.createLayout("container_view");
    this._title = presetManager.createNamedTextInput(new TextInputParam("", 80), "${wired.ui.title}");
    this._r0eb133e05b6591 = presetManager.createCheckboxOption(
      new CheckboxOptionParam(
        "${wired.ui.keyboard.bind_wasd}",
        -1,
        null,
        presetManager.createText("${wired.ui.keyboard.bind_wasd.note}", textParam),
      ),
    );
    this._r32454e28c0b869 = presetManager.createCheckboxOption(
      new CheckboxOptionParam(
        "${wired.ui.keyboard.repeat_trigger}",
        -1,
        null,
        presetManager.createText("${wired.ui.keyboard.repeat_trigger.note}", textParam),
      ),
      true,
    );
    this._r0eb133e05b6591.checkbox.addEventListener(WindowEvent.WINDOW_EVENT_SELECTED, this._rf0b36ce2c07eb2);
    this._r0eb133e05b6591.checkbox.addEventListener(WindowEvent.WINDOW_EVENT_UNSELECTED, this._rf0b36ce2c07eb2);
    for (let preset of [this._title, this._r0eb133e05b6591, this._r32454e28c0b869])
      this._container.addChild(preset.window);
    for (let key of WiredUIKeyboardLayout.ROWS.flat()) {
      let button = presetManager.createButton("", () => this._rc31fd9bdcb7cc5(key));
      button.window.height = __Hq;
      WiredUIKeyboardKey._r5ca2c486dd1735(button.window, key);
      if (key === WiredUIKeyboardLayout._reb7d29ce41f437) {
        WindowUtils.disableSection(button.window);
      }
      this._buttons.set(key, button);
      this._container.addChild(button.window);
    }
    this._rf2704a84b1b7ad = this._container.context.create(
      "chat_key_tooltip",
      "",
      WindowType.WINDOW_TYPE_REGION,
      0,
      WindowParam.WINDOW_PARAM_USE_PARENT_GRAPHIC_CONTEXT | WindowParam.WINDOW_PARAM_INPUT_EVENT_PROCESSOR,
      new FlashRectangle(0, 0, __Pht, __Hq),
      null,
      this._container,
      0,
    );
    this._rf2704a84b1b7ad.mouseThreshold = 0;
    this._rf2704a84b1b7ad.interactiveCursorDisabled = true;
    this._rf2704a84b1b7ad.toolTipCaption = "${wired.ui.keyboard.chat_shortcut}";
  }
  show(configuration) {
    this._data = configuration.clone();
    let index = this._data.keys.indexOf(WiredUIKeyboardLayout._reb7d29ce41f437);
    if (index >= 0) {
      this._data.keys.splice(index, 1);
    }
    this._title.text = configuration.title;
    this._r0eb133e05b6591.checkbox.isSelected = configuration.bindWasdToArrows;
    this._r32454e28c0b869.checkbox.isSelected = configuration.repeatTriggerWhenPressed;
    this._r6fe15662cefee9();
  }
  _r6fe15662cefee9() {
    for (let key of this._buttons.keys()) this.updateKey(key);
  }
  _rc31fd9bdcb7cc5(key) {
    if (
      !this._editable ||
      key === WiredUIKeyboardLayout._reb7d29ce41f437 ||
      (this._data.bindWasdToArrows && WiredUIKeyboardLayout._rc3db095599e7a1.includes(key))
    )
      return;
    let index = this._data.keys.indexOf(key);
    if (index === -1) {
      this._data.keys.push(key);
    } else {
      this._data.keys.splice(index, 1);
    }
    this.updateKey(key);
    let wasdKey = WiredUIKeyboardLayout._rc3db095599e7a1[WiredUIKeyboardLayout._rff3a15b3ae1621.indexOf(key)];
    if (this._data.bindWasdToArrows && wasdKey !== void 0) {
      this.updateKey(wasdKey);
    }
  }
  updateKey(key) {
    let mappedKey = this._data.bindWasdToArrows ? WiredUIKeyboardLayout._re51c43460001af(key) : key;
    let window = this._buttons.get(key).window;
    window.color = this._data.keys.includes(mappedKey) ? 4288599794 : 4294967295;
    window.toolTipCaption =
      key === WiredUIKeyboardLayout._reb7d29ce41f437
        ? ""
        : this._data.inputPrefix + "." + WiredUIKeyboardLayout._rae37d8d4b335ac(mappedKey);
    WindowUtils.disableSection(
      window,
      !this._editable || key === WiredUIKeyboardLayout._reb7d29ce41f437 || key !== mappedKey,
    );
  }
  _rf0b36ce2c07eb2 = __name(() => {
    if (this._editable) {
      this._data.bindWasdToArrows = this._r0eb133e05b6591.selected;
      for (let key of WiredUIKeyboardLayout._rc3db095599e7a1) this.updateKey(key);
    }
  }, "_rf0b36ce2c07eb2");
  _ra319a1625a25c6() {
    this._data.title = this._title.text;
    this._data.bindWasdToArrows = this._r0eb133e05b6591.selected;
    this._data.repeatTriggerWhenPressed = this._r32454e28c0b869.selected;
    return this._data;
  }
  set editable(editable) {
    this._editable = editable;
    WindowUtils.disableSection(this._container, !editable);
    WindowUtils.disableSection(this._buttons.get(WiredUIKeyboardLayout._reb7d29ce41f437).window);
    if (this._data) {
      this._r6fe15662cefee9();
    }
  }
  resizeToWidth(width) {
    super.resizeToWidth(width);
    this._container.width = width;
    this._title.resizeToWidth(width);
    let top = this._title.window.bottom + 10;
    let keyUnit = Math.min(__Pht + __Y1, Math.floor((width + __Y1) / __Lht));
    let left = Math.floor((width - Math.round(__Lht * keyUnit) + __Y1) / 2);
    WiredUIKeyboardLayout.ROWS.forEach((row, rowIndex) => {
      let x = left + Math.round(__pGr[rowIndex] * keyUnit);
      let y = top + rowIndex * (__Hq + __Y1);
      for (let key of row) {
        if (WiredUIKeyboardLayout._rff3a15b3ae1621.includes(key)) continue;
        let keyWidth = Math.round(WiredUIKeyboardLayout.units(key) * keyUnit) - __Y1;
        this._r5ee778bf3c9645(key, x, y, keyWidth);
        x += keyWidth + __Y1;
      }
    });
    let arrowsX = left + Math.round(__mGr * keyUnit);
    let arrowsY = top + 3 * (__Hq + __Y1);
    WiredUIKeyboardLayout._rff3a15b3ae1621.forEach((key, index) =>
      this._r5ee778bf3c9645(
        key,
        arrowsX + (index === 0 ? 1 : index - 1) * keyUnit,
        arrowsY + (index === 0 ? 0 : __Hq + __Y1),
        keyUnit - __Y1,
      ),
    );
    this._r0eb133e05b6591.resizeToWidth(width);
    this._r0eb133e05b6591.window.y = top + WiredUIKeyboardLayout.ROWS.length * (__Hq + __Y1) - __Y1 + 10;
    this._r32454e28c0b869.resizeToWidth(width);
    this._r32454e28c0b869.window.y = this._r0eb133e05b6591.window.bottom;
    this._container.height = this._r32454e28c0b869.window.bottom;
  }
  _r5ee778bf3c9645(key, x, y, width) {
    let button = this._buttons.get(key);
    button.resizeToWidth(width);
    button.window.x = x;
    button.window.y = y;
    if (key === WiredUIKeyboardLayout._reb7d29ce41f437) {
      this._rf2704a84b1b7ad.rectangle = button.window.rectangle;
    }
  }
  get window() {
    return this._container;
  }
  get childPresets() {
    return [this._title, this._r0eb133e05b6591, this._r32454e28c0b869, ...this._buttons.values()];
  }
  dispose() {
    if (!this.disposed) {
      this._r0eb133e05b6591.checkbox.removeEventListener(WindowEvent.WINDOW_EVENT_SELECTED, this._rf0b36ce2c07eb2);
      this._r0eb133e05b6591.checkbox.removeEventListener(WindowEvent.WINDOW_EVENT_UNSELECTED, this._rf0b36ce2c07eb2);
      super.dispose();
      this._container.dispose();
    }
  }
};

var WiredUIDialogEditorPreset = class extends AbstractWiredUIEditorPreset {
  static {
    __name(this, "WiredUIDialogEditorPreset");
  }
  _container;
  _preview;
  _data;
  _r82ec6e8e3dafc5 = [];
  _r1d0eb816602f21;
  _removeButton;
  _r37f8d2450191ba = false;
  _editable = true;
  setupPreset() {
    this._container = this._presetManager.createLayout("container_view");
    this._container.procedure = (event, target) => {
      if (event instanceof WindowEvent && event.type === WindowMouseEvent.DOWN)
        for (let field of this._r82ec6e8e3dafc5)
          if (!field._ra4e4da3dce171d(target)) {
            field._r127b7a1179c91c();
          }
    };
    this._preview = new WiredUIDialogBaseView(this._roomEvents);
    this._preview.initialize();
    let window = this._preview.window;
    window.setParamFlag(WindowParam.WINDOW_PARAM_MOUSE_DRAGGING_TARGET, false);
    window.findChildByName("titlebar").setParamFlag(WindowParam.WINDOW_PARAM_MOUSE_DRAGGING_TRIGGER, false);
    window.visible = true;
    this._container.addChild(window);
    this._container.width = window.width;
    this._container.height = window.height;
    let createField = __name(
      (target, fieldKey, maxLength, multiline = false) =>
        new WiredUIEditableField(
          this._roomEvents,
          this._presetManager,
          window,
          target,
          fieldKey,
          maxLength,
          multiline,
          () => this._r127b7a1179c91c(),
          (key, value) => {
            this._data[key] = value;
            this.refresh();
          },
          this._re941f2c1ae9fea,
        ),
      "field",
    );
    this._r82ec6e8e3dafc5 = [
      createField(this._preview._rb57f333487020c, "title", 80),
      createField(window.findChildByName("body_scroll"), "body", 2e3, true),
      createField(window.findChildByName("single_button"), "primaryButtonLabel", 40),
      createField(window.findChildByName("primary_button"), "primaryButtonLabel", 40),
      createField(window.findChildByName("secondary_button"), "secondaryButtonLabel", 40),
    ];
    this._r1d0eb816602f21 = this._presetManager.createButton("+", () => this._r7f83c0f6aeaa87(true));
    this._r1d0eb816602f21.resizeToWidth(26);
    this._r1d0eb816602f21.window.toolTipCaption = "${wired.ui.editor.add_button}";
    window.addChild(this._r1d0eb816602f21.window);
    let tradeRequirementRule = this._presetWiredStyle.createTradeRequirementRule();
    this._removeButton = tradeRequirementRule.findChildByName("close_rule_region").clone();
    tradeRequirementRule.dispose();
    this._removeButton.name = "remove_secondary_button";
    this._removeButton.mouseThreshold = 0;
    this._removeButton.toolTipCaption = "${wired.ui.editor.remove_button}";
    this._removeButton.addEventListener(WindowMouseEvent.CLICK, this.onRemove);
    this._removeButton.addEventListener(WindowMouseEvent.OVER, this._rcc0bf4ab5f20e3);
    this._removeButton.addEventListener(WindowMouseEvent.OUT, this._rcc0bf4ab5f20e3);
    window.addChild(this._removeButton);
  }
  show(configuration) {
    this._r127b7a1179c91c(false);
    this._data = new WiredUIConfiguration();
    let { furniId, type, title, body, primaryButtonLabel, secondaryButtonLabel, showSecondaryButton } = configuration;
    Object.assign(this._data, {
      furniId,
      type,
      title,
      body,
      primaryButtonLabel,
      secondaryButtonLabel,
      showSecondaryButton,
    });
    this._r37f8d2450191ba = false;
    this.refresh();
  }
  refresh() {
    let data = this._data;
    let window = this._preview.window;
    let showAddButton = this._editable && data.type === WiredUIConfiguration.WARNING && !data.showSecondaryButton;
    this._preview.render(
      data,
      showAddButton ? window.content.width - 2 * (26 + this._r1d0eb816602f21.window.width) : 0,
    );
    if (!data.body) {
      window.findChildByName("body").text = "${wired.ui.editor.empty_body}";
    }
    let [r82ec6e8e3dafc5, r82ec6e8e3dafc52, r82ec6e8e3dafc53, primaryButtonField, secondaryButtonField] =
      this._r82ec6e8e3dafc5;
    r82ec6e8e3dafc5.update(data.title, true);
    r82ec6e8e3dafc52.update(data.body, true);
    r82ec6e8e3dafc53.update(data.primaryButtonLabel, !data.showSecondaryButton);
    primaryButtonField.update(data.primaryButtonLabel, data.showSecondaryButton);
    secondaryButtonField.update(data.secondaryButtonLabel, data.showSecondaryButton);
    r82ec6e8e3dafc53.region.toolTipCaption = primaryButtonField.region.toolTipCaption = this._editable
      ? data.inputPrefix + ".primary"
      : "";
    secondaryButtonField.region.toolTipCaption = this._editable ? data.inputPrefix + ".secondary" : "";
    this._r1d0eb816602f21.visible = showAddButton;
    this._r1d0eb816602f21.window.x = window.content.x + window.findChildByName("secondary_button").x;
    this._r1d0eb816602f21.window.y = r82ec6e8e3dafc53.region.y;
    this._removeButton.x = secondaryButtonField.region.right - this._removeButton.width;
    this._removeButton.y = secondaryButtonField.region.y - 6;
    this._re941f2c1ae9fea();
  }
  _r127b7a1179c91c(commit = true) {
    for (let field of this._r82ec6e8e3dafc5) field._r127b7a1179c91c(commit);
  }
  _ra319a1625a25c6() {
    this._r127b7a1179c91c();
    return this._data;
  }
  set editable(editable) {
    this._r127b7a1179c91c();
    this._editable = editable;
    for (let field of this._r82ec6e8e3dafc5) field.editable = editable;
    if (this._data) {
      this.refresh();
    }
  }
  _r7f83c0f6aeaa87(showSecondaryButton) {
    if (this._editable) {
      this._r127b7a1179c91c();
      this._data.showSecondaryButton = showSecondaryButton;
      if (!showSecondaryButton) {
        this._r37f8d2450191ba = false;
      }
      this.refresh();
    }
  }
  onRemove = __name(() => this._r7f83c0f6aeaa87(false), "onRemove");
  _rcc0bf4ab5f20e3 = __name((event) => {
    this._r37f8d2450191ba = event instanceof WindowMouseEvent && event.type === WindowMouseEvent.OVER;
    this._re941f2c1ae9fea();
  }, "_rcc0bf4ab5f20e3");
  _re941f2c1ae9fea = __name((event) => {
    if (this._data) {
      if (event?.type === WindowMouseEvent.OUT && event.related && this._removeButton.windowIsChild(event.related)) {
        this._r37f8d2450191ba = true;
      }
      this._removeButton.visible =
        this._editable &&
        this._data.type === WiredUIConfiguration.WARNING &&
        this._data.showSecondaryButton &&
        (this._r82ec6e8e3dafc5[4].hovered || this._r37f8d2450191ba);
    }
  }, "_re941f2c1ae9fea");
  resizeToWidth(width) {
    super.resizeToWidth(width);
    this._container.width = width;
    this._preview.window.x = Math.floor((width - this._preview.window.width) / 2);
    if (this._data) {
      this.refresh();
    }
  }
  get window() {
    return this._container;
  }
  dispose() {
    if (!this.disposed) {
      this._container.procedure = null;
      for (let field of this._r82ec6e8e3dafc5) field.dispose();
      this._removeButton.removeEventListener(WindowMouseEvent.CLICK, this.onRemove);
      this._removeButton.removeEventListener(WindowMouseEvent.OVER, this._rcc0bf4ab5f20e3);
      this._removeButton.removeEventListener(WindowMouseEvent.OUT, this._rcc0bf4ab5f20e3);
      this._r1d0eb816602f21.dispose();
      this._preview.dispose();
      this._container.dispose();
      super.dispose();
    }
  }
};

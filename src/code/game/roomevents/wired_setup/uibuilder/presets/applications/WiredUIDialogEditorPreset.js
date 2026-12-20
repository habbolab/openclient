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
    this._container.procedure = (a, s) => {
      if (a instanceof WindowEvent && a.type === WindowMouseEvent.DOWN)
        for (let o of this._r82ec6e8e3dafc5)
          if (!o._ra4e4da3dce171d(s)) {
            o._r127b7a1179c91c();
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
    let t = __name(
      (a, s, o, d = false) =>
        new WiredUIEditableField(
          this._roomEvents,
          this._presetManager,
          window,
          a,
          s,
          o,
          d,
          () => this._r127b7a1179c91c(),
          (c, f) => {
            this._data[c] = f;
            this.refresh();
          },
          this._re941f2c1ae9fea,
        ),
      "field",
    );
    this._r82ec6e8e3dafc5 = [
      t(this._preview._rb57f333487020c, "title", 80),
      t(window.findChildByName("body_scroll"), "body", 2e3, true),
      t(window.findChildByName("single_button"), "primaryButtonLabel", 40),
      t(window.findChildByName("primary_button"), "primaryButtonLabel", 40),
      t(window.findChildByName("secondary_button"), "secondaryButtonLabel", 40),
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
  show(e) {
    this._r127b7a1179c91c(false);
    this._data = new WiredUIConfiguration();
    let {
      furniId: t,
      type: r,
      title: a,
      body: s,
      primaryButtonLabel: o,
      secondaryButtonLabel: d,
      showSecondaryButton: c,
    } = e;
    Object.assign(this._data, {
      furniId: t,
      type: r,
      title: a,
      body: s,
      primaryButtonLabel: o,
      secondaryButtonLabel: d,
      showSecondaryButton: c,
    });
    this._r37f8d2450191ba = false;
    this.refresh();
  }
  refresh() {
    let data = this._data;
    let window = this._preview.window;
    let r = this._editable && data.type === WiredUIConfiguration.WARNING && !data.showSecondaryButton;
    this._preview.render(data, r ? window.content.width - 2 * (26 + this._r1d0eb816602f21.window.width) : 0);
    if (!data.body) {
      window.findChildByName("body").text = "${wired.ui.editor.empty_body}";
    }
    let [r82ec6e8e3dafc5, r82ec6e8e3dafc52, r82ec6e8e3dafc53, d, c] = this._r82ec6e8e3dafc5;
    r82ec6e8e3dafc5.update(data.title, true);
    r82ec6e8e3dafc52.update(data.body, true);
    r82ec6e8e3dafc53.update(data.primaryButtonLabel, !data.showSecondaryButton);
    d.update(data.primaryButtonLabel, data.showSecondaryButton);
    c.update(data.secondaryButtonLabel, data.showSecondaryButton);
    r82ec6e8e3dafc53.region.toolTipCaption = d.region.toolTipCaption = this._editable
      ? data.inputPrefix + ".primary"
      : "";
    c.region.toolTipCaption = this._editable ? data.inputPrefix + ".secondary" : "";
    this._r1d0eb816602f21.visible = r;
    this._r1d0eb816602f21.window.x = window.content.x + window.findChildByName("secondary_button").x;
    this._r1d0eb816602f21.window.y = r82ec6e8e3dafc53.region.y;
    this._removeButton.x = c.region.right - this._removeButton.width;
    this._removeButton.y = c.region.y - 6;
    this._re941f2c1ae9fea();
  }
  _r127b7a1179c91c(e = true) {
    for (let t of this._r82ec6e8e3dafc5) t._r127b7a1179c91c(e);
  }
  _ra319a1625a25c6() {
    this._r127b7a1179c91c();
    return this._data;
  }
  set editable(editable) {
    this._r127b7a1179c91c();
    this._editable = editable;
    for (let t of this._r82ec6e8e3dafc5) t.editable = editable;
    if (this._data) {
      this.refresh();
    }
  }
  _r7f83c0f6aeaa87(e) {
    if (this._editable) {
      this._r127b7a1179c91c();
      this._data.showSecondaryButton = e;
      if (!e) {
        this._r37f8d2450191ba = false;
      }
      this.refresh();
    }
  }
  onRemove = __name(() => this._r7f83c0f6aeaa87(false), "onRemove");
  _rcc0bf4ab5f20e3 = __name((e) => {
    this._r37f8d2450191ba = e instanceof WindowMouseEvent && e.type === WindowMouseEvent.OVER;
    this._re941f2c1ae9fea();
  }, "_rcc0bf4ab5f20e3");
  _re941f2c1ae9fea = __name((e) => {
    if (this._data) {
      if (e?.type === WindowMouseEvent.OUT && e.related && this._removeButton.windowIsChild(e.related)) {
        this._r37f8d2450191ba = true;
      }
      this._removeButton.visible =
        this._editable &&
        this._data.type === WiredUIConfiguration.WARNING &&
        this._data.showSecondaryButton &&
        (this._r82ec6e8e3dafc5[4].hovered || this._r37f8d2450191ba);
    }
  }, "_re941f2c1ae9fea");
  resizeToWidth(e) {
    super.resizeToWidth(e);
    this._container.width = e;
    this._preview.window.x = Math.floor((e - this._preview.window.width) / 2);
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
      for (let e of this._r82ec6e8e3dafc5) e.dispose();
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

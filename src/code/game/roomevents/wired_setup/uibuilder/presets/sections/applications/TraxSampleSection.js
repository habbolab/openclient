var TraxSampleSection = class TraxSampleSection extends AbstractSectionPreset {
  static {
    __name(this, "TraxSampleSection");
  }
  static _r668a869e599906 = TraxSamplePacks._r94a104fab15fd0;
  static _r010c1d777118b5 = [
    6802640, 6802640, 13408512, 6737049, 16737894, 6724044, 4473924, 12303291, 16763955, 16751103, 8912896, 5592405,
    10053171, 13395507, 13421670, 6724095, 6710835, 13382451, 16724787, 6736896, 6724095, 3381555, 4473924, 6737151,
    6710886, 3355443, 16764006, 13382604, 16763904, 16724736, 13158, 16764159, 6697728, 0, 6710886, 4473924, 10079334,
    16764006, 15658734, 4473924, 10079436, 26163, 4473924, 4473924, 3355443, 3355443, 7829367, 3355494, 4473924,
    16750848, 16763904, 4473924, 15658734, 10027263, 6710937, 3355494, 16763955, 16711935, 13395456, 52428, 47872,
    13408512, 6737151, 13421670, 3355392, 6723942, 6723840, 10053171, 6723840, 10079283, 15658734, 14483456, 1205191,
    6802640,
  ];
  _rb2ac8e4d951ff2 = TraxSampleSection._r668a869e599906[0];
  _rd8e7aa84dd9de5 = 0;
  _preview = null;
  _content;
  _icon;
  _r16b76f2246ad53;
  _buttons = [];
  _r1ca0a07a8e7779;
  _r2f585da5910233;
  _picker = null;
  _r5b8a583818827b = [];
  _r314152d652f0d1 = new Map();
  constructor(e, t, r, a, s) {
    super(e, t, r);
    this._r2f585da5910233 = s;
    this._icon = this._r21ba44619e7727();
    let o = t.createSimpleListView(
      false,
      [this._icon, t.createButton("${wiredfurni.params.trax_sound.pick_pack}", this._re83a3f21dd872f.bind(this))],
      true,
    );
    this._r16b76f2246ad53 = t.createValueOrVariableSection(
      0,
      a,
      "${wiredfurni.params.trax_sound.sample}",
      1,
      TraxSamplePacks._r52c3981d5b80c0,
      false,
      0,
    );
    let d = [];
    for (let f = 0; f < 3; f++) {
      let l = [];
      for (let _ = 0; _ < 3; _++) {
        let u = f * 3 + _ + 1;
        let p = t.createClickableBitmapViewPreset(this._rd7d59736c5bab3(u));
        p.setBitmapSize(21, 21);
        p.window.toolTipCaption = e.localization.getLocalizationWithParams(
          "wiredfurni.params.trax_sound.preview",
          "",
          "index",
          String(u),
        );
        this._buttons.push(p);
        l.push(p);
      }
      let b = t.createSimpleListView(false, l);
      b.spacing = 3;
      d.push(b);
    }
    let c = t.createSimpleListView(true, d);
    c.spacing = 3;
    this._r1ca0a07a8e7779 = t.createButton(
      "${wiredfurni.params.trax_sound.use_sample}",
      this._r375c2022ecee4a.bind(this),
    );
    this._content = t.createSimpleListView(true, [
      o,
      t.createText("${wiredfurni.params.trax_sound.sample}", new TextParam(TextParam.MODE_MULTILINE, true)),
      this._r16b76f2246ad53,
      t.createSimpleListView(false, [c, this._r1ca0a07a8e7779], true),
    ]);
    this.initializeSection("", t.createPaddedContainerPreset(this._content, 0, r.sectionSpacing, 0, r.sectionSpacing));
    this.headerVisible = false;
    this._re05a3825282167();
  }
  init(e) {
    this.close();
    this._rce96c207c1abb9(e.getInt(0));
    this._r16b76f2246ad53.init(
      e.wiredContext.roomVariablesList,
      e.getInt(1) === ValueOrVariableSection.OPTION_LITERAL ? WiredVariable.NO_VARIABLE_ID : e.variableIds[0],
      e.getInt(3),
      e.getInt(1),
      e.getInt(2),
    );
  }
  get operand() {
    return this._r16b76f2246ad53;
  }
  get _rc0130879dfc910() {
    return this._rb2ac8e4d951ff2;
  }
  _rd7d59736c5bab3(e) {
    return () => {
      this.stopPreview();
      this._rd8e7aa84dd9de5 = e;
      this.refreshButtons();
      this._r1ca0a07a8e7779.disabled = false;
      this._preview = this._roomEvents.soundManager._rb49c2a1e344029(
        TraxSamplePacks._re52ada429e40ae(this._rb2ac8e4d951ff2, e),
      );
    };
  }
  _r375c2022ecee4a() {
    if (this._rd8e7aa84dd9de5 !== 0) {
      this._r16b76f2246ad53.text = String(this._rd8e7aa84dd9de5);
      this._r2f585da5910233();
    }
  }
  stopPreview() {
    if (this._preview != null) {
      this._preview.stop();
      this._preview = null;
    }
  }
  _re05a3825282167() {
    this.stopPreview();
    this._rd8e7aa84dd9de5 = 0;
    this._r1ca0a07a8e7779.disabled = true;
    this.refreshButtons();
  }
  refreshButtons() {
    let e = this._roomEvents.windowManager.assets.getAssetByName("traxeditor_module").content;
    let t = this._roomEvents.windowManager.assets.getAssetByName("traxeditor_module_icons").content;
    let r = TraxSampleSection._r668a869e599906.indexOf(this._rb2ac8e4d951ff2);
    let a = TraxSampleSection._r010c1d777118b5[r] ?? 15708416;
    let s = a === 0 ? 4473924 : RoomEventsUtil.lightenColor(a, 1.4);
    for (let o = 0; o < this._buttons.length; o++) {
      let d = new BitmapData(21, 21, true, 0);
      let c = 4278190080 | (o + 1 === this._rd8e7aa84dd9de5 ? s : a);
      d.fillRect(new FlashRectangle(4, 0, 13, 21), c);
      d.fillRect(new FlashRectangle(0, 4, 21, 13), c);
      d.fillRect(new FlashRectangle(2, 2, 17, 17), c);
      d.copyPixels(e, e.rect, new FlashPoint(), null, null, true);
      d.copyPixels(t, new FlashRectangle(o * 19, 0, 19, 19), new FlashPoint(1, 1), null, null, true);
      let f = this._buttons[o];
      if (f.bitmapWindow.bitmap != null) {
        f.bitmapWindow.bitmap.dispose();
      }
      f.bitmapWindow.bitmap = d;
    }
  }
  _rce96c207c1abb9(e) {
    this._rb2ac8e4d951ff2 = e;
    this._re05a3825282167();
    this.loadRowIcon(e);
    this._content.resize();
  }
  _r021bcee28526e0(e) {
    let t = this._roomEvents.sessionDataManager.getFloorItemDataByName("sound_set_" + e);
    if (t != null && t.localizedName.length > 0 && t.localizedName !== "?") return t.localizedName;
    let r = this._roomEvents.sessionDataManager.getProductData("A0 sound_set_" + e);
    return r != null && r.name.length > 0 && r.name !== "?"
      ? r.name
      : this.localizations.getLocalizationWithParams("wiredfurni.params.trax_sound.pack_name", "", "id", String(e));
  }
  _r21ba44619e7727() {
    let e = this._presetManager.createBitmapViewPreset();
    e.setBitmapSize(40, 40);
    return e;
  }
  loadRowIcon(e) {
    let t = this._roomEvents.windowManager.assets.getAssetByName("placeholder_furni_small_png").content;
    this.setIcon(e, t);
    let r = this._roomEvents.sessionDataManager.getFloorItemDataByName("sound_set_" + e);
    if (r == null) return;
    let a = this._roomEvents.roomEngine.getFurnitureIcon(r.id, this);
    if (a != null) {
      if (a.id > 0) {
        this._r314152d652f0d1.set(a.id, e);
      }
      if (a.data != null) {
        this.setIcon(e, a.data);
        a.data.dispose();
      }
    }
  }
  setIcon(e, t) {
    if (e === this._rb2ac8e4d951ff2) {
      this._r3a59bd37ba8221(this._icon, t);
    }
    if (this._r5b8a583818827b[e] != null) {
      this._r3a59bd37ba8221(this._r5b8a583818827b[e], t);
    }
  }
  _r3a59bd37ba8221(e, t) {
    let r = new BitmapData(40, 40, true, 0);
    r.copyPixels(t, t.rect, new FlashPoint(Math.trunc((40 - t.width) / 2), Math.trunc((40 - t.height) / 2)));
    if (e.bitmapWindow.bitmap != null) {
      e.bitmapWindow.bitmap.dispose();
    }
    e.bitmapWindow.bitmap = r;
  }
  imageReady(e, t) {
    let r = this._r314152d652f0d1.get(e);
    if (!this.disposed && r != null) {
      this.setIcon(r, t);
      this._r314152d652f0d1.delete(e);
    }
    t.dispose();
  }
  imageFailed(e) {
    if (!this.disposed) {
      this._r314152d652f0d1.delete(e);
    }
  }
  _re83a3f21dd872f() {
    if (this._picker == null) {
      let e = [];
      let t = TraxSampleSection._r668a869e599906;
      for (let a = 0; a < t.length; a += 3) {
        let s = [];
        for (let c = a; c < a + 3 && c < t.length; c++) s.push(this._r706b3997dc40d7(t[c]));
        let o = this._presetManager.createSimpleListView(false, s);
        o.spacing = 6;
        let d = this._presetManager.createPaddedContainerPreset(o, 0, 0, 6, 0);
        d.window.setParamFlag(WindowParam.WINDOW_PARAM_INPUT_EVENT_PROCESSOR, false);
        e.push(d);
      }
      let r = this._presetManager.createScrollList(e, new ListScrollParams(false, 366, 366));
      r.spacing = 6;
      this._picker = this._presetManager.createFramePreset(
        [this._presetManager.createPaddedContainerPreset(r, 6, 6, 6, 6)],
        this._rf037dec2c533d4.bind(this),
      );
      this._picker.title = "${wiredfurni.params.trax_sound.picker_title}";
      this._picker.resizeToWidth(360);
      this._roomEvents.windowManager.getDesktop(1)?.addChild(this._picker.window);
      this._picker.window.center();
    }
    this._picker.window.visible = true;
    this._picker.window.activate();
  }
  _r706b3997dc40d7(e) {
    let t = this._r21ba44619e7727();
    t.window.setParamFlag(WindowParam.WINDOW_PARAM_INPUT_EVENT_PROCESSOR, false);
    this._r5b8a583818827b[e] = t;
    let r = this._r021bcee28526e0(e);
    let a = new TextParam(TextParam.MODE_MULTILINE, true, 2, false, TextFieldAutoSize.CENTER);
    a.textColor = this._presetWiredStyle.softTextColor;
    let s = this._presetManager.createText("", a);
    s.text = r;
    let o = this._presetManager.createSimpleListView(true, [t.alignCenter(), s]);
    o.spacing = 3;
    let d = this._presetManager.createSimpleListView(false, [o], true);
    d.minHeight = 75;
    let c = this._presetManager.createPaddedContainerPreset(d, 6, 6, 6, 6);
    c.window.setParamFlag(WindowParam.WINDOW_PARAM_INPUT_EVENT_PROCESSOR, false);
    c.window.setParamFlag(WindowParam.WINDOW_PARAM_USE_PARENT_GRAPHIC_CONTEXT, false);
    c.window.setParamFlag(WindowParam.WINDOW_PARAM_FORCE_CLIPPING, true);
    c.window.tags.push("#icon");
    let f = this._presetManager.createContainerButtonPreset(c, this._r8a09458668f652(e), false);
    f.window.setParamFlag(WindowParam.WINDOW_PARAM_USE_PARENT_GRAPHIC_CONTEXT, false);
    f.window.setParamFlag(WindowParam.WINDOW_PARAM_FORCE_CLIPPING, true);
    f.window.dynamicStyle = "button";
    f.window.mouseThreshold = 0;
    f.window.toolTipCaption = r;
    this.loadRowIcon(e);
    return f;
  }
  _r8a09458668f652(e) {
    return () => {
      this._rce96c207c1abb9(e);
      this._rf037dec2c533d4();
    };
  }
  _rf037dec2c533d4() {
    if (this._picker != null) {
      this._picker.window.visible = false;
    }
  }
  close() {
    this.stopPreview();
    this._rf037dec2c533d4();
    this._r16b76f2246ad53.hideDetachedWindows();
  }
  dispose() {
    if (!this.disposed) {
      this.close();
      if (this._picker != null) {
        this._picker.dispose();
      }
      super.dispose();
      this._picker = null;
      this._buttons.length = 0;
      this._r5b8a583818827b.length = 0;
      this._r314152d652f0d1.clear();
    }
  }
};

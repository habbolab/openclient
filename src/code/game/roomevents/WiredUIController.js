var WiredUIController = class {
  constructor(roomEvents) {
    this.roomEvents = roomEvents;
    this._messageEvents = [
      new WiredEnvironmentMessageEvent((t) => {
        if (t.getParser()._ra295a6edfaa362) {
          this._r78eb1ef52c7d96();
        }
      }),
      new WiredUiOpenConfigurationMessageEvent((t) => {
        this._recb7d27f32f47b = t.getParser().furniId;
        this.roomEvents.send(new WiredUiGetConfigurationMessageComposer(this._recb7d27f32f47b));
      }),
      new WiredUiConfigurationMessageEvent((t) => this.onConfiguration(t.getParser().data)),
      new WiredUiSaveConfigurationResultMessageEvent((t) => {
        let parser = t.getParser();
        this._r5759d82a4f1bad(parser.furniId, parser.errorCode);
      }),
      new WiredUiShowMessageEvent((t) => this._rc80ec5292a3474(t.getParser().data)),
      new WiredUiHideMessageEvent((t) => this._labelViews.get(t.getParser().furniId)?.hide()),
      new WiredUiInputResultMessageEvent((t) => {
        let parser = t.getParser();
        this._labelViews
          .get(parser.furniId)
          ?._r1cc67b248d60eb(
            parser.requestId,
            parser._rae37d8d4b335ac,
            parser.result === WiredUiInputResultMessageParser.ACCEPTED,
            parser.value,
          );
      }),
    ];
    for (let t of this._messageEvents) roomEvents.communication.addHabboConnectionMessageEvent(t);
  }
  static {
    __name(this, "WiredUIController");
  }
  _messageEvents;
  _labelViews = new Map();
  _rc7e6e4cc1425f0 = new Map();
  _r2d5e450fc81173 = null;
  _editing = null;
  _recb7d27f32f47b = 0;
  _rd2cdca9c647562 = 0;
  _r5284bab3f5dbc6 = 0;
  _ra5506a9ca0f061 = null;
  _r29d8d4cc588b63 = false;
  _disposed = false;
  isSupported(e) {
    return (
      (e >= WiredUIConfiguration.NOTIFICATION && e <= WiredUIConfiguration._r83a50c55337c8a) ||
      e === WiredUIConfiguration._r8df93306724445
    );
  }
  onConfiguration(editing) {
    if (editing.furniId !== this._recb7d27f32f47b || !this.isSupported(editing.type)) return;
    this._recb7d27f32f47b = this._rd2cdca9c647562 = 0;
    this._r2d5e450fc81173?.hide();
    this._editing = editing;
    let t = this._rc7e6e4cc1425f0.get(editing.type);
    if (!t) {
      t = new WiredUIConfigurationUI(this, new UbuntuPresetManager(this.roomEvents), editing.type);
      this._rc7e6e4cc1425f0.set(editing.type, t);
    }
    this._r2d5e450fc81173 = t;
    t.show(editing);
  }
  _r478dc4290f7fa6() {
    if (!this._editing || !this.roomEvents.wiredMenu.hasWritePermission) return;
    let e = this._r2d5e450fc81173._ra319a1625a25c6(this._editing.furniId);
    this._rd2cdca9c647562 = e.furniId;
    this.roomEvents.send(new WiredUiSaveConfigurationMessageComposer(e));
  }
  _r5759d82a4f1bad(e, t) {
    if (!(e !== this._rd2cdca9c647562 && e !== this._recb7d27f32f47b)) {
      this._recb7d27f32f47b = this._rd2cdca9c647562 = 0;
      this._r2d5e450fc81173?._ra8c01ae4cfbf61();
      if (t === 0) {
        this._r2d5e450fc81173?.hide();
      } else {
        this.roomEvents.windowManager.alert("${wiredfurni.error.title}", "${wired.ui.error." + t + "}", 0, null);
      }
    }
  }
  _r78eb1ef52c7d96() {
    if (!this._r29d8d4cc588b63 && this._ra5506a9ca0f061 == null) {
      this._ra5506a9ca0f061 = new WiredUISafetyWarningView(this);
    }
  }
  _rbbde012525ef32() {
    this._r29d8d4cc588b63 = true;
    this._r128451e3887f54();
  }
  _r128451e3887f54() {
    this._ra5506a9ca0f061?.dispose();
    this._ra5506a9ca0f061 = null;
  }
  _rc80ec5292a3474(e) {
    if (!this.isSupported(e.type)) return;
    if (e.type !== WiredUIConfiguration._r83a50c55337c8a) {
      this._r78eb1ef52c7d96();
    }
    let t = this._labelViews.get(e.furniId);
    if (!t) {
      let furniId = e.furniId;
      let a = __name((s, o) => this._r0b6872c186fa7a(furniId, s, o), "input");
      if (e.type === WiredUIConfiguration._r83a50c55337c8a) {
        t = new WiredUIKeyboardView(this.roomEvents, a);
      } else {
        if (e.type === WiredUIConfiguration._r8df93306724445) {
          t = new WiredUICutsceneView(this.roomEvents, a);
        } else {
          t = new WiredUIDialogView(this, furniId);
        }
      }
      this._labelViews.set(furniId, t);
    }
    t.show(e);
  }
  _r21bab0cf2d25ba(e) {
    this._r0b6872c186fa7a(e, "close");
  }
  _r0b6872c186fa7a(e, t, r = "") {
    let a = this._labelViews.get(e);
    let s = ++this._r5284bab3f5dbc6;
    if (a?._r2f6d5f4740ea8a(s, t)) {
      this.roomEvents.send(new WiredUiInputMessageComposer(e, s, t, r));
      if (
        a.data.type === WiredUIConfiguration._r83a50c55337c8a ||
        !this.roomEvents._r34a86366c3aa03(a.data.inputPrefix + "." + t)
      ) {
        a._r1cc67b248d60eb(s, t, true, r);
        if (
          t === "close" ||
          a.data.type <= WiredUIConfiguration._r78cb04ab0b45d7 ||
          a.data.type === WiredUIConfiguration._r8df93306724445
        ) {
          a.hide();
        }
      }
    }
  }
  clear() {
    this._r128451e3887f54();
    for (let e of this._labelViews.values()) e.dispose();
    this._labelViews.clear();
    this._r2d5e450fc81173?.hide();
    this._editing = null;
    this._recb7d27f32f47b = this._rd2cdca9c647562 = 0;
  }
  get disposed() {
    return this._disposed;
  }
  dispose() {
    if (!this._disposed) {
      this.clear();
      for (let e of this._messageEvents) this.roomEvents.communication.removeHabboConnectionMessageEvent(e);
      for (let e of this._rc7e6e4cc1425f0.values()) e.dispose();
      this._rc7e6e4cc1425f0.clear();
      this._r2d5e450fc81173 = null;
      this._messageEvents.length = 0;
      this._disposed = true;
    }
  }
};

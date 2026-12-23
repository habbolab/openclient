var WiredUIController = class WiredUIController {
  constructor(roomEvents) {
    this.roomEvents = roomEvents;
    this._messageEvents = [
      new WiredEnvironmentMessageEvent((event) => {
        if (event.getParser()._ra295a6edfaa362) {
          this._r78eb1ef52c7d96();
        }
      }),
      new WiredUiOpenConfigurationMessageEvent((event) => {
        this._recb7d27f32f47b = event.getParser().furniId;
        this.roomEvents.send(new WiredUiGetConfigurationMessageComposer(this._recb7d27f32f47b));
      }),
      new WiredUiConfigurationMessageEvent((event) => this.onConfiguration(event.getParser().data)),
      new WiredUiSaveConfigurationResultMessageEvent((event) => {
        let parser = event.getParser();
        this._r5759d82a4f1bad(parser.furniId, parser.errorCode);
      }),
      new WiredUiShowMessageEvent((event) => this._rc80ec5292a3474(event.getParser().data)),
      new WiredUiHideMessageEvent((event) => this._labelViews.get(event.getParser().furniId)?.hide()),
      new WiredUiInputResultMessageEvent((event) => {
        let parser = event.getParser();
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
    for (let messageEvent of this._messageEvents) roomEvents.communication.addHabboConnectionMessageEvent(messageEvent);
  }
  static {
    __name(this, "WiredUIController");
  }
  static _r3a1008541ce4bc = 6e4;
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
  _r6ebe48a4998703 = 0;
  _disposed = false;
  isSupported(configurationType) {
    return (
      (configurationType >= WiredUIConfiguration.NOTIFICATION &&
        configurationType <= WiredUIConfiguration._r83a50c55337c8a) ||
      configurationType === WiredUIConfiguration._r8df93306724445
    );
  }
  onConfiguration(editing) {
    if (editing.furniId !== this._recb7d27f32f47b || !this.isSupported(editing.type)) return;
    this._recb7d27f32f47b = this._rd2cdca9c647562 = 0;
    this._r2d5e450fc81173?.hide();
    this._editing = editing;
    let configurationUi = this._rc7e6e4cc1425f0.get(editing.type);
    if (!configurationUi) {
      configurationUi = new WiredUIConfigurationUI(this, new UbuntuPresetManager(this.roomEvents), editing.type);
      this._rc7e6e4cc1425f0.set(editing.type, configurationUi);
    }
    this._r2d5e450fc81173 = configurationUi;
    configurationUi.show(editing);
  }
  _r478dc4290f7fa6() {
    if (!this._editing || !this.roomEvents.wiredMenu.hasWritePermission) return;
    let configuration = this._r2d5e450fc81173._ra319a1625a25c6(this._editing.furniId);
    this._rd2cdca9c647562 = configuration.furniId;
    this.roomEvents.send(new WiredUiSaveConfigurationMessageComposer(configuration));
  }
  _r5759d82a4f1bad(furniId, errorCode) {
    if (!(furniId !== this._rd2cdca9c647562 && furniId !== this._recb7d27f32f47b)) {
      this._recb7d27f32f47b = this._rd2cdca9c647562 = 0;
      this._r2d5e450fc81173?._ra8c01ae4cfbf61();
      if (errorCode === 0) {
        this._r2d5e450fc81173?.hide();
      } else {
        this.roomEvents.windowManager.alert(
          "${wiredfurni.error.title}",
          "${wired.ui.error." + errorCode + "}",
          0,
          null,
        );
      }
    }
  }
  _r78eb1ef52c7d96() {
    if (!(
      this._r29d8d4cc588b63 ||
      this._ra5506a9ca0f061 != null ||
      getTimer() < this._r6ebe48a4998703 ||
      (this.roomEvents.sessionDataManager.uiFlags & UiFlagsEnum._r28569598c78557) !== 0
    )) {
      this._ra5506a9ca0f061 = new WiredUISafetyWarningView(this.roomEvents, () => {
        this._r29d8d4cc588b63 = true;
        this._ra5506a9ca0f061 = null;
      });
    }
  }
  _rc80ec5292a3474(data) {
    if (!this.isSupported(data.type)) return;
    if (data.type !== WiredUIConfiguration._r83a50c55337c8a) {
      this._r78eb1ef52c7d96();
    }
    let view = this._labelViews.get(data.furniId);
    if (!view) {
      let furniId = data.furniId;
      let sendInput = __name((input, value) => this._r0b6872c186fa7a(furniId, input, value), "input");
      if (data.type === WiredUIConfiguration._r83a50c55337c8a) {
        view = new WiredUIKeyboardView(this.roomEvents, sendInput);
      } else {
        if (data.type === WiredUIConfiguration._r8df93306724445) {
          view = new WiredUICutsceneView(this.roomEvents, sendInput);
        } else {
          view = new WiredUIDialogView(this, furniId);
        }
      }
      this._labelViews.set(furniId, view);
    }
    view.show(data);
  }
  _r21bab0cf2d25ba(furniId) {
    this._r0b6872c186fa7a(furniId, "close");
  }
  _r0b6872c186fa7a(furniId, input, value = "") {
    let view = this._labelViews.get(furniId);
    let requestId = ++this._r5284bab3f5dbc6;
    if (view?._r2f6d5f4740ea8a(requestId, input)) {
      this.roomEvents.send(new WiredUiInputMessageComposer(furniId, requestId, input, value));
      if (
        view.data.type === WiredUIConfiguration._r83a50c55337c8a ||
        !this.roomEvents._r34a86366c3aa03(view.data.inputPrefix + "." + input)
      ) {
        view._r1cc67b248d60eb(requestId, input, true, value);
        if (
          input === "close" ||
          view.data.type <= WiredUIConfiguration._r78cb04ab0b45d7 ||
          view.data.type === WiredUIConfiguration._r8df93306724445
        ) {
          view.hide();
        }
      }
    }
  }
  clear() {
    if (this._ra5506a9ca0f061 != null) {
      this._r6ebe48a4998703 = getTimer() + WiredUIController._r3a1008541ce4bc;
      this._ra5506a9ca0f061.dispose();
      this._ra5506a9ca0f061 = null;
    }
    for (let view of this._labelViews.values()) view.dispose();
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
      for (let messageEvent of this._messageEvents)
        this.roomEvents.communication.removeHabboConnectionMessageEvent(messageEvent);
      for (let configurationUi of this._rc7e6e4cc1425f0.values()) configurationUi.dispose();
      this._rc7e6e4cc1425f0.clear();
      this._r2d5e450fc81173 = null;
      this._messageEvents.length = 0;
      this._disposed = true;
    }
  }
};

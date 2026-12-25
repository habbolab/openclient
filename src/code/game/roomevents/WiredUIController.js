var WiredUIController = class WiredUIController {
  constructor(roomEvents) {
    this.roomEvents = roomEvents;
    this._messageEvents = [
      new WiredEnvironmentMessageEvent((event) => {
        if (event.getParser().requiresSafetyWarning) {
          this.showSafetyWarning();
        }
      }),
      new WiredUiOpenConfigurationMessageEvent((event) => {
        this._pendingConfigurationFurniId = event.getParser().furniId;
        this.roomEvents.send(new WiredUiGetConfigurationMessageComposer(this._pendingConfigurationFurniId));
      }),
      new WiredUiConfigurationMessageEvent((event) => this.onConfiguration(event.getParser().data)),
      new WiredUiSaveConfigurationResultMessageEvent((event) => {
        let parser = event.getParser();
        this.onSaveConfigurationResult(parser.furniId, parser.errorCode);
      }),
      new WiredUiShowMessageEvent((event) => this.showLabelView(event.getParser().data)),
      new WiredUiHideMessageEvent((event) => this._labelViews.get(event.getParser().furniId)?.hide()),
      new WiredUiInputResultMessageEvent((event) => {
        let parser = event.getParser();
        this._labelViews
          .get(parser.furniId)
          ?.onInputResult(
            parser.requestId,
            parser.inputKey,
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
  static SAFETY_WARNING_COOLDOWN = 6e4;
  _messageEvents;
  _labelViews = new Map();
  _configurationUis = new Map();
  _activeConfigurationUi = null;
  _editing = null;
  _pendingConfigurationFurniId = 0;
  _savingFurniId = 0;
  _lastWiredRequestId = 0;
  _safetyWarningView = null;
  _isSafetyWarningAccepted = false;
  _safetyWarningResumeTime = 0;
  _disposed = false;
  isSupported(configurationType) {
    return (
      (configurationType >= WiredUIConfiguration.NOTIFICATION && configurationType <= WiredUIConfiguration.KEYBOARD) ||
      configurationType === WiredUIConfiguration.CUTSCENE
    );
  }
  onConfiguration(editing) {
    if (editing.furniId !== this._pendingConfigurationFurniId || !this.isSupported(editing.type)) return;
    this._pendingConfigurationFurniId = this._savingFurniId = 0;
    this._activeConfigurationUi?.hide();
    this._editing = editing;
    let configurationUi = this._configurationUis.get(editing.type);
    if (!configurationUi) {
      configurationUi = new WiredUIConfigurationUI(this, new UbuntuPresetManager(this.roomEvents), editing.type);
      this._configurationUis.set(editing.type, configurationUi);
    }
    this._activeConfigurationUi = configurationUi;
    configurationUi.show(editing);
  }
  saveConfiguration() {
    if (!this._editing || !this.roomEvents.wiredMenu.hasWritePermission) return;
    let configuration = this._activeConfigurationUi.getWiredConfiguration(this._editing.furniId);
    this._savingFurniId = configuration.furniId;
    this.roomEvents.send(new WiredUiSaveConfigurationMessageComposer(configuration));
  }
  onSaveConfigurationResult(furniId, errorCode) {
    if (!(furniId !== this._savingFurniId && furniId !== this._pendingConfigurationFurniId)) {
      this._pendingConfigurationFurniId = this._savingFurniId = 0;
      this._activeConfigurationUi?.updateWritePermission();
      if (errorCode === 0) {
        this._activeConfigurationUi?.hide();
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
  showSafetyWarning() {
    if (!(
      this._isSafetyWarningAccepted ||
      this._safetyWarningView != null ||
      getTimer() < this._safetyWarningResumeTime ||
      (this.roomEvents.sessionDataManager.uiFlags & UiFlagsEnum.WIRED_UI_WARNING_IGNORED) !== 0
    )) {
      this._safetyWarningView = new WiredUISafetyWarningView(this.roomEvents, () => {
        this._isSafetyWarningAccepted = true;
        this._safetyWarningView = null;
      });
    }
  }
  showLabelView(data) {
    if (!this.isSupported(data.type)) return;
    if (data.type !== WiredUIConfiguration.KEYBOARD) {
      this.showSafetyWarning();
    }
    let view = this._labelViews.get(data.furniId);
    if (!view) {
      let furniId = data.furniId;
      let sendInput = __name((input, value) => this.submitInput(furniId, input, value), "input");
      if (data.type === WiredUIConfiguration.KEYBOARD) {
        view = new WiredUIKeyboardView(this.roomEvents, sendInput);
      } else {
        if (data.type === WiredUIConfiguration.CUTSCENE) {
          view = new WiredUICutsceneView(this.roomEvents, sendInput);
        } else {
          view = new WiredUIDialogView(this, furniId);
        }
      }
      this._labelViews.set(furniId, view);
    }
    view.show(data);
  }
  closeLabelView(furniId) {
    this.submitInput(furniId, "close");
  }
  submitInput(furniId, input, value = "") {
    let view = this._labelViews.get(furniId);
    let requestId = ++this._lastWiredRequestId;
    if (view?.tryBeginRequest(requestId, input)) {
      this.roomEvents.send(new WiredUiInputMessageComposer(furniId, requestId, input, value));
      if (
        view.data.type === WiredUIConfiguration.KEYBOARD ||
        !this.roomEvents.isInputHandledByServer(view.data.inputPrefix + "." + input)
      ) {
        view.onInputResult(requestId, input, true, value);
        if (
          input === "close" ||
          view.data.type <= WiredUIConfiguration.CONFIRMATION ||
          view.data.type === WiredUIConfiguration.CUTSCENE
        ) {
          view.hide();
        }
      }
    }
  }
  clear() {
    if (this._safetyWarningView != null) {
      this._safetyWarningResumeTime = getTimer() + WiredUIController.SAFETY_WARNING_COOLDOWN;
      this._safetyWarningView.dispose();
      this._safetyWarningView = null;
    }
    for (let view of this._labelViews.values()) view.dispose();
    this._labelViews.clear();
    this._activeConfigurationUi?.hide();
    this._editing = null;
    this._pendingConfigurationFurniId = this._savingFurniId = 0;
  }
  get disposed() {
    return this._disposed;
  }
  dispose() {
    if (!this._disposed) {
      this.clear();
      for (let messageEvent of this._messageEvents)
        this.roomEvents.communication.removeHabboConnectionMessageEvent(messageEvent);
      for (let configurationUi of this._configurationUis.values()) configurationUi.dispose();
      this._configurationUis.clear();
      this._activeConfigurationUi = null;
      this._messageEvents.length = 0;
      this._disposed = true;
    }
  }
};

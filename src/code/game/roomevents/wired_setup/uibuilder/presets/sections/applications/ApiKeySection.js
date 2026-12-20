var ApiKeySection = class extends AbstractSectionPreset {
  static {
    __name(this, "ApiKeySection");
  }
  _onGenerateKey = null;
  _onKeyChange = null;
  _mainContainer = null;
  _buttons = null;
  _generateButton = null;
  _clearButton = null;
  _copyButton = null;
  _key = null;
  constructor(roomEvents, presetManager, wiredStyle) {
    super(roomEvents, presetManager, wiredStyle);
  }
  setupPreset(isWrite, onGenerateKey, onKeyChange = null) {
    this._onGenerateKey = onGenerateKey;
    this._onKeyChange = onKeyChange;
    this._generateButton = this._presetManager.createButton("${wiredfurni.params.web_api.generate}", onGenerateKey);
    this._clearButton = this._presetManager.createButton("${wiredfurni.params.web_api.clear}", this.onClearKey);
    this._copyButton = this._presetManager.createButton("${wiredfurni.params.web_api.copy}", this.onCopyKey);
    this._buttons = this._presetManager.createButtonRow([this._generateButton, this._clearButton, this._copyButton]);
    let textAreaParam = new TextAreaParam(30, -1, -1, -1, -1, "", null, null, false, true);
    this._key = this._presetManager.createTextArea(textAreaParam);
    this._mainContainer = this._presetManager.createSimpleListView(true, [this._buttons, this._key]);
    let title = isWrite ? "${wiredfurni.params.web_api.write.title}" : "${wiredfurni.params.web_api.read.title}";
    this.initializeSection(title, this._mainContainer);
  }
  set key(key) {
    this._key.text = key;
    this.onKeyTextChanged();
  }
  get key() {
    return this._key.text;
  }
  dispose() {
    if (!this.disposed) {
      super.dispose();
      this._onGenerateKey = null;
      this._onKeyChange = null;
      this._mainContainer = null;
      this._buttons = null;
      this._generateButton = null;
      this._clearButton = null;
      this._copyButton = null;
      this._key = null;
    }
  }
  onClearKey = __name(() => {
    this._key.text = "";
    this.onKeyTextChanged();
  }, "onClearKey");
  onCopyKey = __name(() => {
    System.setClipboard(this._key.text);
    this._roomEvents.notifications.addItem("${notification.wired.copied_api_key}", NotificationType.WIRED);
  }, "onCopyKey");
  onKeyTextChanged() {
    if (this._key.text.length > 0) {
      this._generateButton.buttonText = "${wiredfurni.params.web_api.regenerate}";
      this._clearButton.disabled = false;
      this._copyButton.disabled = false;
    } else {
      this._generateButton.buttonText = "${wiredfurni.params.web_api.generate}";
      this._clearButton.disabled = true;
      this._copyButton.disabled = true;
    }
    this._onKeyChange?.(this._key.text);
  }
};

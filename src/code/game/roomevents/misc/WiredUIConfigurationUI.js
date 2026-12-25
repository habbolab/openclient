var WiredUIConfigurationUI = class WiredUIConfigurationUI extends AbstractUbuntuWiredUI {
  constructor(controller, presetManager, configurationType) {
    super(controller.roomEvents, presetManager);
    this._controller = controller;
    let isCutscene = configurationType === WiredUIConfiguration.CUTSCENE;
    let isKeyboard = configurationType === WiredUIConfiguration.KEYBOARD;
    this._editor = isCutscene
      ? presetManager.createCutsceneEditorPreset()
      : isKeyboard
        ? presetManager.createWiredUIKeyboardEditorPreset()
        : presetManager.createWiredUIDialogEditorPreset();
    let sections = [];
    if (isCutscene) {
      let section = presetManager.createSection("", this._editor);
      section.headerVisible = false;
      sections.push(section);
    } else {
      let textParam = new TextParam(TextParam.MODE_MULTILINE);
      textParam.textColor = presetManager.wiredStyle.softTextColor;
      this._suggestionCount = presetManager.createTextInput(new TextInputParam("", 64, null, -1, "a-zA-Z_0-9 "));
      this._suggestionCount.addListener((text) => {
        let normalizedText = text.replaceAll(" ", "_").toLowerCase();
        if (text !== normalizedText) {
          this._suggestionCount.text = normalizedText;
        }
      });
      let section = presetManager.createSection(
        "${wired.ui.window_id}",
        presetManager.createSimpleListView(true, [
          presetManager.createText("${wired.ui.window_id.description}", textParam),
          this._suggestionCount,
        ]),
        SectionParam.COLLAPSED,
      );
      sections.push(
        presetManager.createSection(
          "${wired.ui.editor.title}",
          presetManager.createSimpleListView(true, [
            presetManager.createText(
              isKeyboard ? "${wired.ui.keyboard.editor.description}" : "${wired.ui.editor.description}",
              textParam,
            ),
            this._editor,
          ]),
        ),
        section,
      );
    }
    sections.push(this.footerPreset);
    let frameWidth = isCutscene ? 580 : isKeyboard ? 460 : 400;
    let scrollParams = null;
    if (isKeyboard || isCutscene) {
      let desktop = this.roomEvents.windowManager.getDesktop(1);
      scrollParams = new ListScrollParams(false, 0, Math.max(160, desktop.height - 80), isCutscene, true);
      frameWidth = Math.min(frameWidth, desktop.width - 24);
    }
    this.framePreset = presetManager.createFramePreset(
      sections,
      this.onCloseClicked,
      null,
      -1,
      false,
      false,
      scrollParams,
    );
    this.framePreset.resizeToWidth(frameWidth);
    this.framePreset.title = "${wired.ui.configuration.title." + configurationType + "}";
  }
  static {
    __name(this, "WiredUIConfigurationUI");
  }
  static _lastWindowPosition = null;
  _editor;
  _suggestionCount = null;
  show(data) {
    this._editor.show(data);
    if (this._suggestionCount) {
      this._suggestionCount.text = data.uniqueGroupOverrideId;
    }
    this.updateWritePermission();
    this.showFrame();
    if (WiredUIConfigurationUI._lastWindowPosition) {
      this.window.position = WiredUIConfigurationUI._lastWindowPosition;
    }
  }
  getWiredConfiguration(furniId) {
    let configuration = this._editor.getWiredConfiguration();
    configuration.furniId = furniId;
    configuration.uniqueGroupOverrideId = this._suggestionCount?.text ?? "";
    return configuration;
  }
  onSaveClicked = __name(() => this._controller.saveConfiguration(), "onSaveClicked");
  updateWritePermission() {
    let hasWritePermission = this.roomEvents.wiredMenu.hasWritePermission;
    this.footerPreset.saveButtonDisabled = !hasWritePermission;
    this._editor.editable = hasWritePermission;
    if (this._suggestionCount) {
      WindowUtils.disableSection(this._suggestionCount.window, !hasWritePermission);
    }
  }
  hide() {
    this._editor.finishEditing(false);
    if (this.isShowing()) {
      WiredUIConfigurationUI._lastWindowPosition = this.window.position;
    }
    super.hide();
  }
  get isRememberLocation() {
    return true;
  }
  get isBoundToParentRect() {
    return true;
  }
};

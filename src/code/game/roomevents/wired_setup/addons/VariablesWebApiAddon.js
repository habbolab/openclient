var VariablesWebApiAddon = class VariablesWebApiAddon extends DefaultAddonType {
  static {
    __name(this, "VariablesWebApiAddon");
  }
  static MASS_DELETION_CHECKBOX_ID = 0;
  _usageWarningSection = null;
  _readKeySection = null;
  _writeKeySection = null;
  _permissions = null;
  _ignoreCheckboxEvents = false;
  get code() {
    return AddonCodes.VARIABLES_WEB_API;
  }
  get inputMode() {
    return DefaultAddonType.INPUTS_TYPE_UI_BUILDER;
  }
  onInit(userDefinedRoomEvents) {
    super.onInit(userDefinedRoomEvents);
    userDefinedRoomEvents.communication.addHabboConnectionMessageEvent(
      new WiredWebApiKeyResultEvent(this.onWiredApiKeyResultEvent),
    );
  }
  buildInputs(presetManager, wiredStyle, wiredUIBuilder) {
    this._usageWarningSection = presetManager.createUsageWarningSection("${wiredfurni.params.web_api.usage_info}");
    this._readKeySection = presetManager.createApiKeySection(false, this.onClickGeneratedReadKey);
    this._writeKeySection = presetManager.createApiKeySection(
      true,
      this.onClickGeneratedWriteKey,
      this.onWriteKeyChange,
    );
    let textParam = new TextParam(TextParam.MODE_MULTILINE);
    textParam.textColor = wiredStyle.softTextColor;
    let text = presetManager.createText("${wiredfurni.params.web_api.permissions.bulk_delete.info}", textParam);
    let checkboxOptionParam = new CheckboxOptionParam(
      "${wiredfurni.params.web_api.permissions.bulk_delete}",
      VariablesWebApiAddon.MASS_DELETION_CHECKBOX_ID,
      null,
      text,
    );
    this._permissions = presetManager.createCheckboxGroup([checkboxOptionParam], this.onChangeCheckbox);
    let section = presetManager.createSection("${wiredfurni.params.web_api.permissions}", this._permissions);
    wiredUIBuilder.addElements(this._usageWarningSection, this._readKeySection, this._writeKeySection, section);
  }
  onEditStart(triggerable) {
    this._readKeySection.key = triggerable.getString(0);
    this._writeKeySection.key = triggerable.getString(1);
    this._ignoreCheckboxEvents = true;
    this._permissions.get(VariablesWebApiAddon.MASS_DELETION_CHECKBOX_ID).selected = triggerable.getBoolean(
      VariablesWebApiAddon.MASS_DELETION_CHECKBOX_ID,
    );
    this._ignoreCheckboxEvents = false;
    this.onWriteKeyChange(this._writeKeySection.key);
  }
  readStringParamFromForm() {
    return `${this._readKeySection.key}	${this._writeKeySection.key}`;
  }
  readIntParamsFromForm() {
    return [
      this._writeKeySection.key.length > 0 &&
      this._permissions.get(VariablesWebApiAddon.MASS_DELETION_CHECKBOX_ID).selected
        ? 1
        : 0,
    ];
  }
  get widthModifier() {
    return 1.4;
  }
  onChangeCheckbox = __name((checkboxId, selected) => {
    if (!this._ignoreCheckboxEvents && selected && checkboxId === VariablesWebApiAddon.MASS_DELETION_CHECKBOX_ID) {
      let confirmWindow = this.roomEvents.windowManager.confirm(
        "${wiredfurni.params.web_api.permissions.bulk_delete.warning.title}",
        "${wiredfurni.params.web_api.permissions.bulk_delete.warning.desc}",
        0,
        (resultWindow, windowEvent) => {
          resultWindow.dispose();
          if (windowEvent.type !== WindowEvent.WINDOW_EVENT_OK && !this._permissions.disposed) {
            this._permissions.get(checkboxId).selected = false;
          }
        },
      );
      if (confirmWindow != null) {
        confirmWindow.titleBarColor = 13909337;
      }
    }
  }, "onChangeCheckbox");
  onWriteKeyChange = __name((key) => {
    // patch 019-web-api-write-key-before-permissions
    if (!(this._permissions == null || this._permissions.disposed)) {
      this._permissions.get(VariablesWebApiAddon.MASS_DELETION_CHECKBOX_ID).disabled = key.length === 0;
    }
    // end patch 019-web-api-write-key-before-permissions
  }, "onWriteKeyChange");
  get currentWiredId() {
    return this.roomEvents.wiredCtrl.getCurrentWiredId();
  }
  onClickGeneratedReadKey = __name(() => {
    this.roomEvents.send(new WiredGenerateWebApiKeyMessageComposer(this.currentWiredId, true));
  }, "onClickGeneratedReadKey");
  onClickGeneratedWriteKey = __name(() => {
    this.roomEvents.send(new WiredGenerateWebApiKeyMessageComposer(this.currentWiredId, false));
  }, "onClickGeneratedWriteKey");
  onWiredApiKeyResultEvent = __name((event) => {
    let parser = event.getParser();
    if (parser.wiredId === this.currentWiredId) {
      if (parser.isReadKey) {
        this._readKeySection.key = parser.key;
      } else {
        this._writeKeySection.key = parser.key;
      }
    }
  }, "onWiredApiKeyResultEvent");
};

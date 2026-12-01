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
  onInit(e) {
    super.onInit(e);
    e.communication.addHabboConnectionMessageEvent(new WiredWebApiKeyResultEvent(this.onWiredApiKeyResultEvent));
  }
  buildInputs(e, r, t) {
    this._usageWarningSection = e.createUsageWarningSection("${wiredfurni.params.web_api.usage_info}");
    this._readKeySection = e.createApiKeySection(false, this.onClickGeneratedReadKey);
    this._writeKeySection = e.createApiKeySection(true, this.onClickGeneratedWriteKey, this.onWriteKeyChange);
    let i = new TextParam(TextParam.MODE_MULTILINE);
    i.textColor = r.softTextColor;
    let s = e.createText("${wiredfurni.params.web_api.permissions.bulk_delete.info}", i);
    let o = new CheckboxOptionParam(
      "${wiredfurni.params.web_api.permissions.bulk_delete}",
      VariablesWebApiAddon.MASS_DELETION_CHECKBOX_ID,
      null,
      s,
    );
    this._permissions = e.createCheckboxGroup([o], this.onChangeCheckbox);
    let d = e.createSection("${wiredfurni.params.web_api.permissions}", this._permissions);
    t.addElements(this._usageWarningSection, this._readKeySection, this._writeKeySection, d);
  }
  onEditStart(e) {
    this._readKeySection.key = e.getString(0);
    this._writeKeySection.key = e.getString(1);
    this._ignoreCheckboxEvents = true;
    this._permissions.get(VariablesWebApiAddon.MASS_DELETION_CHECKBOX_ID).selected = e.getBoolean(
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
  onChangeCheckbox = __name((e, r) => {
    if (!this._ignoreCheckboxEvents && r && e === VariablesWebApiAddon.MASS_DELETION_CHECKBOX_ID) {
      let t = this.roomEvents.windowManager.confirm(
        "${wiredfurni.params.web_api.permissions.bulk_delete.warning.title}",
        "${wiredfurni.params.web_api.permissions.bulk_delete.warning.desc}",
        0,
        (i, s) => {
          i.dispose();
          if (s.type !== WindowEvent.WINDOW_EVENT_OK && !this._permissions.disposed) {
            this._permissions.get(e).selected = false;
          }
        },
      );
      if (t != null) {
        t.titleBarColor = 13909337;
      }
    }
  }, "onChangeCheckbox");
  onWriteKeyChange = __name((e) => {
    // patch 019-web-api-write-key-before-permissions
    if (!(this._permissions == null || this._permissions.disposed)) {
      this._permissions.get(VariablesWebApiAddon.MASS_DELETION_CHECKBOX_ID).disabled = e.length === 0;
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
  onWiredApiKeyResultEvent = __name((e) => {
    let r = e.getParser();
    if (r.wiredId === this.currentWiredId) {
      if (r.isReadKey) {
        this._readKeySection.key = r.key;
      } else {
        this._writeKeySection.key = r.key;
      }
    }
  }, "onWiredApiKeyResultEvent");
};

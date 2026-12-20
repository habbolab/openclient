var PetRenameView = class {
  constructor(host, connection, petId, petName, onRenamed) {
    this._host = host;
    this._connection = connection;
    this._petId = petId;
    this._petName = petName;
    this._onRenamed = onRenamed;
  }
  static {
    __name(this, "PetRenameView");
  }
  _window = null;
  _input = null;
  _submit = null;
  _purchasePending = false;
  _result = new RenamePetResultEvent((e) => {
    if (e instanceof RenamePetResultEvent) {
      this.onResult(e);
    }
  });
  get isOpen() {
    return this._window != null;
  }
  open() {
    let content = this._host.assets?.getAssetByName("name_configuration_xml")?.content;
    if (!(content instanceof xmlFactory)) return false;
    this._window = this._host.windowManager?.buildFromXML(content, 1);
    this._input = this._window?.findChildByName("name_input");
    this._submit = this._window?.findChildByName("save_button") ?? null;
    if (this._window == null || this._input == null || this._submit == null) {
      this.dispose();
      return false;
    }
    let childByName = this._window.findChildByName("configuration_title");
    let childByName2 = this._window.findChildByName("configuration_label");
    if (childByName != null) {
      childByName.caption =
        this._host.localizations?.getLocalization("infostand.pet.rename.title", "Rename pet") ?? "Rename pet";
    }
    if (childByName2 != null) {
      childByName2.caption =
        this._host.localizations?.getLocalization("infostand.pet.rename.name", "New name") ?? "New name";
    }
    this._window.center();
    this._window.procedure = this.onWindowEvent;
    this._input.text = this._petName;
    this._submit.disable();
    this._input.focus();
    this._input.setSelection(0, this._petName.length);
    this._connection.addMessageEvent(this._result);
    return true;
  }
  dispose() {
    this._connection.removeMessageEvent(this._result);
    this._window?.dispose();
    this._window = null;
    this._input = null;
    this._submit = null;
    this._purchasePending = false;
  }
  onWindowEvent = __name((e, t) => {
    if (e instanceof WindowEvent)
      if (e.type === WindowEvent.WINDOW_EVENT_CHANGE && t === this._input) {
        let r = this._input?.text.trim();
        if (r && r !== this._petName && !this._purchasePending) {
          this._submit?.enable();
        } else {
          this._submit?.disable();
        }
      } else if (e.type === WindowMouseEvent.CLICK && t === this._submit) {
        this.submit();
      } else {
        if (
          e instanceof WindowKeyboardEvent &&
          e.type === WindowKeyboardEvent.WINDOW_EVENT_KEY_UP &&
          e.keyCode === 13
        ) {
          this.submit();
        } else {
          if (
            (e.type === WindowMouseEvent.CLICK && t === this._window?.findChildByName("cancel_button")) ||
            (e instanceof WindowKeyboardEvent && e.type === WindowKeyboardEvent.WINDOW_EVENT_KEY_UP && e.keyCode === 27)
          ) {
            if (!this._purchasePending) {
              this.dispose();
            }
          }
        }
      }
  }, "onWindowEvent");
  submit() {
    if (this._purchasePending || this._input == null) return;
    let e = this._input.text.trim();
    if (!(e.length === 0 || e === this._petName)) {
      this._purchasePending = this._connection.send(new RenamePetComposer(this._petId, e));
      if (this._purchasePending) {
        this._submit?.disable();
      }
    }
  }
  onResult(event) {
    let parser = event.getParser();
    if (!(!this._purchasePending || parser.petId !== this._petId)) {
      if (parser.success) {
        this.dispose();
        this._onRenamed();
      } else {
        this._purchasePending = false;
        if (this._input != null) {
          this._input.text = this._petName;
        }
        this._submit?.disable();
        this._host.windowManager?.alert(
          this._host.localizations?.getLocalization("infostand.pet.rename.title", "Rename pet") ?? "Rename pet",
          this._host.localizations?.getLocalization(
            "infostand.pet.rename.rejected",
            "That pet name could not be saved.",
          ) ?? "That pet name could not be saved.",
          0,
          null,
        );
      }
    }
  }
};

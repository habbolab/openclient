var PetCommandsMessageParser = class {
  static {
    __name(this, "PetCommandsMessageParser");
  }
  _petId = -1;
  _allCommands = null;
  _enabledCommands = null;
  get petId() {
    return this._petId;
  }
  get allCommands() {
    return this._allCommands;
  }
  get enabledCommands() {
    return this._enabledCommands;
  }
  flush() {
    this._petId = -1;
    this._allCommands = null;
    this._enabledCommands = null;
    return true;
  }
  parse(e) {
    if (!e) return false;
    this._petId = e.readInteger();
    let t = e.readInteger();
    for (this._allCommands = []; t-- > 0;) this._allCommands.push(e.readInteger());
    let r = e.readInteger();
    for (this._enabledCommands = []; r-- > 0;) this._enabledCommands.push(e.readInteger());
    return true;
  }
};

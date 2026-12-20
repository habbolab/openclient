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
  parse(wrapper) {
    if (!wrapper) return false;
    this._petId = wrapper.readInteger();
    let allCommandCount = wrapper.readInteger();
    for (this._allCommands = []; allCommandCount-- > 0;) this._allCommands.push(wrapper.readInteger());
    let enabledCommandCount = wrapper.readInteger();
    for (this._enabledCommands = []; enabledCommandCount-- > 0;) this._enabledCommands.push(wrapper.readInteger());
    return true;
  }
};

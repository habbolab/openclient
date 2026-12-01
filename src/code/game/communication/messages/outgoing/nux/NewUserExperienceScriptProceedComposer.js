var NewUserExperienceScriptProceedComposer = class {
  static {
    __name(this, "NewUserExperienceScriptProceedComposer");
  }
  _array = [];
  get disposed() {
    return false;
  }
  getMessageArray() {
    return this._array;
  }
  dispose() {
    this._array = [];
  }
};

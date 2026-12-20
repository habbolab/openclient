var UpdateVariableMessageComposer = class {
  static {
    __name(this, "UpdateVariableMessageComposer");
  }
  _data = [];
  constructor(wiredId, intParams, variableIds, stringParam, stuffIds, stuffIds2, furniSources, userSources) {
    this._data.push(wiredId);
    this._data.push(intParams.length);
    for (let f of intParams) this._data.push(f);
    this._data.push(stringParam);
    this._data.push(stuffIds.length);
    for (let f of stuffIds) this._data.push(f);
    this._data.push(furniSources.length);
    for (let f of furniSources) this._data.push(f);
    this._data.push(userSources.length);
    for (let f of userSources) this._data.push(f);
    this._data.push(variableIds.length);
    for (let f of variableIds) this._data.push(f);
    this._data.push(stuffIds2.length);
    for (let f of stuffIds2) this._data.push(f);
  }
  get disposed() {
    return false;
  }
  getMessageArray() {
    return this._data ?? [];
  }
  dispose() {
    this._data = null;
  }
};

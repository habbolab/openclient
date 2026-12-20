var UpdateSelectorMessageComposer = class {
  static {
    __name(this, "UpdateSelectorMessageComposer");
  }
  _data = [];
  constructor(
    wiredId,
    intParams,
    variableIds,
    stringParam,
    stuffIds,
    stuffIds2,
    filterField,
    inverseField,
    furniSources,
    userSources,
  ) {
    this._data.push(wiredId);
    this._data.push(intParams.length);
    for (let b of intParams) this._data.push(b);
    this._data.push(stringParam);
    this._data.push(stuffIds.length);
    for (let b of stuffIds) this._data.push(b);
    this._data.push(filterField);
    this._data.push(inverseField);
    this._data.push(furniSources.length);
    for (let b of furniSources) this._data.push(b);
    this._data.push(userSources.length);
    for (let b of userSources) this._data.push(b);
    this._data.push(variableIds.length);
    for (let b of variableIds) this._data.push(b);
    this._data.push(stuffIds2.length);
    for (let b of stuffIds2) this._data.push(b);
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

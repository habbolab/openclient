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
    for (let intParam of intParams) this._data.push(intParam);
    this._data.push(stringParam);
    this._data.push(stuffIds.length);
    for (let stuffId of stuffIds) this._data.push(stuffId);
    this._data.push(filterField);
    this._data.push(inverseField);
    this._data.push(furniSources.length);
    for (let furniSource of furniSources) this._data.push(furniSource);
    this._data.push(userSources.length);
    for (let userSource of userSources) this._data.push(userSource);
    this._data.push(variableIds.length);
    for (let variableId of variableIds) this._data.push(variableId);
    this._data.push(stuffIds2.length);
    for (let stuffId2 of stuffIds2) this._data.push(stuffId2);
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

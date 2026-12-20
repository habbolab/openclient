var UpdateConditionMessageComposer = class {
  static {
    __name(this, "UpdateConditionMessageComposer");
  }
  _data = [];
  constructor(
    wiredId,
    intParams,
    variableIds,
    stringParam,
    stuffIds,
    stuffIds2,
    quantifier,
    furniSources,
    userSources,
  ) {
    this._data.push(wiredId);
    this._data.push(intParams.length);
    for (let l of intParams) this._data.push(l);
    this._data.push(stringParam);
    this._data.push(stuffIds.length);
    for (let l of stuffIds) this._data.push(l);
    this._data.push(quantifier);
    this._data.push(furniSources.length);
    for (let l of furniSources) this._data.push(l);
    this._data.push(userSources.length);
    for (let l of userSources) this._data.push(l);
    this._data.push(variableIds.length);
    for (let l of variableIds) this._data.push(l);
    this._data.push(stuffIds2.length);
    for (let l of stuffIds2) this._data.push(l);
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

var WiredUserAction = class WiredUserAction {
  constructor(name, code, hasExtra = false, extraIdToString = null, extraStringToId = null) {
    this._name = name;
    this._code = code;
    this._hasExtra = hasExtra;
    this._extraIdToString = extraIdToString;
    this._extraStringToId = extraStringToId;
  }
  static {
    __name(this, "WiredUserAction");
  }
  static allWiredUserActions = [
    new WiredUserAction("wave", 0),
    new WiredUserAction("blow", 1),
    new WiredUserAction("laugh", 2),
    new WiredUserAction("respect", 3),
    new WiredUserAction("awake", 4),
    new WiredUserAction("sleep", 5),
    new WiredUserAction("sit", 6),
    new WiredUserAction("stand", 7),
    new WiredUserAction("lay", 8),
    new WiredUserAction(
      "sign",
      10,
      true,
      (extraId) => extraId.toString(),
      (extraString) => Number.parseInt(extraString, 10),
    ),
    new WiredUserAction(
      "dance",
      11,
      true,
      (extraId) => `dance ${extraId}`,
      (extraString) => Number.parseInt(extraString.split(" ")[1] ?? "0", 10),
    ),
    new WiredUserAction("67", 67),
  ];
  get name() {
    return this._name;
  }
  get code() {
    return this._code;
  }
  get hasExtra() {
    return this._hasExtra;
  }
  convertCodeToExtraString(extraId) {
    return this._extraIdToString?.(extraId) ?? "";
  }
  convertExtraStringToCode(extraString) {
    return this._extraStringToId?.(extraString) ?? 0;
  }
};

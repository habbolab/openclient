var CompetitionEntrySubmitResultMessageParser = class {
  static {
    __name(this, "CompetitionEntrySubmitResultMessageParser");
  }
  static ASK_FOR_ACCEPT_RULES = 6;
  static ASK_FOR_CONFIRM = 2;
  static ASK_FOR_SUBMIT = 1;
  static PREREQUISITES_NOT_MET = 3;
  static ROOM_DOOR_NOT_OPEN = 4;
  static ROOM_TOO_OLD = 5;
  static SUBMITTED = 0;
  _goalId = 0;
  _goalCode = "";
  _result = 0;
  _requiredFurnis = null;
  _missingFurnis = null;
  flush() {
    this._requiredFurnis = null;
    this._missingFurnis = null;
    return true;
  }
  parse(wrapper) {
    this._goalId = wrapper.readInteger();
    this._goalCode = wrapper.readString();
    this._result = wrapper.readInteger();
    this._requiredFurnis = [];
    let count = wrapper.readInteger();
    for (let i = 0; i < count; i++) this._requiredFurnis.push(wrapper.readString());
    this._missingFurnis = new Map();
    count = wrapper.readInteger();
    for (let i = 0; i < count; i++) this._missingFurnis.set(wrapper.readString(), "");
    return true;
  }
  get goalId() {
    return this._goalId;
  }
  get goalCode() {
    return this._goalCode;
  }
  get result() {
    return this._result;
  }
  get requiredFurnis() {
    return this._requiredFurnis;
  }
  isMissing(furniName) {
    return this._missingFurnis?.has(furniName) ?? false;
  }
};

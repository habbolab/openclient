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
  parse(e) {
    this._goalId = e.readInteger();
    this._goalCode = e.readString();
    this._result = e.readInteger();
    this._requiredFurnis = [];
    let t = e.readInteger();
    for (let r = 0; r < t; r++) this._requiredFurnis.push(e.readString());
    this._missingFurnis = new Map();
    t = e.readInteger();
    for (let r = 0; r < t; r++) this._missingFurnis.set(e.readString(), "");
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
  isMissing(e) {
    return this._missingFurnis?.has(e) ?? false;
  }
};

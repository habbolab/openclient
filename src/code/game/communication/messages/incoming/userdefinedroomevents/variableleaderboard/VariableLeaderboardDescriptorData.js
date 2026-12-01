var VariableLeaderboardDescriptorData = class VariableLeaderboardDescriptorData {
  static {
    __name(this, "VariableLeaderboardDescriptorData");
  }
  static PAGE_SIZE_OPTIONS = [10, 15, 20];
  _overlayInstanceId;
  _queryRevision;
  _title;
  _description;
  _location;
  _sortMode;
  _pageSizeOption;
  _columns;
  _choices;
  _defaultVariableId;
  constructor(e, t, r, a, s, o, d, c, f, l) {
    this._overlayInstanceId = e | 0;
    this._queryRevision = t | 0;
    this._title = r;
    this._description = a;
    this._location = s;
    this._sortMode = o | 0;
    this._pageSizeOption = l | 0;
    this._columns = d.slice();
    this._choices = c.slice();
    this._defaultVariableId = f;
  }
  static fromMessage(e) {
    let t = e.readInteger();
    let r = e.readInteger();
    let a = e.readString();
    let s = e.readString();
    let o = new VariableLeaderboardLocationData(e.readInteger(), e.readInteger(), e.readInteger(), e.readInteger());
    let d = e.readInteger();
    let c = e.readInteger();
    if (c < 1 || c > 4) return null;
    let f = [];
    for (let _ = 0; _ < c; _++)
      f.push(new VariableLeaderboardColumnData(e.readInteger(), e.readString(), e.readInteger()));
    let l = e.readInteger();
    if (l < 0 || l > 10) return null;
    let b = [];
    for (let _ = 0; _ < l; _++) b.push(new VariableLeaderboardChoiceData(e.readString(), e.readString()));
    return new VariableLeaderboardDescriptorData(t, r, a, s, o, d, f, b, e.readString(), e.readInteger());
  }
  get overlayInstanceId() {
    return this._overlayInstanceId;
  }
  get queryRevision() {
    return this._queryRevision;
  }
  get title() {
    return this._title;
  }
  get description() {
    return this._description;
  }
  get location() {
    return this._location;
  }
  get sortMode() {
    return this._sortMode;
  }
  get columns() {
    return this._columns.slice();
  }
  get pageSizeOption() {
    return this._pageSizeOption;
  }
  get entriesPerPage() {
    return VariableLeaderboardDescriptorData.PAGE_SIZE_OPTIONS[this._pageSizeOption];
  }
  get choices() {
    return this._choices.slice();
  }
  get defaultVariableId() {
    return this._defaultVariableId;
  }
};

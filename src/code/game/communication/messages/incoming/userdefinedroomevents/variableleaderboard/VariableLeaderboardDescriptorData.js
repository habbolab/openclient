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
  constructor(e, t, title, description, location, o, d, c, defaultVariableId, l) {
    this._overlayInstanceId = e | 0;
    this._queryRevision = t | 0;
    this._title = title;
    this._description = description;
    this._location = location;
    this._sortMode = o | 0;
    this._pageSizeOption = l | 0;
    this._columns = d.slice();
    this._choices = c.slice();
    this._defaultVariableId = defaultVariableId;
  }
  static fromMessage(wrapper) {
    let t = wrapper.readInteger();
    let r = wrapper.readInteger();
    let a = wrapper.readString();
    let s = wrapper.readString();
    let variableLeaderboardLocationData = new VariableLeaderboardLocationData(
      wrapper.readInteger(),
      wrapper.readInteger(),
      wrapper.readInteger(),
      wrapper.readInteger(),
    );
    let d = wrapper.readInteger();
    let c = wrapper.readInteger();
    if (c < 1 || c > 4) return null;
    let f = [];
    for (let i = 0; i < c; i++)
      f.push(new VariableLeaderboardColumnData(wrapper.readInteger(), wrapper.readString(), wrapper.readInteger()));
    let l = wrapper.readInteger();
    if (l < 0 || l > 10) return null;
    let b = [];
    for (let i = 0; i < l; i++) b.push(new VariableLeaderboardChoiceData(wrapper.readString(), wrapper.readString()));
    return new VariableLeaderboardDescriptorData(
      t,
      r,
      a,
      s,
      variableLeaderboardLocationData,
      d,
      f,
      b,
      wrapper.readString(),
      wrapper.readInteger(),
    );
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

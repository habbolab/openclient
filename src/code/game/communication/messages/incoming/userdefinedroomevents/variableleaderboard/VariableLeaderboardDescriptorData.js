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
  constructor(
    overlayInstanceId,
    queryRevision,
    title,
    description,
    location,
    sortMode,
    columns,
    choices,
    defaultVariableId,
    pageSizeOption,
  ) {
    this._overlayInstanceId = overlayInstanceId | 0;
    this._queryRevision = queryRevision | 0;
    this._title = title;
    this._description = description;
    this._location = location;
    this._sortMode = sortMode | 0;
    this._pageSizeOption = pageSizeOption | 0;
    this._columns = columns.slice();
    this._choices = choices.slice();
    this._defaultVariableId = defaultVariableId;
  }
  static fromMessage(wrapper) {
    let overlayInstanceId = wrapper.readInteger();
    let queryRevision = wrapper.readInteger();
    let title = wrapper.readString();
    let description = wrapper.readString();
    let variableLeaderboardLocationData = new VariableLeaderboardLocationData(
      wrapper.readInteger(),
      wrapper.readInteger(),
      wrapper.readInteger(),
      wrapper.readInteger(),
    );
    let sortMode = wrapper.readInteger();
    let columnCount = wrapper.readInteger();
    if (columnCount < 1 || columnCount > 4) return null;
    let columns = [];
    for (let i = 0; i < columnCount; i++)
      columns.push(
        new VariableLeaderboardColumnData(wrapper.readInteger(), wrapper.readString(), wrapper.readInteger()),
      );
    let choiceCount = wrapper.readInteger();
    if (choiceCount < 0 || choiceCount > 10) return null;
    let choices = [];
    for (let i = 0; i < choiceCount; i++)
      choices.push(new VariableLeaderboardChoiceData(wrapper.readString(), wrapper.readString()));
    return new VariableLeaderboardDescriptorData(
      overlayInstanceId,
      queryRevision,
      title,
      description,
      variableLeaderboardLocationData,
      sortMode,
      columns,
      choices,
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

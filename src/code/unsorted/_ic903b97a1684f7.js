var _ic903b97a1684f7 = class _ic903b97a1684f7 {
  static {
    __name(this, "_ic903b97a1684f7");
  }
  static OPERAND_LITERAL = 0;
  static OPERAND_VARIABLE = 1;
  static NULL_VARIABLE_ID = "0";
  _title;
  _description;
  _columns;
  _sortMode;
  _pageSizeOption;
  _r14c1acbe8fa514;
  _ree725191b5531b;
  _r5195fdb009a0b4;
  _r917b93e57af7a9;
  _r57cc4494cc74ab;
  _r06d3282ec7a43d;
  _r805a1f4010596c;
  _location;
  constructor(e, t, r, a, s, o, d, c, f, l, b, _, u = 0) {
    if (e == null || t == null || r == null || o == null || f == null || l == null || b == null || _ == null)
      throw new ArgumentError("Variable leaderboard configuration fields must not be null.");
    this._title = e;
    this._description = t;
    this._columns = r.slice();
    this._sortMode = a | 0;
    this._pageSizeOption = u | 0;
    this._r14c1acbe8fa514 = !!s;
    this._ree725191b5531b = o;
    this._r5195fdb009a0b4 = !!d;
    this._r917b93e57af7a9 = c | 0;
    this._r57cc4494cc74ab = f;
    this._r06d3282ec7a43d = l;
    this._r805a1f4010596c = _ic903b97a1684f7._re2eeb71d73bd08(b);
    this._location = _;
  }
  get title() {
    return this._title;
  }
  get description() {
    return this._description;
  }
  get columns() {
    return this._columns.slice();
  }
  get sortMode() {
    return this._sortMode;
  }
  get filterEnabled() {
    return this._r14c1acbe8fa514;
  }
  get pageSizeOption() {
    return this._pageSizeOption;
  }
  get entriesPerPage() {
    return VariableLeaderboardDescriptorData.PAGE_SIZE_OPTIONS[this._pageSizeOption];
  }
  setPageSizeOption(e) {
    this._pageSizeOption = e | 0;
  }
  get filterVariableId() {
    return this._ree725191b5531b;
  }
  get comparisonEnabled() {
    return this._r5195fdb009a0b4;
  }
  get operandKind() {
    return this._r917b93e57af7a9;
  }
  get globalOperandVariableId() {
    return this._r57cc4494cc74ab;
  }
  get literal() {
    return this._r06d3282ec7a43d;
  }
  get _r96c5f276813851() {
    return Object.keys(this._r805a1f4010596c).sort(_ic903b97a1684f7._r308d23be9c6315);
  }
  get location() {
    return this._location;
  }
  displayOverrideFor(e) {
    return e == null || !Object.prototype.hasOwnProperty.call(this._r805a1f4010596c, e)
      ? null
      : this._r805a1f4010596c[e];
  }
  setInformation(e, t) {
    this._title = e;
    this._description = t;
  }
  setColumns(e) {
    this._columns = e.slice();
  }
  setSortMode(e) {
    this._sortMode = e | 0;
  }
  setFilter(e, t, r, a, s, o) {
    this._r14c1acbe8fa514 = !!e;
    this._ree725191b5531b = t;
    this._r5195fdb009a0b4 = !!r;
    this._r917b93e57af7a9 = a | 0;
    this._r57cc4494cc74ab = s;
    this._r06d3282ec7a43d = o;
  }
  setDisplayOverrides(e) {
    this._r805a1f4010596c = _ic903b97a1684f7._re2eeb71d73bd08(e);
  }
  setLocation(e) {
    this._location = e;
  }
  static _re2eeb71d73bd08(e) {
    let t = Object.create(null);
    for (let r of Object.keys(e)) {
      let a = e[r];
      if (typeof a != "string") throw new ArgumentError("Variable leaderboard display override must be a String.");
      if (a.length > 0) {
        t[r] = a;
      }
    }
    return t;
  }
  static _r308d23be9c6315(e, t) {
    return e < t ? -1 : e > t ? 1 : 0;
  }
};

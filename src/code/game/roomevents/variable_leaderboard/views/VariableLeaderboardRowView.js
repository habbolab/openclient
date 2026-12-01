var VariableLeaderboardRowView = class VariableLeaderboardRowView {
  constructor(e, t, r) {
    this._localization = t;
    this._window = e.clone();
    this._dataCells = [this.dataCell1, this.dataCell2, this.dataCell3];
    this.rowBackground.color = r ? 4280558628 : 4280032284;
    this.faceBitmap.disposesBitmap = false;
    this.profileRegion.addEventListener(WindowMouseEvent.CLICK, this.onProfileClick);
    this._window.visible = false;
  }
  static {
    __name(this, "VariableLeaderboardRowView");
  }
  static CELL_HORIZONTAL_PADDING = 6;
  static EMPTY_VALUE_TEXT = "-";
  static MINUTE_MS = 60 * 1e3;
  static HOUR_MS = 60 * VariableLeaderboardRowView.MINUTE_MS;
  _window;
  _avatarRenderManager = null;
  _groupsManager = null;
  _row = null;
  _columnTypes = [];
  _columnWidths = [];
  _dataCells;
  _currentTime = 0;
  _disposed = false;
  setDependencies(e, t) {
    let r = this._avatarRenderManager !== e;
    this._avatarRenderManager = e;
    this._groupsManager = t;
    if (r) {
      this.renderFace();
    }
  }
  configureColumns(e, t, r) {
    this._columnTypes = e.slice();
    this._columnWidths = t.slice();
    this._window.width = r | 0;
    let a = VariableLeaderboardView.RANK_GUTTER_WIDTH;
    this.profileRegion.x = a;
    this.profileRegion.width = this._columnWidths[0];
    this.usernameText.width = Math.max(0, this.profileRegion.width - this.usernameText.x - 3);
    a += this._columnWidths[0];
    for (let s = 0; s < this._dataCells.length; s++) {
      let o = this._dataCells[s];
      let d = s + 1;
      o.visible = d < this._columnTypes.length;
      if (!o.visible) {
        o.text = "";
        continue;
      }
      o.x = a + VariableLeaderboardRowView.CELL_HORIZONTAL_PADDING / 2;
      o.width = Math.max(0, this._columnWidths[d] - VariableLeaderboardRowView.CELL_HORIZONTAL_PADDING);
      a += this._columnWidths[d];
    }
    this.renderCells();
  }
  setData(e, t) {
    let r = this._row == null ? null : this._row.figure;
    this._row = e;
    this._currentTime = Number(t);
    this._window.visible = true;
    this.rankText.text = String(e.rank);
    this.usernameText.text = e.username;
    this.renderCells();
    if (r !== e.figure || this.faceBitmap.bitmap == null) {
      this.renderFace();
    }
  }
  clear() {
    this._row = null;
    this._window.visible = false;
    this.rankText.text = "";
    this.usernameText.text = "";
    for (let e of this._dataCells) e.text = "";
    this.clearFace();
  }
  refreshRelativeTimes(e) {
    if (this._row != null) {
      this._currentTime = Number(e);
      for (let t = 0; t < this._dataCells.length; t++) {
        let r = t + 1;
        if (r >= this._columnTypes.length || !VariableLeaderboardRowView.isTimeType(this._columnTypes[r])) continue;
        let a = this.formatColumn(this._columnTypes[r]);
        if (this._dataCells[t].text !== a) {
          this._dataCells[t].text = a;
        }
      }
    }
  }
  renderCells() {
    if (this._row != null)
      for (let e = 0; e < this._dataCells.length; e++) {
        let t = e + 1;
        if (!(t >= this._columnTypes.length)) {
          this._dataCells[e].text = this.formatColumn(this._columnTypes[t]);
        }
      }
  }
  formatColumn(e) {
    let t = this._row;
    switch (e) {
      case VariableLeaderboardColumnType.VALUE: {
        let r = VariableLeaderboardRowView.formatValue(t.rawValue);
        return r.length === 0 ? VariableLeaderboardRowView.EMPTY_VALUE_TEXT : r;
      }
      case VariableLeaderboardColumnType.LAST_UPDATE:
        return this.formatTime(t.lastUpdateTime, this._currentTime);
      case VariableLeaderboardColumnType.CREATION:
        return this.formatTime(t.creationTime, this._currentTime);
      case VariableLeaderboardColumnType.LEVEL:
        return t.levelAvailable
          ? VariableLeaderboardRowView.formatValue(t.level)
          : VariableLeaderboardRowView.EMPTY_VALUE_TEXT;
      case VariableLeaderboardColumnType.TEXT_CONNECTION:
        return t.textConnectionAvailable ? t.textConnection : VariableLeaderboardRowView.EMPTY_VALUE_TEXT;
    }
    return "";
  }
  static formatValue(e) {
    if (e == null || e.length === 0) return "";
    let t = "";
    let r = 0;
    let a = e.charAt(0);
    if (a === "-" || a === "+") {
      t = a;
      r = 1;
    }
    if (r === e.length) return e;
    for (let c = r; c < e.length; c++) {
      let f = e.charCodeAt(c);
      if (f < 48 || f > 57) return e;
    }
    let s = e.substr(r);
    let o = s.length % 3;
    if (o === 0) {
      o = 3;
    }
    let d = t + s.substr(0, o);
    for (let c = o; c < s.length; c += 3) d += "," + s.substr(c, 3);
    return d;
  }
  formatTime(e, t) {
    if (e <= 0) return VariableLeaderboardRowView.EMPTY_VALUE_TEXT;
    let r = t - e;
    if (r >= 0 && r < VariableLeaderboardRowView.HOUR_MS) {
      let c = Math.max(1, Math.floor(r / VariableLeaderboardRowView.MINUTE_MS)) | 0;
      return this._localization.getLocalizationWithParams(
        "wiredfurni.variable_leaderboard.minutes_ago",
        "%minutes%m ago",
        "minutes",
        String(c),
      );
    }
    let a = new Date(e);
    let s = new Date(t);
    if (a.getFullYear() === s.getFullYear() && a.getMonth() === s.getMonth() && a.getDate() === s.getDate())
      return (
        VariableLeaderboardRowView.padTwoDigits(a.getHours()) +
        ":" +
        VariableLeaderboardRowView.padTwoDigits(a.getMinutes())
      );
    let o = this._localization.getLocalization(`wiredfurni.params.time.month.${a.getMonth() + 1}`);
    if (o.charAt(o.length - 1) === ".") {
      o = o.substr(0, o.length - 1);
    }
    let d = o + " " + a.getDate();
    return a.getFullYear() === s.getFullYear() ? d : d + ", " + a.getFullYear();
  }
  static padTwoDigits(e) {
    e |= 0;
    return e < 10 ? "0" + e : String(e);
  }
  renderFace() {
    this.clearFace();
    if (
      this._row == null ||
      this._avatarRenderManager == null ||
      this._row.figure == null ||
      this._row.figure.length === 0
    )
      return;
    let e = this._avatarRenderManager.createAvatarImage(this._row.figure, AvatarScaleType.LARGE, null, this);
    if (e == null) return;
    let t;
    try {
      t = HabboFaceFocuser.focusUserFace(e, AvatarSetType.HEAD, 2, 0.5, this.faceBitmap.width, this.faceBitmap.height);
    } finally {
      e.dispose();
    }
    this.faceBitmap.bitmap = t;
    this.faceBitmap.invalidate();
  }
  avatarImageReady(e) {
    if (!this._disposed && this._row != null && this._row.figure === e) {
      this.renderFace();
    }
  }
  clearFace() {
    if (this.faceBitmap.bitmap != null) {
      this.faceBitmap.bitmap.dispose();
      this.faceBitmap.bitmap = null;
      this.faceBitmap.invalidate();
    }
  }
  onProfileClick = __name((...e) => {
    if (this._row != null && this._groupsManager != null) {
      this._groupsManager.showExtendedProfile(this._row.userId);
    }
  }, "onProfileClick");
  static isTimeType(e) {
    return e === VariableLeaderboardColumnType.LAST_UPDATE || e === VariableLeaderboardColumnType.CREATION;
  }
  get window() {
    return this._window;
  }
  dispose() {
    if (!this._disposed) {
      if (this._window != null && !this._window.disposed) {
        this.profileRegion.removeEventListener(WindowMouseEvent.CLICK, this.onProfileClick);
        this.clearFace();
        this._window.dispose();
      }
      this._window = this._localization = this._columnTypes = this._columnWidths = this._dataCells = null;
      this._avatarRenderManager = this._groupsManager = this._row = null;
      this._disposed = true;
    }
  }
  get disposed() {
    return this._disposed;
  }
  get rowBackground() {
    return this._window.findChildByName("row_background");
  }
  get rankText() {
    return this._window.findChildByName("rank_text");
  }
  get profileRegion() {
    return this._window.findChildByName("profile_region");
  }
  get faceBitmap() {
    return this._window.findChildByName("face_bitmap");
  }
  get usernameText() {
    return this._window.findChildByName("username_text");
  }
  get dataCell1() {
    return this._window.findChildByName("data_cell_1");
  }
  get dataCell2() {
    return this._window.findChildByName("data_cell_2");
  }
  get dataCell3() {
    return this._window.findChildByName("data_cell_3");
  }
};

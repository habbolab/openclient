var VariableLeaderboardRowView = class VariableLeaderboardRowView {
  constructor(rowTemplate, localization, isOddRow) {
    this._localization = localization;
    this._window = rowTemplate.clone();
    this._dataCells = [this.dataCell1, this.dataCell2, this.dataCell3];
    this.rowBackground.color = isOddRow ? 4280558628 : 4280032284;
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
  setDependencies(avatarRenderManager, groupsManager) {
    let avatarManagerChanged = this._avatarRenderManager !== avatarRenderManager;
    this._avatarRenderManager = avatarRenderManager;
    this._groupsManager = groupsManager;
    if (avatarManagerChanged) {
      this.renderFace();
    }
  }
  configureColumns(columnTypes, columnWidths, width) {
    this._columnTypes = columnTypes.slice();
    this._columnWidths = columnWidths.slice();
    this._window.width = width | 0;
    let columnX = VariableLeaderboardView.RANK_GUTTER_WIDTH;
    this.profileRegion.x = columnX;
    this.profileRegion.width = this._columnWidths[0];
    this.usernameText.width = Math.max(0, this.profileRegion.width - this.usernameText.x - 3);
    columnX += this._columnWidths[0];
    for (let i = 0; i < this._dataCells.length; i++) {
      let cell = this._dataCells[i];
      let columnIndex = i + 1;
      cell.visible = columnIndex < this._columnTypes.length;
      if (!cell.visible) {
        cell.text = "";
        continue;
      }
      cell.x = columnX + VariableLeaderboardRowView.CELL_HORIZONTAL_PADDING / 2;
      cell.width = Math.max(0, this._columnWidths[columnIndex] - VariableLeaderboardRowView.CELL_HORIZONTAL_PADDING);
      columnX += this._columnWidths[columnIndex];
    }
    this.renderCells();
  }
  setData(row, currentTime) {
    let previousFigure = this._row == null ? null : this._row.figure;
    this._row = row;
    this._currentTime = Number(currentTime);
    this._window.visible = true;
    this.rankText.text = String(row.rank);
    this.usernameText.text = row.username;
    this.renderCells();
    if (previousFigure !== row.figure || this.faceBitmap.bitmap == null) {
      this.renderFace();
    }
  }
  clear() {
    this._row = null;
    this._window.visible = false;
    this.rankText.text = "";
    this.usernameText.text = "";
    for (let cell of this._dataCells) cell.text = "";
    this.clearFace();
  }
  refreshRelativeTimes(currentTime) {
    if (this._row != null) {
      this._currentTime = Number(currentTime);
      for (let i = 0; i < this._dataCells.length; i++) {
        let columnIndex = i + 1;
        if (
          columnIndex >= this._columnTypes.length ||
          !VariableLeaderboardRowView.isTimeType(this._columnTypes[columnIndex])
        )
          continue;
        let text = this.formatColumn(this._columnTypes[columnIndex]);
        if (this._dataCells[i].text !== text) {
          this._dataCells[i].text = text;
        }
      }
    }
  }
  renderCells() {
    if (this._row != null)
      for (let i = 0; i < this._dataCells.length; i++) {
        let columnIndex = i + 1;
        if (!(columnIndex >= this._columnTypes.length)) {
          this._dataCells[i].text = this.formatColumn(this._columnTypes[columnIndex]);
        }
      }
  }
  formatColumn(columnType) {
    let row = this._row;
    switch (columnType) {
      case VariableLeaderboardColumnType.VALUE: {
        let valueText = VariableLeaderboardRowView.formatValue(row.rawValue);
        return valueText.length === 0 ? VariableLeaderboardRowView.EMPTY_VALUE_TEXT : valueText;
      }
      case VariableLeaderboardColumnType.LAST_UPDATE:
        return this.formatTime(row.lastUpdateTime, this._currentTime);
      case VariableLeaderboardColumnType.CREATION:
        return this.formatTime(row.creationTime, this._currentTime);
      case VariableLeaderboardColumnType.LEVEL:
        return row.levelAvailable
          ? VariableLeaderboardRowView.formatValue(row.level)
          : VariableLeaderboardRowView.EMPTY_VALUE_TEXT;
      case VariableLeaderboardColumnType.TEXT_CONNECTION:
        return row.textConnectionAvailable ? row.textConnection : VariableLeaderboardRowView.EMPTY_VALUE_TEXT;
    }
    return "";
  }
  static formatValue(value) {
    if (value == null || value.length === 0) return "";
    let sign = "";
    let start = 0;
    let firstChar = value.charAt(0);
    if (firstChar === "-" || firstChar === "+") {
      sign = firstChar;
      start = 1;
    }
    if (start === value.length) return value;
    for (let i = start; i < value.length; i++) {
      let charCode = value.charCodeAt(i);
      if (charCode < 48 || charCode > 57) return value;
    }
    let digits = value.substr(start);
    let leadingLength = digits.length % 3;
    if (leadingLength === 0) {
      leadingLength = 3;
    }
    let result = sign + digits.substr(0, leadingLength);
    for (let i = leadingLength; i < digits.length; i += 3) result += "," + digits.substr(i, 3);
    return result;
  }
  formatTime(time, currentTime) {
    if (time <= 0) return VariableLeaderboardRowView.EMPTY_VALUE_TEXT;
    let elapsed = currentTime - time;
    if (elapsed >= 0 && elapsed < VariableLeaderboardRowView.HOUR_MS) {
      let minutes = Math.max(1, Math.floor(elapsed / VariableLeaderboardRowView.MINUTE_MS)) | 0;
      return this._localization.getLocalizationWithParams(
        "wiredfurni.variable_leaderboard.minutes_ago",
        "%minutes%m ago",
        "minutes",
        String(minutes),
      );
    }
    let date = new Date(time);
    let currentDate = new Date(currentTime);
    if (
      date.getFullYear() === currentDate.getFullYear() &&
      date.getMonth() === currentDate.getMonth() &&
      date.getDate() === currentDate.getDate()
    )
      return (
        VariableLeaderboardRowView.padTwoDigits(date.getHours()) +
        ":" +
        VariableLeaderboardRowView.padTwoDigits(date.getMinutes())
      );
    let monthName = this._localization.getLocalization(`wiredfurni.params.time.month.${date.getMonth() + 1}`);
    if (monthName.charAt(monthName.length - 1) === ".") {
      monthName = monthName.substr(0, monthName.length - 1);
    }
    let dayText = monthName + " " + date.getDate();
    return date.getFullYear() === currentDate.getFullYear() ? dayText : dayText + ", " + date.getFullYear();
  }
  static padTwoDigits(value) {
    value |= 0;
    return value < 10 ? "0" + value : String(value);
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
    let avatarImage = this._avatarRenderManager.createAvatarImage(this._row.figure, AvatarScaleType.LARGE, null, this);
    if (avatarImage == null) return;
    let faceImage;
    try {
      faceImage = HabboFaceFocuser.focusUserFace(
        avatarImage,
        AvatarSetType.HEAD,
        2,
        0.5,
        this.faceBitmap.width,
        this.faceBitmap.height,
      );
    } finally {
      avatarImage.dispose();
    }
    this.faceBitmap.bitmap = faceImage;
    this.faceBitmap.invalidate();
  }
  avatarImageReady(figure) {
    if (!this._disposed && this._row != null && this._row.figure === figure) {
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
  onProfileClick = __name((...args) => {
    if (this._row != null && this._groupsManager != null) {
      this._groupsManager.showExtendedProfile(this._row.userId);
    }
  }, "onProfileClick");
  static isTimeType(columnType) {
    return (
      columnType === VariableLeaderboardColumnType.LAST_UPDATE || columnType === VariableLeaderboardColumnType.CREATION
    );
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

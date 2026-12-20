var ProgressBar = class ProgressBar {
  constructor(questEngine, window, progressBarWidth, progressKey, hasFrame, position, showAsPercentage = false) {
    this._questEngine = questEngine;
    this._window = window;
    this._progressBarWidth = progressBarWidth;
    this._progressKey = progressKey;
    this._hasFrame = hasFrame;
    this._showAsPercentage = showAsPercentage;
    let progressBarContainer = this._window.findChildByName("progress_bar_cont");
    if (progressBarContainer == null && this._questEngine != null) {
      progressBarContainer = this._questEngine.getXmlWindow("ProgressBar");
      if (progressBarContainer != null) {
        this._window.addChild(progressBarContainer);
        progressBarContainer.x = position.x;
        progressBarContainer.y = position.y;
        progressBarContainer.width = this._progressBarWidth + ProgressBar.CONTAINER_SPACING;
      }
    }
  }
  static {
    __name(this, "ProgressBar");
  }
  static PROGRESS_TEXT_X_OFFSET = 3;
  static CONTAINER_SPACING = 10;
  _currentAmount = 0;
  _maxAmount = 0;
  _scoreAtStartOfLevel = 0;
  _progressItemId = 0;
  _startProgressWidth = 0;
  _currentProgressWidth = 0;
  _update = false;
  refresh(currentAmount, maxAmount, progressItemId, scoreAtStartOfLevel) {
    let itemChanged = progressItemId !== this._progressItemId || maxAmount !== this._maxAmount;
    this._maxAmount = maxAmount;
    this._currentAmount = currentAmount;
    this._startProgressWidth = this._currentProgressWidth;
    this._progressItemId = progressItemId;
    this._scoreAtStartOfLevel = scoreAtStartOfLevel;
    if (itemChanged) {
      this._currentProgressWidth = this.getProgressWidth(this._currentAmount);
    }
    this._update = true;
    this.updateView();
  }
  set visible(visible) {
    let childByName = this._window.findChildByName("progress_bar_cont");
    if (childByName != null) {
      childByName.visible = visible;
    }
  }
  updateView(elapsedMsecs = 0) {
    if (!this._update || this._questEngine == null) return;
    let childByName = this._window.findChildByName("bar_a_bkg");
    let childByName2 = this._window.findChildByName("bar_a_c");
    let childByName3 = this._window.findChildByName("bar_a_r");
    let barLeft = this._window.findChildByName("bar_l");
    let barCenter = this._window.findChildByName("bar_c");
    let barRight = this._window.findChildByName("bar_r");
    if (
      childByName == null ||
      childByName2 == null ||
      childByName3 == null ||
      barLeft == null ||
      barCenter == null ||
      barRight == null
    )
      return;
    barLeft.visible = this._hasFrame;
    barCenter.visible = this._hasFrame;
    barRight.visible = this._hasFrame;
    if (this._hasFrame) {
      barCenter.width = this._progressBarWidth;
      barRight.x = this._progressBarWidth + childByName2.x;
    }
    let progressWidth = this.getProgressWidth(this._currentAmount);
    if (this._currentProgressWidth !== progressWidth) {
      let _ = elapsedMsecs / 32;
      let widthDelta = progressWidth - this._currentProgressWidth;
      let step = Math.max(1, _ * Math.round(Math.sqrt(Math.abs(widthDelta))));
      if (this._currentProgressWidth < progressWidth) {
        this._currentProgressWidth = Math.min(progressWidth, this._currentProgressWidth + step);
      } else {
        this._currentProgressWidth = Math.max(progressWidth, this._currentProgressWidth - step);
      }
    }
    let barVisible = this._currentProgressWidth >= 0;
    childByName.visible = barVisible;
    childByName2.visible = barVisible;
    childByName3.visible = barVisible;
    if (barVisible) {
      let _ = progressWidth - this._startProgressWidth;
      childByName2.blend = _ === 0 ? 1 : 1 - (progressWidth - this._currentProgressWidth) / _;
      childByName2.width = this._currentProgressWidth;
      childByName3.x = this._currentProgressWidth + childByName2.x;
      childByName.width = childByName3.right - childByName2.left;
    }
    this._update = this._currentProgressWidth !== progressWidth;
    let progressTxt = this._window.findChildByName("progress_txt");
    if (progressTxt == null) return;
    let displayedAmount = this._update
      ? Math.round((this._currentProgressWidth / this._progressBarWidth) * this._maxAmount)
      : this._currentAmount;
    if (this._showAsPercentage) {
      this._questEngine.localization.registerParameter(
        this._progressKey,
        "progress",
        `${Math.floor(((displayedAmount * 1) / this._maxAmount) * 100)}`,
      );
    } else {
      this._questEngine.localization.registerParameter(
        this._progressKey,
        "progress",
        `${displayedAmount + this._scoreAtStartOfLevel}`,
      );
      this._questEngine.localization.registerParameter(
        this._progressKey,
        "limit",
        `${this._maxAmount + this._scoreAtStartOfLevel}`,
      );
    }
    progressTxt.caption = this._questEngine.localization.getLocalization(this._progressKey, this._progressKey);
    progressTxt.x =
      ProgressBar.PROGRESS_TEXT_X_OFFSET + childByName2.x + (this._progressBarWidth - progressTxt.width) / 2;
  }
  dispose() {
    this._questEngine = null;
  }
  get disposed() {
    return this._questEngine == null;
  }
  get isUpdating() {
    return this._update;
  }
  getProgressWidth(amount) {
    return this._maxAmount <= 0 ? 0 : Math.max(0, Math.round((this._progressBarWidth * amount) / this._maxAmount));
  }
};

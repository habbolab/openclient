var DailyTaskInfo = class DailyTaskInfo {
  static {
    __name(this, "DailyTaskInfo");
  }
  static STATUS_ACTIVE = 0;
  static STATUS_CLAIMED = 2;
  static STATUS_COMPLETED = 1;
  _taskId;
  _taskCode;
  _questTypeCode;
  _isBonus;
  _imageVersion;
  _catalogName;
  _requiredRepeats;
  _repeats;
  _status;
  _secondsLeft;
  _receiveTime = new Date();
  _rewards;
  constructor(wrapper) {
    this._taskId = wrapper.readLong();
    this._taskCode = wrapper.readString();
    this._questTypeCode = wrapper.readString();
    this._isBonus = wrapper.readBoolean();
    this._imageVersion = wrapper.readString();
    this._catalogName = wrapper.readString();
    this._requiredRepeats = wrapper.readInteger();
    this._repeats = wrapper.readInteger();
    this._status = wrapper.readByte();
    this._secondsLeft = wrapper.readInteger();
    this._rewards = [];
    let count = wrapper.readInteger();
    for (let i = 0; i < count; i++) this._rewards.push(new DailyTaskReward(wrapper));
  }
  get taskId() {
    return this._taskId;
  }
  get taskCode() {
    return this._taskCode;
  }
  get questTypeCode() {
    return this._questTypeCode;
  }
  get isBonus() {
    return this._isBonus;
  }
  get imageVersion() {
    return this._imageVersion;
  }
  get catalogName() {
    return this._catalogName;
  }
  get requiredRepeats() {
    return this._requiredRepeats;
  }
  get repeats() {
    return this._repeats;
  }
  set repeats(repeats) {
    this._repeats = repeats;
  }
  get status() {
    return this._status;
  }
  set status(status) {
    this._status = status;
  }
  get secondsLeft() {
    if (this._secondsLeft <= 0) return 0;
    let now = Date.now();
    let elapsedSeconds = Math.floor((now - this._receiveTime.getTime()) / 1e3);
    return this._secondsLeft - elapsedSeconds;
  }
  get isExpired() {
    return this._secondsLeft < 0 && this._status !== DailyTaskInfo.STATUS_ACTIVE;
  }
  get rewards() {
    return this._rewards;
  }
  get nameLocalizationKey() {
    return `dailytask.${this._taskCode}.name`;
  }
  get descriptionLocalizationKey() {
    return `dailytask.${this._taskCode}.desc`;
  }
  get hintLocalizationKey() {
    return `dailytask.${this._taskCode}.hint`;
  }
};

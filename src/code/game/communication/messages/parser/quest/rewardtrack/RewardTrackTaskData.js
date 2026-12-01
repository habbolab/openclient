var RewardTrackTaskData = class {
  static {
    __name(this, "RewardTrackTaskData");
  }
  _id;
  _actionType;
  _parameter;
  _progressCount;
  _premium;
  _taskRewards;
  constructor(e) {
    this._id = e.readString();
    this._actionType = e.readString();
    this._parameter = e.readString();
    this._progressCount = e.readInteger();
    this._premium = e.readBoolean();
    this._taskRewards = [];
    let t = e.readInteger();
    for (let r = 0; r < t; r++) this._taskRewards.push(new RewardTrackTaskLevelData(e));
  }
  get id() {
    return this._id;
  }
  get actionType() {
    return this._actionType;
  }
  get parameter() {
    return this._parameter;
  }
  get progressCount() {
    return this._progressCount;
  }
  get premium() {
    return this._premium;
  }
  get taskRewards() {
    return this._taskRewards;
  }
};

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
  constructor(wrapper) {
    this._id = wrapper.readString();
    this._actionType = wrapper.readString();
    this._parameter = wrapper.readString();
    this._progressCount = wrapper.readInteger();
    this._premium = wrapper.readBoolean();
    this._taskRewards = [];
    let count = wrapper.readInteger();
    for (let i = 0; i < count; i++) this._taskRewards.push(new RewardTrackTaskLevelData(wrapper));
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

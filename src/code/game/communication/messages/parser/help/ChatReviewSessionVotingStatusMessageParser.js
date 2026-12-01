var ChatReviewSessionVotingStatusMessageParser = class {
  static {
    __name(this, "ChatReviewSessionVotingStatusMessageParser");
  }
  static AWAITING_VOTE = 0;
  static VOTED_OK = 1;
  static VOTED_BAD = 2;
  static VOTED_VERY_BAD = 3;
  static NO_VOTE = 4;
  static FINDING_NEW_VOTER = 5;
  _status = null;
  flush() {
    this._status = null;
    return true;
  }
  parse(e) {
    this._status = [];
    let t = e.readInteger();
    for (let r = 0; r < t; r++) this._status.push(e.readInteger());
    return true;
  }
  get status() {
    return this._status;
  }
};

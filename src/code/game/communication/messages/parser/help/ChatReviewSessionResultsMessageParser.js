var ChatReviewSessionResultsMessageParser = class {
  static {
    __name(this, "ChatReviewSessionResultsMessageParser");
  }
  _winningVoteCode = -1;
  _ownVoteCode = -1;
  _finalStatus = null;
  flush() {
    this._winningVoteCode = -1;
    this._ownVoteCode = -1;
    this._finalStatus = null;
    return true;
  }
  parse(e) {
    this._winningVoteCode = e.readInteger();
    this._ownVoteCode = e.readInteger();
    this._finalStatus = [];
    let t = e.readInteger();
    for (let r = 0; r < t; r++) this._finalStatus.push(e.readInteger());
    return true;
  }
  get winningVoteCode() {
    return this._winningVoteCode;
  }
  get ownVoteCode() {
    return this._ownVoteCode;
  }
  get finalStatus() {
    return this._finalStatus;
  }
};

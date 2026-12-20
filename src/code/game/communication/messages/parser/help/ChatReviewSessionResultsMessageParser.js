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
  parse(wrapper) {
    this._winningVoteCode = wrapper.readInteger();
    this._ownVoteCode = wrapper.readInteger();
    this._finalStatus = [];
    let count = wrapper.readInteger();
    for (let i = 0; i < count; i++) this._finalStatus.push(wrapper.readInteger());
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

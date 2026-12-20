var CompetitionVotingInfoMessageParser = class {
  static {
    __name(this, "CompetitionVotingInfoMessageParser");
  }
  _goalId = 0;
  _goalCode = "";
  _resultCode = 0;
  _votesRemaining = 0;
  flush() {
    return true;
  }
  parse(wrapper) {
    this._goalId = wrapper.readInteger();
    this._goalCode = wrapper.readString();
    this._resultCode = wrapper.readInteger();
    this._votesRemaining = wrapper.readInteger();
    return true;
  }
  get goalId() {
    return this._goalId;
  }
  get goalCode() {
    return this._goalCode;
  }
  get isVotingAllowedForUser() {
    return this._resultCode === CompetitionVotingResultCode.ALLOWED;
  }
  get votesRemaining() {
    return this._votesRemaining;
  }
  get resultCode() {
    return this._resultCode;
  }
};

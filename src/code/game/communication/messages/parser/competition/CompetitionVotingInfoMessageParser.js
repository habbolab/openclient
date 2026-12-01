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
  parse(e) {
    this._goalId = e.readInteger();
    this._goalCode = e.readString();
    this._resultCode = e.readInteger();
    this._votesRemaining = e.readInteger();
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

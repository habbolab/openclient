var LtdRaffleResultMessageEventParser = class LtdRaffleResultMessageEventParser {
  static {
    __name(this, "LtdRaffleResultMessageEventParser");
  }
  static RAFFLE_RESULT_LOST = 1;
  static RAFFLE_RESULT_SOLD_OUT = 3;
  static RAFFLE_RESULT_WON = 0;
  static UNKNOWN_RESULT = 2;
  className = null;
  resultCode = 0;
  flush() {
    this.className = null;
    this.resultCode = 0;
    return true;
  }
  parse(e) {
    this.className = e.readString();
    this.resultCode = e.readByte();
    return true;
  }
  get hasWon() {
    return this.resultCode === LtdRaffleResultMessageEventParser.RAFFLE_RESULT_WON;
  }
};

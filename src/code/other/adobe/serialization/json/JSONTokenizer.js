var JSONTokenizer = class {
  static {
    __name(this, "JSONTokenizer");
  }
  _strict;
  jsonString;
  _loc = 0;
  ch_ = "";
  controlCharsRegExp = /[\x00-\x1F]/;
  constructor(jsonString, strict) {
    this.jsonString = jsonString;
    this._strict = strict;
    this.nextChar();
  }
  getNextToken() {
    let token = null;
    switch ((this.skipIgnored(), this.ch_)) {
      case "{":
        token = JSONToken.create(JSONTokenType.LEFT_BRACE, this.ch_);
        this.nextChar();
        break;
      case "}":
        token = JSONToken.create(JSONTokenType.RIGHT_BRACE, this.ch_);
        this.nextChar();
        break;
      case "[":
        token = JSONToken.create(JSONTokenType.LEFT_BRACKET, this.ch_);
        this.nextChar();
        break;
      case "]":
        token = JSONToken.create(JSONTokenType.RIGHT_BRACKET, this.ch_);
        this.nextChar();
        break;
      case ",":
        token = JSONToken.create(JSONTokenType.COMMA, this.ch_);
        this.nextChar();
        break;
      case ":":
        token = JSONToken.create(JSONTokenType.COLON, this.ch_);
        this.nextChar();
        break;
      case "t": {
        let literal = `t${this.nextChar()}${this.nextChar()}${this.nextChar()}`;
        if (literal === "true") {
          token = JSONToken.create(JSONTokenType.TRUE, true);
          this.nextChar();
        } else {
          this.parseError(`Expecting 'true' but found ${literal}`);
        }
        break;
      }
      case "f": {
        let literal = `f${this.nextChar()}${this.nextChar()}${this.nextChar()}${this.nextChar()}`;
        if (literal === "false") {
          token = JSONToken.create(JSONTokenType.FALSE, false);
          this.nextChar();
        } else {
          this.parseError(`Expecting 'false' but found ${literal}`);
        }
        break;
      }
      case "n": {
        let literal = `n${this.nextChar()}${this.nextChar()}${this.nextChar()}`;
        if (literal === "null") {
          token = JSONToken.create(JSONTokenType.NULL, null);
          this.nextChar();
        } else {
          this.parseError(`Expecting 'null' but found ${literal}`);
        }
        break;
      }
      case "N": {
        let literal = `N${this.nextChar()}${this.nextChar()}`;
        if (literal === "NaN") {
          token = JSONToken.create(JSONTokenType.NAN, Number.NaN);
          this.nextChar();
        } else {
          this.parseError(`Expecting 'NaN' but found ${literal}`);
        }
        break;
      }
      case '"':
        token = this.readString();
        break;
      default:
        if (this.isDigit(this.ch_) || this.ch_ === "-") {
          token = this.readNumber();
        } else {
          if (this.ch_ === "") {
            token = null;
          } else {
            this.parseError(`Unexpected ${this.ch_} encountered`);
          }
        }
    }
    return token;
  }
  unescapeString(escaped) {
    if (this._strict && this.controlCharsRegExp.test(escaped)) {
      this.parseError("String contains unescaped control character (0x00-0x1F)");
    }
    let result = "";
    let escapeIndex = 0;
    let position = 0;
    let length = escaped.length;
    do
      if (((escapeIndex = escaped.indexOf("\\", position)), escapeIndex >= 0)) {
        result += escaped.substring(position, escapeIndex);
        position = escapeIndex + 2;
        let escapeChar = escaped.charAt(escapeIndex + 1);
        switch (escapeChar) {
          case '"':
          case "\\":
            result += escapeChar;
            break;
          case "n":
            result += `
`;
            break;
          case "r":
            result += "\r";
            break;
          case "t":
            result += "	";
            break;
          case "u": {
            let end = position + 4;
            if (end > length) {
              this.parseError("Unexpected end of input.  Expecting 4 hex digits after \\u.");
            }
            let hexDigits = "";
            for (let i = position; i < end; i++) {
              let hexChar = escaped.charAt(i);
              if (!this.isHexDigit(hexChar)) {
                this.parseError(`Excepted a hex digit, but found: ${hexChar}`);
              }
              hexDigits += hexChar;
            }
            result += String.fromCharCode(Number.parseInt(hexDigits, 16));
            position = end;
            break;
          }
          case "f":
            result += "\f";
            break;
          case "/":
            result += "/";
            break;
          case "b":
            result += "\b";
            break;
          default:
            result += `\\${escapeChar}`;
        }
      } else {
        result += escaped.substring(position);
        break;
      }
    while (position < length);
    return result;
  }
  parseError(message) {
    throw new JSONParseError(message, this._loc, this.jsonString);
  }
  readString() {
    let quoteIndex = this._loc;
    do
      if (((quoteIndex = this.jsonString.indexOf('"', quoteIndex)), quoteIndex >= 0)) {
        let backslashCount = 0;
        let scanIndex = quoteIndex - 1;
        for (; this.jsonString.charAt(scanIndex) === "\\";) {
          backslashCount++;
          scanIndex--;
        }
        if ((backslashCount & 1) === 0) break;
        quoteIndex++;
      } else this.parseError("Unterminated string literal");
    while (true);
    let token = JSONToken.create(
      JSONTokenType.STRING,
      this.unescapeString(this.jsonString.substring(this._loc, quoteIndex)),
    );
    this._loc = quoteIndex + 1;
    this.nextChar();
    return token;
  }
  readNumber() {
    let text = "";
    if (this.ch_ === "-") {
      text += "-";
      this.nextChar();
    }
    if (!this.isDigit(this.ch_)) {
      this.parseError("Expecting a digit");
    }
    if (this.ch_ === "0") {
      text += this.ch_;
      this.nextChar();
      if (this.isDigit(this.ch_)) this.parseError("A digit cannot immediately follow 0");
      else if (!this._strict && this.ch_ === "x")
        for (
          text += this.ch_,
            this.nextChar(),
            this.isHexDigit(this.ch_)
              ? ((text += this.ch_), this.nextChar())
              : this.parseError('Number in hex format require at least one hex digit after "0x"');
          this.isHexDigit(this.ch_);
        ) {
          text += this.ch_;
          this.nextChar();
        }
    } else
      for (; this.isDigit(this.ch_);) {
        text += this.ch_;
        this.nextChar();
      }
    if (this.ch_ === ".")
      for (
        text += ".", this.nextChar(), this.isDigit(this.ch_) || this.parseError("Expecting a digit");
        this.isDigit(this.ch_);
      ) {
        text += this.ch_;
        this.nextChar();
      }
    if (this.ch_ === "e" || this.ch_ === "E")
      for (
        text += "e",
          this.nextChar(),
          (this.ch_ === "+" || this.ch_ === "-") && ((text += this.ch_), this.nextChar()),
          this.isDigit(this.ch_) || this.parseError("Scientific notation number needs exponent value");
        this.isDigit(this.ch_);
      ) {
        text += this.ch_;
        this.nextChar();
      }
    let number = Number(text);
    if (Number.isFinite(number) && !Number.isNaN(number)) return JSONToken.create(JSONTokenType.NUMBER, number);
    this.parseError(`Number ${number} is not valid!`);
  }
  nextChar() {
    this.ch_ = this.jsonString.charAt(this._loc++);
    return this.ch_;
  }
  skipIgnored() {
    let startLocation;
    do {
      startLocation = this._loc;
      this.skipWhite();
      this.skipComments();
    } while (startLocation !== this._loc);
  }
  skipComments() {
    if (this.ch_ !== "/") return;
    this.nextChar();
    let ch_ = this.ch_;
    if (ch_ === "/") {
      do this.nextChar();
      while (
        this.ch_ !==
          `
` &&
        this.ch_ !== ""
      );
      this.nextChar();
      return;
    }
    if (ch_ === "*") {
      for (this.nextChar(); ;) {
        if (this.ch_ === "*") {
          this.nextChar();
          if (this.ch_ === "/") {
            this.nextChar();
            break;
          }
        } else this.nextChar();
        if (this.ch_ === "") {
          this.parseError("Multi-line comment not closed");
        }
      }
      return;
    }
    this.parseError(`Unexpected ${this.ch_} encountered (expecting '/' or '*' )`);
  }
  skipWhite() {
    for (; this.isWhiteSpace(this.ch_);) this.nextChar();
  }
  isWhiteSpace(character) {
    return character === " " ||
      character === "	" ||
      character ===
        `
` ||
      character === "\r"
      ? true
      : !this._strict && character.charCodeAt(0) === 160;
  }
  isDigit(character) {
    return character >= "0" && character <= "9";
  }
  isHexDigit(character) {
    return this.isDigit(character) || (character >= "A" && character <= "F") || (character >= "a" && character <= "f");
  }
};

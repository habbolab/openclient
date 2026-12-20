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
    let e = null;
    switch ((this.skipIgnored(), this.ch_)) {
      case "{":
        e = JSONToken.create(JSONTokenType.LEFT_BRACE, this.ch_);
        this.nextChar();
        break;
      case "}":
        e = JSONToken.create(JSONTokenType.RIGHT_BRACE, this.ch_);
        this.nextChar();
        break;
      case "[":
        e = JSONToken.create(JSONTokenType.LEFT_BRACKET, this.ch_);
        this.nextChar();
        break;
      case "]":
        e = JSONToken.create(JSONTokenType.RIGHT_BRACKET, this.ch_);
        this.nextChar();
        break;
      case ",":
        e = JSONToken.create(JSONTokenType.COMMA, this.ch_);
        this.nextChar();
        break;
      case ":":
        e = JSONToken.create(JSONTokenType.COLON, this.ch_);
        this.nextChar();
        break;
      case "t": {
        let t = `t${this.nextChar()}${this.nextChar()}${this.nextChar()}`;
        if (t === "true") {
          e = JSONToken.create(JSONTokenType.TRUE, true);
          this.nextChar();
        } else {
          this.parseError(`Expecting 'true' but found ${t}`);
        }
        break;
      }
      case "f": {
        let t = `f${this.nextChar()}${this.nextChar()}${this.nextChar()}${this.nextChar()}`;
        if (t === "false") {
          e = JSONToken.create(JSONTokenType.FALSE, false);
          this.nextChar();
        } else {
          this.parseError(`Expecting 'false' but found ${t}`);
        }
        break;
      }
      case "n": {
        let t = `n${this.nextChar()}${this.nextChar()}${this.nextChar()}`;
        if (t === "null") {
          e = JSONToken.create(JSONTokenType.NULL, null);
          this.nextChar();
        } else {
          this.parseError(`Expecting 'null' but found ${t}`);
        }
        break;
      }
      case "N": {
        let t = `N${this.nextChar()}${this.nextChar()}`;
        if (t === "NaN") {
          e = JSONToken.create(JSONTokenType.NAN, Number.NaN);
          this.nextChar();
        } else {
          this.parseError(`Expecting 'NaN' but found ${t}`);
        }
        break;
      }
      case '"':
        e = this.readString();
        break;
      default:
        if (this.isDigit(this.ch_) || this.ch_ === "-") {
          e = this.readNumber();
        } else {
          if (this.ch_ === "") {
            e = null;
          } else {
            this.parseError(`Unexpected ${this.ch_} encountered`);
          }
        }
    }
    return e;
  }
  unescapeString(e) {
    if (this._strict && this.controlCharsRegExp.test(e)) {
      this.parseError("String contains unescaped control character (0x00-0x1F)");
    }
    let t = "";
    let r = 0;
    let a = 0;
    let length = e.length;
    do
      if (((r = e.indexOf("\\", a)), r >= 0)) {
        t += e.substring(a, r);
        a = r + 2;
        let o = e.charAt(r + 1);
        switch (o) {
          case '"':
          case "\\":
            t += o;
            break;
          case "n":
            t += `
`;
            break;
          case "r":
            t += "\r";
            break;
          case "t":
            t += "	";
            break;
          case "u": {
            let d = a + 4;
            if (d > length) {
              this.parseError("Unexpected end of input.  Expecting 4 hex digits after \\u.");
            }
            let c = "";
            for (let i = a; i < d; i++) {
              let l = e.charAt(i);
              if (!this.isHexDigit(l)) {
                this.parseError(`Excepted a hex digit, but found: ${l}`);
              }
              c += l;
            }
            t += String.fromCharCode(Number.parseInt(c, 16));
            a = d;
            break;
          }
          case "f":
            t += "\f";
            break;
          case "/":
            t += "/";
            break;
          case "b":
            t += "\b";
            break;
          default:
            t += `\\${o}`;
        }
      } else {
        t += e.substring(a);
        break;
      }
    while (a < length);
    return t;
  }
  parseError(e) {
    throw new JSONParseError(e, this._loc, this.jsonString);
  }
  readString() {
    let e = this._loc;
    do
      if (((e = this.jsonString.indexOf('"', e)), e >= 0)) {
        let r = 0;
        let a = e - 1;
        for (; this.jsonString.charAt(a) === "\\";) {
          r++;
          a--;
        }
        if ((r & 1) === 0) break;
        e++;
      } else this.parseError("Unterminated string literal");
    while (true);
    let t = JSONToken.create(JSONTokenType.STRING, this.unescapeString(this.jsonString.substring(this._loc, e)));
    this._loc = e + 1;
    this.nextChar();
    return t;
  }
  readNumber() {
    let e = "";
    if (this.ch_ === "-") {
      e += "-";
      this.nextChar();
    }
    if (!this.isDigit(this.ch_)) {
      this.parseError("Expecting a digit");
    }
    if (this.ch_ === "0") {
      e += this.ch_;
      this.nextChar();
      if (this.isDigit(this.ch_)) this.parseError("A digit cannot immediately follow 0");
      else if (!this._strict && this.ch_ === "x")
        for (
          e += this.ch_,
            this.nextChar(),
            this.isHexDigit(this.ch_)
              ? ((e += this.ch_), this.nextChar())
              : this.parseError('Number in hex format require at least one hex digit after "0x"');
          this.isHexDigit(this.ch_);
        ) {
          e += this.ch_;
          this.nextChar();
        }
    } else
      for (; this.isDigit(this.ch_);) {
        e += this.ch_;
        this.nextChar();
      }
    if (this.ch_ === ".")
      for (
        e += ".", this.nextChar(), this.isDigit(this.ch_) || this.parseError("Expecting a digit");
        this.isDigit(this.ch_);
      ) {
        e += this.ch_;
        this.nextChar();
      }
    if (this.ch_ === "e" || this.ch_ === "E")
      for (
        e += "e",
          this.nextChar(),
          (this.ch_ === "+" || this.ch_ === "-") && ((e += this.ch_), this.nextChar()),
          this.isDigit(this.ch_) || this.parseError("Scientific notation number needs exponent value");
        this.isDigit(this.ch_);
      ) {
        e += this.ch_;
        this.nextChar();
      }
    let t = Number(e);
    if (Number.isFinite(t) && !Number.isNaN(t)) return JSONToken.create(JSONTokenType.NUMBER, t);
    this.parseError(`Number ${t} is not valid!`);
  }
  nextChar() {
    this.ch_ = this.jsonString.charAt(this._loc++);
    return this.ch_;
  }
  skipIgnored() {
    let e;
    do {
      e = this._loc;
      this.skipWhite();
      this.skipComments();
    } while (e !== this._loc);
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
  isWhiteSpace(e) {
    return e === " " ||
      e === "	" ||
      e ===
        `
` ||
      e === "\r"
      ? true
      : !this._strict && e.charCodeAt(0) === 160;
  }
  isDigit(e) {
    return e >= "0" && e <= "9";
  }
  isHexDigit(e) {
    return this.isDigit(e) || (e >= "A" && e <= "F") || (e >= "a" && e <= "f");
  }
};

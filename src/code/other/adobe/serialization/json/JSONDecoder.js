var JSONDecoder = class {
  static {
    __name(this, "JSONDecoder");
  }
  _strict;
  _tokenizer;
  _token = null;
  _value;
  constructor(e, strict) {
    this._strict = strict;
    this._tokenizer = new JSONTokenizer(e, strict);
    this.nextToken();
    this._value = this.parseValue();
    if (strict && this.nextToken() != null) {
      this._tokenizer.parseError("Unexpected characters left in input stream");
    }
  }
  getValue() {
    return this._value;
  }
  nextToken() {
    this._token = this._tokenizer.getNextToken();
    return this._token;
  }
  nextValidToken() {
    this._token = this._tokenizer.getNextToken();
    this.checkValidToken();
    return this._token;
  }
  checkValidToken() {
    if (this._token == null) {
      this._tokenizer.parseError("Unexpected end of input");
    }
  }
  parseArray() {
    let e = [];
    this.nextValidToken();
    let t = this._token?.type;
    if (t === JSONTokenType.RIGHT_BRACKET) return e;
    if (!this._strict && t === JSONTokenType.COMMA) {
      this.nextValidToken();
      t = this._token?.type;
      if (t === JSONTokenType.RIGHT_BRACKET) return e;
      this._tokenizer.parseError(`Leading commas are not supported.  Expecting ']' but found ${this._token?.value}`);
    }
    for (;;) {
      e.push(this.parseValue());
      this.nextValidToken();
      t = this._token?.type;
      if (t === JSONTokenType.RIGHT_BRACKET) return e;
      if (t === JSONTokenType.COMMA) {
        this.nextToken();
        t = this._token?.type;
        if (!this._strict && (this.checkValidToken(), t === JSONTokenType.RIGHT_BRACKET)) return e;
      } else this._tokenizer.parseError(`Expecting ] or , but found ${this._token?.value}`);
    }
  }
  parseObject() {
    let e = {};
    this.nextValidToken();
    let t = this._token?.type;
    if (t === JSONTokenType.RIGHT_BRACE) return e;
    if (!this._strict && t === JSONTokenType.COMMA) {
      this.nextValidToken();
      t = this._token?.type;
      if (t === JSONTokenType.RIGHT_BRACE) return e;
      this._tokenizer.parseError(`Leading commas are not supported.  Expecting '}' but found ${this._token?.value}`);
    }
    for (;;) {
      t = this._token?.type;
      if (t !== JSONTokenType.STRING) {
        this._tokenizer.parseError(`Expecting string but found ${this._token?.value}`);
      }
      let token = this._token;
      let a = String(token?.value);
      this.nextValidToken();
      t = this._token?.type;
      if (t !== JSONTokenType.COLON) {
        this._tokenizer.parseError(`Expecting : but found ${this._token?.value}`);
      }
      this.nextToken();
      e[a] = this.parseValue();
      this.nextValidToken();
      t = this._token?.type;
      if (t === JSONTokenType.RIGHT_BRACE) return e;
      if (t === JSONTokenType.COMMA) {
        this.nextToken();
        t = this._token?.type;
        if (!this._strict && (this.checkValidToken(), t === JSONTokenType.RIGHT_BRACE)) return e;
      } else this._tokenizer.parseError(`Expecting } or , but found ${this._token?.value}`);
    }
  }
  parseValue() {
    switch ((this.checkValidToken(), this._token?.type)) {
      case JSONTokenType.LEFT_BRACE:
        return this.parseObject();
      case JSONTokenType.LEFT_BRACKET:
        return this.parseArray();
      case JSONTokenType.STRING:
      case JSONTokenType.NUMBER:
      case JSONTokenType.TRUE:
      case JSONTokenType.FALSE:
      case JSONTokenType.NULL:
        return this._token.value;
      case JSONTokenType.NAN:
        if (!this._strict) return this._token.value;
        this._tokenizer.parseError(`Unexpected ${this._token.value}`);
        break;
      default:
        this._tokenizer.parseError(`Unexpected ${this._token?.value}`);
    }
    return null;
  }
};

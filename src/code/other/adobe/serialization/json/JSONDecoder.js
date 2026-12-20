var JSONDecoder = class {
  static {
    __name(this, "JSONDecoder");
  }
  _strict;
  _tokenizer;
  _token = null;
  _value;
  constructor(jsonString, strict) {
    this._strict = strict;
    this._tokenizer = new JSONTokenizer(jsonString, strict);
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
    let array = [];
    this.nextValidToken();
    let tokenType = this._token?.type;
    if (tokenType === JSONTokenType.RIGHT_BRACKET) return array;
    if (!this._strict && tokenType === JSONTokenType.COMMA) {
      this.nextValidToken();
      tokenType = this._token?.type;
      if (tokenType === JSONTokenType.RIGHT_BRACKET) return array;
      this._tokenizer.parseError(`Leading commas are not supported.  Expecting ']' but found ${this._token?.value}`);
    }
    for (;;) {
      array.push(this.parseValue());
      this.nextValidToken();
      tokenType = this._token?.type;
      if (tokenType === JSONTokenType.RIGHT_BRACKET) return array;
      if (tokenType === JSONTokenType.COMMA) {
        this.nextToken();
        tokenType = this._token?.type;
        if (!this._strict && (this.checkValidToken(), tokenType === JSONTokenType.RIGHT_BRACKET)) return array;
      } else this._tokenizer.parseError(`Expecting ] or , but found ${this._token?.value}`);
    }
  }
  parseObject() {
    let object = {};
    this.nextValidToken();
    let tokenType = this._token?.type;
    if (tokenType === JSONTokenType.RIGHT_BRACE) return object;
    if (!this._strict && tokenType === JSONTokenType.COMMA) {
      this.nextValidToken();
      tokenType = this._token?.type;
      if (tokenType === JSONTokenType.RIGHT_BRACE) return object;
      this._tokenizer.parseError(`Leading commas are not supported.  Expecting '}' but found ${this._token?.value}`);
    }
    for (;;) {
      tokenType = this._token?.type;
      if (tokenType !== JSONTokenType.STRING) {
        this._tokenizer.parseError(`Expecting string but found ${this._token?.value}`);
      }
      let token = this._token;
      let key = String(token?.value);
      this.nextValidToken();
      tokenType = this._token?.type;
      if (tokenType !== JSONTokenType.COLON) {
        this._tokenizer.parseError(`Expecting : but found ${this._token?.value}`);
      }
      this.nextToken();
      object[key] = this.parseValue();
      this.nextValidToken();
      tokenType = this._token?.type;
      if (tokenType === JSONTokenType.RIGHT_BRACE) return object;
      if (tokenType === JSONTokenType.COMMA) {
        this.nextToken();
        tokenType = this._token?.type;
        if (!this._strict && (this.checkValidToken(), tokenType === JSONTokenType.RIGHT_BRACE)) return object;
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

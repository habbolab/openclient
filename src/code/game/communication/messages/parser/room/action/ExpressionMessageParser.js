var ExpressionMessageParser = class {
  static {
    __name(this, "ExpressionMessageParser");
  }
  _userId = 0;
  _expressionType = -1;
  get userId() {
    return this._userId;
  }
  get expressionType() {
    return this._expressionType;
  }
  flush() {
    this._userId = 0;
    this._expressionType = -1;
    return true;
  }
  parse(wrapper) {
    return wrapper
      ? ((this._userId = wrapper.readInteger()), (this._expressionType = wrapper.readInteger()), true)
      : false;
  }
};

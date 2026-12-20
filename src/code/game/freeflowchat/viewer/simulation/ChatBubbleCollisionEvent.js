var ChatBubbleCollisionEvent = class {
  constructor(first, second) {
    this._first = first;
    this._second = second;
  }
  static {
    __name(this, "ChatBubbleCollisionEvent");
  }
  get first() {
    return this._first;
  }
  get second() {
    return this._second;
  }
  get top() {
    return this._first.y < this._second.y ? this._first : this._second;
  }
  get bottom() {
    return this._first.y >= this._second.y ? this._first : this._second;
  }
  get left() {
    return this._first.x < this._second.x ? this._first : this._second;
  }
  get right() {
    return this._first.x >= this._second.x ? this._first : this._second;
  }
  get areSameY() {
    return Math.trunc(this._first.y) === Math.trunc(this._second.y);
  }
  get older() {
    return this._first.timeStamp < this._second.timeStamp ? this._first : this._second;
  }
};

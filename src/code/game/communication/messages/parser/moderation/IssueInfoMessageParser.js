var IssueInfoMessageParser = class {
  static {
    __name(this, "IssueInfoMessageParser");
  }
  _issueData = null;
  get issueData() {
    return this._issueData;
  }
  flush() {
    this._issueData = null;
    return true;
  }
  parse(wrapper) {
    let t = wrapper.readInteger();
    let r = wrapper.readInteger();
    let a = wrapper.readInteger();
    let s = wrapper.readInteger();
    let o = wrapper.readInteger();
    let d = wrapper.readInteger();
    let c = wrapper.readInteger();
    let f = wrapper.readInteger();
    let l = wrapper.readString();
    let b = wrapper.readInteger();
    let _ = wrapper.readString();
    let u = wrapper.readInteger();
    let p = wrapper.readString();
    let m = wrapper.readString();
    let v = wrapper.readInteger();
    let count = wrapper.readInteger();
    let I = [];
    for (let i = 0; i < count; i++) I.push(new PatternMatchData(wrapper));
    this._issueData = new IssueMessageData(t, r, a, s, o, d, c, f, l, b, _, u, p, m, v, I);
    return true;
  }
};

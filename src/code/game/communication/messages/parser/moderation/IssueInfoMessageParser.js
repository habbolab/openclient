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
  parse(e) {
    let t = e.readInteger();
    let r = e.readInteger();
    let a = e.readInteger();
    let s = e.readInteger();
    let o = e.readInteger();
    let d = e.readInteger();
    let c = e.readInteger();
    let f = e.readInteger();
    let l = e.readString();
    let b = e.readInteger();
    let _ = e.readString();
    let u = e.readInteger();
    let p = e.readString();
    let m = e.readString();
    let v = e.readInteger();
    let w = e.readInteger();
    let I = [];
    for (let C = 0; C < w; C++) I.push(new PatternMatchData(e));
    this._issueData = new IssueMessageData(t, r, a, s, o, d, c, f, l, b, _, u, p, m, v, I);
    return true;
  }
};

var VariableLeaderboardDisplayNameFormatter = class {
  static {
    __name(this, "VariableLeaderboardDisplayNameFormatter");
  }
  static suggest(e) {
    if (e == null || e.length === 0) return "Variable";
    let t = e.replace(/[_\-]+/g, " ").split(/\s+/);
    let r = [];
    for (let a of t) {
      if (a.length === 0) continue;
      let s = a.toLowerCase();
      r.push(s.charAt(0).toUpperCase() + s.substring(1));
    }
    return r.length === 0 ? "Variable" : r.join(" ");
  }
};

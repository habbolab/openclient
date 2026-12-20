var VariableLeaderboardDisplayNameFormatter = class {
  static {
    __name(this, "VariableLeaderboardDisplayNameFormatter");
  }
  static suggest(name) {
    if (name == null || name.length === 0) return "Variable";
    let words = name.replace(/[_\-]+/g, " ").split(/\s+/);
    let parts = [];
    for (let word of words) {
      if (word.length === 0) continue;
      let lowerWord = word.toLowerCase();
      parts.push(lowerWord.charAt(0).toUpperCase() + lowerWord.substring(1));
    }
    return parts.length === 0 ? "Variable" : parts.join(" ");
  }
};

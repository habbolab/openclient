var InfoStandTimeFormatter = class {
  static {
    __name(this, "DateStringParser");
  }
  static formatSeconds(e) {
    let t = Math.floor(e);
    let r = Math.floor(t / 3600);
    let a = r * 3600;
    let s = Math.floor((t - a) / 60);
    let o = t - a - s * 60;
    let d = `${r}:`;
    let c = `${s < 10 ? "0" : ""}${s}:`;
    let f = `${o < 10 ? "0" : ""}${o}`;
    return `${d}${c}${f}`;
  }
};

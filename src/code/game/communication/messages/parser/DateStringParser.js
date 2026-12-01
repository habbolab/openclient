var DateStringParser = class {
  static {
    __name(this, "DateStringParser");
  }
  static parseDateString(e) {
    return e == null || (e.length !== 10 && e.length !== 19)
      ? null
      : ((e = e.replace("-", "/")), (e = e.replace("-", "/")), (e = e.replace("T", " ")), new Date(Date.parse(e)));
  }
};

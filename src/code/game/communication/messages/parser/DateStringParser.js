var DateStringParser = class {
  static {
    __name(this, "DateStringParser");
  }
  static parseDateString(dateString) {
    return dateString == null || (dateString.length !== 10 && dateString.length !== 19)
      ? null
      : ((dateString = dateString.replace("-", "/")),
        (dateString = dateString.replace("-", "/")),
        (dateString = dateString.replace("T", " ")),
        new Date(Date.parse(dateString)));
  }
};

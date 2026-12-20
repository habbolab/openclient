var TypeCast = class {
  static {
    __name(this, "TypeCast");
  }
  static as({ value, classType: classType = null, guard: guard = null }) {
    return (classType == null && guard == null) ||
      (classType != null && !(value instanceof classType)) ||
      (guard != null && !guard(value))
      ? null
      : value;
  }
};

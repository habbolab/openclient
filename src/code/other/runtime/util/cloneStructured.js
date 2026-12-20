function cloneStructured(value) {
  return typeof structuredClone == "function" ? structuredClone(value) : value;
}
__name(cloneStructured, "cloneStructured");

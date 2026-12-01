function cloneStructured(i) {
  return typeof structuredClone == "function" ? structuredClone(i) : i;
}
__name(cloneStructured, "cloneStructured");

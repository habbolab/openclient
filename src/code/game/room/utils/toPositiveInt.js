function toPositiveInt(value) {
  let integer = value | 0;
  return integer >= 1 ? integer : 1;
}
__name(toPositiveInt, "toPositiveInt");

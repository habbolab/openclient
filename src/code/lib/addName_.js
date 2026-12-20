function addName_(names, classname, name) {
  let trimmedName = name?.trim();
  if (classname && trimmedName && trimmedName !== classname) {
    names.set(classname, trimmedName);
  }
}
__name(addName_, "addName");

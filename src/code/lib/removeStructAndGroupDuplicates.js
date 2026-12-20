function removeStructAndGroupDuplicates(first, second) {
  let seenStructNames = new Set();
  let seenGroupKeys = new Set();
  let structs = [...first.structs, ...second.structs].filter((struct) =>
    seenStructNames.has(struct.name) ? false : (seenStructNames.add(struct.name), true),
  );
  let groups = [...first.groups, ...second.groups].filter((group) => {
    let groupKey = `${group.name}-${group.binding}`;
    return seenGroupKeys.has(groupKey) ? false : (seenGroupKeys.add(groupKey), true);
  });
  return { structs, groups };
}
var initRemoveStructAndGroupDuplicates = __esm(() => {
  "use strict";

  __name(removeStructAndGroupDuplicates, "removeStructAndGroupDuplicates");
});

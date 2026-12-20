function extractStructAndGroups(wgsl) {
  let groupBindingRegex = /(^|[^/])@(group|binding)\(\d+\)[^;]+;/g;
  let groupRegex = /@group\((\d+)\)/;
  let bindingRegex = /@binding\((\d+)\)/;
  let varRegex = /var(<[^>]+>)? (\w+)/;
  let typeRegex = /:\s*([\w<>]+)/;
  let structRegex = /struct\s+(\w+)\s*{([^}]+)}/g;
  let memberRegex = /(\w+)\s*:\s*([\w\<\>]+)/g;
  let structNameRegex = /struct\s+(\w+)/;
  let groups = wgsl.match(groupBindingRegex)?.map((declaration) => {
    let varMatch = declaration.match(varRegex);
    let varModifier = varMatch?.[1] ?? "";
    let accessMode;
    if (varModifier === "<uniform>") {
      accessMode = "uniform";
    } else {
      if (varModifier.startsWith("<storage")) {
        accessMode = "storage";
      }
    }
    return {
      group: parseInt(declaration.match(groupRegex)[1], 10),
      binding: parseInt(declaration.match(bindingRegex)[1], 10),
      name: varMatch[2],
      accessMode,
      type: declaration.match(typeRegex)[1],
    };
  });
  if (!groups) return { groups: [], structs: [] };
  let structs =
    wgsl
      .match(structRegex)
      ?.map((structSource) => {
        let structName = structSource.match(structNameRegex)[1];
        let membersByName = structSource.match(memberRegex).reduce((members, member) => {
          let [memberName, memberType] = member.split(":");
          members[memberName.trim()] = memberType.trim();
          return members;
        }, {});
        return membersByName ? { name: structName, members: membersByName } : null;
      })
      .filter(({ name: structName }) =>
        groups.some((group) => group.type === structName || group.type.includes(`<${structName}>`)),
      ) ?? [];
  return { groups, structs };
}
var initExtractStructAndGroups = __esm(() => {
  "use strict";

  __name(extractStructAndGroups, "extractStructAndGroups");
});

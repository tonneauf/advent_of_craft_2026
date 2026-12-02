import { configure, getConfig } from "approvals";

// The default reporters, minus "nodediff", which crashes in approvals 7.3.
// Without a diff tool installed, "gitdiff" prints the difference in the console.
configure({
  ...getConfig(),
  reporters: ["gitdiff"],
});

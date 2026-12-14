# T-016 One link for the class (D-065)

Status: in-progress   Owner: main session   Priority: P0   Gate: release (owner merge)

## Goal / acceptance criteria

https://shgge.github.io/vrt1/ with no parameters opens the full hands lesson (`?preview=1&u02=1&hands=1`, route V
bundle). Links with parameters behave as before. The launch panel no longer shows «Туршилтын хувилбар».

## Intent (write BEFORE editing)

- Files to touch: webpack.config.cjs (ROUTE_V_LOADER), src/ui/launch.js (shellNote draw), docs/content/SCRIPT.md (SH.sys.1 note).
- Approach: the inline loader rewrites an empty `location.search` to the class preset with history.replaceState, then
  loads v/index.bundle.js; launch.js drops the shellNote line.
- Done when: check.sh green; prod build served locally: bare URL loads v/ bundle with hands=1 (0 errors, shot looked
  at); `?preview=1&u02=1` and a plain-parameter link unchanged; hands=1 audit green; perf --prod <= 505,000.

## Steps

- [x] 1 loader + launch panel — commit: (this)
- [ ] 2 checks (local prod serve, audit, perf) — commit:
- [ ] 3 release (PR, owner merge, deploy check) — commit:

## Evidence

## Notes for the next agent

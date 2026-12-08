# Task 3 - Step 4: Client Dependency Audit

## Scope delivered on `task3-step-4`

Recorded the purpose, assessment, registry metadata, maintainer assessment, and
license for every direct client dependency. Added an automated allow-list check
that traverses the resolved client dependency graph from `package-lock.json`.

## Verification

- `npm run check:licenses` checks the resolved graph and fails for an unknown or
  disallowed license.
- `npm audit` identified a moderate advisory in Expo's transitive
  `minimatch@10.2.6` build-tool dependency. It is documented for reassessment
  when Expo updates its dependency range; the workflow threshold is specified
  in Step 5.

## Decisions

All direct dependencies are needed for the native/web client. No needless or
suspect direct dependency was found, so none were removed.

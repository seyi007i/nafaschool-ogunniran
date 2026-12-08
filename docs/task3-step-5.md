# Task 3 - Step 5: Pull-Request Quality Gate

## Scope delivered on `task3-step-5`

Added a pull-request GitHub Actions workflow that installs from the lockfile,
runs API/client tests and type checking, audits dependencies, checks client
licenses, and exports the Expo web build.

## Test levels in the gate

- Unit tests cover fee rules and client response/state behavior.
- Route integration tests exercise real HTTP routes with the in-memory store
  and fake payment provider.
- The network-drop end-to-end test starts checkout, loses the client connection
  during verification, and asserts no server payment is recorded and no client
  confirmation callback fires.

## Required status check

The workflow is configured to run on pull requests. A repository administrator
must enable branch protection and mark the `Verify API, client, dependencies,
and licenses` job as a required status check in GitHub; that setting is not
stored in this repository.

The audit currently reports moderate `minimatch` advisories in Expo's
transitive build toolchain. The workflow fails on high-severity findings while
displaying moderate findings in its log; see [dependency-audit.md](./dependency-audit.md).

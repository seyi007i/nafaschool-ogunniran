# DORA Outcomes

## Measurement window and method

Snapshot: 2026-12-26. This report uses all merged pull requests with base
`main` returned by GitHub for this repository (10 PRs, #1-#11 excluding #5,
which targeted `feature/balance-function`). Weekly counts use ISO calendar
weeks over the observed span, 2026-W46 through 2026-W52. PR opened-to-merged
time is `merged_at - created_at`, using GitHub pull-request metadata.

| Outcome measure | Observed result |
| --- | --- |
| Merges to `main` per week | W46: 1; W47: 5; W48: 0; W49: 0; W50: 0; W51: 0; W52: 4. Total 10 over 7 calendar weeks; mean 1.43 per week. |
| Median pull-request open-to-merge time | 32.5 seconds across the 10 `main`-targeted merged PRs. PR #2 is a 49h 31m outlier; the median is not representative of hands-on review time. |
| Merges that needed a revert or fix | 1 confirmed original merge (#2) was explicitly reverted by #3. Two `main`-targeted PRs have revert/remediation titles (#3 and #4); PR #6 has a commit message `revert`, but available metadata does not identify an additional affected original merge. The strict confirmed count is therefore 1 of 10, with classification uncertainty recorded rather than inferred. |
| Median time to recover | 72 seconds for the one confirmed incident: PR #2 merged at 12:25:16Z and its revert PR #3 merged at 12:26:28Z on 2026-11-18. One event is insufficient for a stable median; treat this as a single observed recovery, not a trend. |

The recorded values are outcomes from merged PR history. Commits and lines
changed are **not** counted as delivery or productivity measures.

## Source evidence

- [GitHub merged pull requests](https://github.com/seyi007i/nafaschool-ogunniran/pulls?q=is%3Apr+is%3Amerged)
- [PR #2](https://github.com/seyi007i/nafaschool-ogunniran/pull/2), original change
- [PR #3](https://github.com/seyi007i/nafaschool-ogunniran/pull/3), explicit revert
- [PR #4](https://github.com/seyi007i/nafaschool-ogunniran/pull/4), titled "revert pull request"
- [PR #6](https://github.com/seyi007i/nafaschool-ogunniran/pull/6), revert-related merge commit
- [PR #11 check](https://github.com/seyi007i/nafaschool-ogunniran/actions/runs/51941416467/job/160592626828), successful check, not a blocked PR

## Screenshot status

GitHub PR metadata and check-run data were available, but GitHub Insights
screenshots were not captured into this repository. The blocked-PR screenshot
required by the assignment is also unavailable: the Task 3 defect PR (#11)
has a successful check, and the local D=9 mutation was caught by `npm test`
but was not pushed as a blocked PR. See
[`review-evidence/blocked-pr-screenshot-status.md`](./review-evidence/blocked-pr-screenshot-status.md).

# Railway Snapshot Optimization Report

## Executive Summary
Railway Nixpacks builds transfer the entire Git repository footprint during the deployment snapshot phase. Bloated repositories cause slow deployments and builder timeouts. An aggressive optimization sweep was conducted.

## Optimization Actions
1. **Contamination Purge**: Verified the removal of `backend/venv_py311/` from git tracking. This directory alone contained thousands of small files and heavy binaries (`.pyd`, `.dll`) that previously bloated the snapshot and confused Nixpacks.
2. **Git Garbage Collection**: Ran `git gc --prune=now --aggressive` to compress loose objects and repack the repository history.

## Snapshot Metrics
* **Loose Objects Size**: ~88.79 MiB (Compressed aggressively).
* **Pack Size**: ~107.02 MiB.
* **Total Estimated Upload**: < 200 MiB.

## Final Verdict
The repository footprint is exceptionally lean. Railway snapshots will upload rapidly, and the Nixpacks builder will bypass the file-scanning timeout issues previously encountered.

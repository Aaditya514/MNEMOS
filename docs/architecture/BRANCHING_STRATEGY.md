# PRODUCTION BRANCHING STRATEGY & RELEASE PROTOCOL
## PROJECT MNEMOS — VISUAL SECOND BRAIN
**Document ID:** `ARCH-BRANCH-001`  
**Version:** `1.0.0`  
**Status:** `Active Engineering Standard`  
**Last Updated:** `2026-11-29`  
**Author:** `Engineering Lead & Systems Architect`  

---

## 1. Overview & Core Philosophy

To guarantee that **MNEMOS** maintains continuous stability, deployability, and high-performance WebGL standards, we follow a strict **GitFlow-inspired, Trunk-Hardened Branching Strategy**. 

### Core Rules:
1. **`main` is sacred**: Direct commits to `main` are strictly prohibited. Code only enters `main` via vetted `release/*` or `hotfix/*` Pull Requests.
2. **Every release includes a Release Note**: No release tag is cut without an accompanying changelog and release document in `/docs/releases/vX.Y.Z.md`.
3. **Squash on Merge for Features**: Feature branches are squashed when merging into `develop` to maintain a clean, atomic, bisectable commit log.

---

## 2. Branch Hierarchy & Lifecycle

```mermaid
gitGraph
    commit id: "Initial Commit (Sprint 0)"
    branch develop
    checkout develop
    commit id: "docs: PRD & LLD baseline"
    branch feat/sprint-1-foundation
    checkout feat/sprint-1-foundation
    commit id: "feat(scaffold): vite + r3f setup"
    commit id: "feat(state): zustand spatial store"
    checkout develop
    merge feat/sprint-1-foundation id: "PR #1 (Squash Merge)"
    branch release/v0.2.0
    checkout release/v0.2.0
    commit id: "docs(release): v0.2.0 release notes"
    checkout main
    merge release/v0.2.0 id: "Merge Release v0.2.0" tag: "v0.2.0"
    checkout develop
    merge release/v0.2.0 id: "Sync release back to develop"
```

| Branch Type | Naming Pattern | Base Branch | Target Branch | Lifecycle & Policy |
| :--- | :--- | :--- | :--- | :--- |
| **Production** | `main` | *Root* | *None* | **Protected**. Contains strictly production-ready code. Always tagged with Semantic Versioning (`v1.0.0`). |
| **Integration** | `develop` | `main` | `main` (via release) | **Staging Trunk**. Active integration branch where completed features are merged and tested end-to-end. |
| **Feature** | `feat/<sprint>-<desc>` | `develop` | `develop` | Short-lived (1–3 days). Isolated work on a specific user story. Merged via PR with squash-and-merge. |
| **Bug Fix** | `fix/<sprint>-<desc>` | `develop` | `develop` | Fixes for issues identified during sprint development or integration testing. |
| **Release** | `release/vX.Y.Z` | `develop` | `main` & `develop` | Release hardening branch. Final smoke tests, documentation updates, version bumps, and release notes authoring. |
| **Hotfix** | `hotfix/<desc>` | `main` | `main` & `develop` | Critical production fixes. Branched directly from `main` and merged into both `main` and `develop`. |

---

## 3. Conventional Commits Specification

All commit messages across all branches must follow the [Conventional Commits](https://www.conventionalcommits.org/) specification:

```
<type>(<scope>): <imperative summary in lowercase>

[optional body explaining why this change was made]

[optional footer(s), e.g. Closes #42]
```

### Approved Types:
* `feat`: A new user-facing feature or capability (e.g., `feat(3d): add celestial node hover pulse effect`).
* `fix`: A bug fix or regression fix (e.g., `fix(camera): prevent WASD clipping through room walls`).
* `docs`: Documentation only changes (e.g., `docs(prd): add acceptance criteria for search`).
* `perf`: Performance optimizations (e.g., `perf(render): batch node rendering into InstancedMesh`).
* `refactor`: Code changes that neither fix a bug nor add a feature.
* `test`: Adding or refactoring unit, integration, or visual tests.
* `chore`: Build scripts, tooling configuration, dependency bumps.

---

## 4. Mandatory Release Protocol

With **every release**, an engineering release document must be generated and committed under `docs/releases/vX.Y.Z.md` prior to merging the `release/*` branch into `main`.

### Release Steps:
1. **Cut Release Branch**: `git checkout -b release/vX.Y.Z develop`
2. **Version Bump**: Bump version in `package.json` and documentation headers.
3. **Author Release Notes**: Create `docs/releases/vX.Y.Z.md` using the official template.
4. **Final Smoke Test**: Verify WebGL 60 FPS, search latency, and zero console errors.
5. **Merge to Main**: Create PR from `release/vX.Y.Z` into `main`. Merge with merge commit.
6. **Tag Release**: Tag `main` with `git tag -a vX.Y.Z -m "Release vX.Y.Z"` and push tags.
7. **Back-merge to Develop**: Merge `release/vX.Y.Z` back into `develop` to keep integration up to date.

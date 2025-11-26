DRAMA-BOX — Review Summary & MVP Preparation Tasks
=================================================

Date: 2025-11-26

Summary
-------
This document captures the high-priority findings from a full-repo review and the initial changes applied to prepare the codebase for MVP and safe testnet deployments.

Critical issues found (actioned or recommended)
----------------------------------------------
1. Secrets in repo
   - `backend/.env` is present in the repository. Remove and rotate secrets immediately. Use environment/CI secrets or a secrets manager.

2. Committed artifacts
   - `node_modules/` and `dist/` are present in packages. Add .gitignore entries and remove from git history.

3. Solidity contract issues (fixed in repo)
   - Removed incorrect `Ownable(msg.sender)` constructor call (OpenZeppelin Ownable expects no args).
   - Replaced plain `IERC20.transfer(...)` with OpenZeppelin `SafeERC20.safeTransfer(...)` to support non-standard ERC20s (USDT compatibility).
   - Added `Pausable` support, a `MAX_BATCH_SIZE` guard, and an `EmergencyWithdrawn` event. Added nonReentrant to withdraw.

4. Batch processing gas risk
   - Enforced a `MAX_BATCH_SIZE` limit. Consider off-chain batching or merkle-pulls for very large batches.

5. Emergency & ownership
   - Emergency withdraw is restricted to owner and emits an event. Consider timelock/multisig in production.

6. CI & tests
   - Added a minimal GitHub Actions workflow to run backend tests and compile smart contracts. Extend CI to run solidity tests and mobile checks.

Immediate commands you should run locally (recommended)
------------------------------------------------------
# Inspect git status
cd /Users/elnaz/DARAMA-BOX
git status --short

# Stop tracking sensitive/large files and commit .gitignore
# (run AFTER you verify the .gitignore created by this change)
git rm -r --cached backend/node_modules backend/dist mobile/node_modules || true
git rm --cached backend/.env || true
git add .
git commit -m "chore: add .gitignore, remove node_modules/dist/.env from tracking"

# Rotate secrets
# Replace secrets in any environment/CI and do not re-add .env to version control.

What I changed (files added/updated)
------------------------------------
- Created `REVIEW_REPORT_MVP_PREP.md` (this file)
- Created top-level `.gitignore` to avoid committing node_modules/dist/.env
- Updated `blockchain/contracts/DramaBoxRewards.sol` to use SafeERC20, Pausable, remove invalid Ownable constructor call, add batch limit & withdraw event
- Created `.github/workflows/ci.yml` with a minimal CI that runs backend tests and Hardhat compile

Next recommended steps (prioritized)
------------------------------------
1. Remove `backend/.env` from the repository, rotate all secrets, and ensure secrets are provided via environment or CI secrets.
2. Run `hardhat test` in `blockchain/` and add tests that cover non-standard ERC20 behavior and reentrancy.
3. Add Dependabot and static analysis (Slither) for smart contracts.
4. Consider migrating to signed-claim flow (backend signs claim, user pulls) to reduce centralization.
5. Harden owner actions (multisig/timelock) before mainnet deployment.

If you want, I can:
- Apply the git cleanup commands for you (I can produce the exact commands and, if desired, run them in a terminal).
- Expand the CI to run solidity tests and mobile checks.
- Implement signed-claim pattern and add tests.


End of report.

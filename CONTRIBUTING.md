# Contributing Guidelines

Thank you for your interest in contributing to Transfero's managed ERC-20 project. We appreciate community involvement and want to make the process as smooth as possible.

## Getting Started

- Fork the repository and create topic branches from `main`.
- Install dependencies with `npm install`.
- Create a fresh `.env` from `.env.example` and populate only the variables you need for local testing.

## Development Workflow

1. Format and lint using your editor's TypeScript support (no automated formatter is enforced yet).
2. Run the Hardhat test suite:
   ```bash
   npx hardhat test
   ```
3. When modifying Solidity contracts, include accompanying tests or explain in the PR why they are not required.
4. Ensure `npm run hardReset` succeeds before opening a PR; this exercises the clean build flow.

## Commit & PR Standards

- Write clear, descriptive commit messages.
- Reference related issues in your PR description.
- Document behavioural changes in `README.md` and/or `TOKEN_EVOLUTION.md`.
- Keep PRs focused—multiple unrelated changes should be split into separate PRs.

## Reporting Issues

- Use GitHub issues for bug reports and feature requests.
- Include environment details, reproduction steps, and expected vs. actual behaviour.
- For security-sensitive findings, **do not** open an issue—follow the disclosure process outlined in [SECURITY.md](SECURITY.md).

By contributing, you agree that your submissions will be licensed under the same [Apache 2.0 License](LICENSE) that governs this project.

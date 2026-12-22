# Copilot tools audit — Cravecraft

Audited 2026-12-22 for this workspace and VS Code profile. Credential values and Netlify site IDs were not read or recorded.

## 1. Tools available now

- **This Copilot SDK session:** workspace file/search/edit tools, PowerShell, Git, and browser tools (`openBrowserPage`, `readPage`, `screenshotPage`, `runPlaywrightCode`). These are session tools, not project MCP servers. The local Vite app is available at `http://localhost:5173/`.
- **GitHub MCP:** tools are exposed in this session for repository search, pull requests, issues, and GitHub Actions. The installed `github.vscode-pull-request-github` extension also provides GitHub UI integration.
- **React/TypeScript:** VS Code's built-in TypeScript/JavaScript language support and the project's React, TypeScript, and Vite dependencies. Installed editor extensions include ESLint, Prettier, and Tailwind CSS IntelliSense; the project lint command is `oxlint`, and the project does not use Tailwind.
- **Project validation:** `npm run build` and `npm run lint` are configured and available.
- **Gemini development:** `@google/genai` and `@netlify/functions` are project dependencies, with existing API/function source. No local Gemini credential is configured.
- **Relevant assistant skills:** `vercel-react-best-practices`, `web-design-guidelines`, `vercel-optimize`, and `typescript-setup`. Skills provide guidance; they are not MCP servers or VS Code extensions.

Installed VS Code extensions (`code --list-extensions --show-versions`): `astx-jp.vscode-pptx-viewer`, `bradlc.vscode-tailwindcss`, `charliermarsh.ruff`, `dbaeumer.vscode-eslint`, `esbenp.prettier-vscode`, `github.vscode-pull-request-github`, `mechatroner.rainbow-csv`, `ms-python.debugpy`, `ms-python.python`, `ms-python.vscode-pylance`, `ms-python.vscode-python-envs`, `ms-vscode.powershell`, `tomoki1207.pdf`, and `xshrim.txt-syntax`.

## 2. Unavailable or not configured

- No workspace `.vscode/settings.json`, `.vscode/extensions.json`, or `.vscode/mcp.json` exists. No other workspace MCP file or user MCP config was found; the inspected VS Code user settings contain no MCP keys.
- No `github.copilot` or `github.copilot-chat` VS Code extension is installed, and the Copilot SDK extension manager discovered no loaded extensions. The GitHub MCP tools above are available to this session, not configured in the workspace.
- No Netlify CLI, Netlify VS Code extension, or Netlify MCP tool is available. `netlify.toml` and a local `.netlify/state.json` exist, but authenticated deployment status cannot be inspected here.
- No `GEMINI_API_KEY` is set in this process, and no local `.env` or `.env.local` file exists. A remote Netlify secret was not inspected. The Gemini SDK is present, but live API access is unconfirmed.
- No image-generation tool is exposed. No project-installed Playwright, axe, Lighthouse, or dedicated web-performance profiler is present. Browser-based manual interaction and visual checks are available in this session, but are not an npm test suite or automated accessibility scanner.

## 3. Configuration files changed

- No MCP, VS Code, deployment, or secret configuration was changed.
- This audit report is the only file created.

## 4. Manual actions still required

- Sign in to GitHub in VS Code to use the installed Pull Requests extension if it is not already authenticated.
- For Netlify deployment inspection, install/use the Netlify CLI or an approved Netlify integration and sign in manually. No deploy or production setting was changed.
- For live Gemini calls, set `GEMINI_API_KEY` through a user-controlled server/Netlify secret store. Do not commit it or use a `VITE_` variable.
- Add approved image-generation, automated accessibility, or performance tools only if those capabilities are needed.

## 5. Recommended Cravecraft workflow

1. Run `npm run dev` and use this session's browser tools for gameplay, responsive, keyboard, reduced-motion, and visual checks.
2. Run `npm run lint` and `npm run build` after code changes.
3. Use GitHub MCP for repository/PR/issue/Actions inspection when needed.
4. Inspect Netlify deployment status only after the user authenticates a Netlify CLI/integration; keep production secrets and deployment settings user-managed.

# criptonautas-anonist-dev-github

**ENGLISH** | [ESPAÑOL](README.es.md)

Maintained by Criptonautas. Not affiliated with or endorsed by Discourse (Civilized Discourse Construction Kit, Inc.) or Anthropic.

anonist_dev is the development agent of comunidad.criptonautas.co. You ask it for a change in a Discourse topic or private message; it opens a GitHub issue in the right `criptonautas` repo; Claude Code works on it in GitHub Actions under the `anonist-dev` GitHub App; the pull request is posted back in the same topic.

```
Discourse topic → anonist_dev agent → create_dev_task tool → GitHub issue (@anonist_dev)
  → reusable workflow (claude-code-action) → branch anonist-dev/… → pull request → reply in topic
```

## Contents

| Path | What it is |
| --- | --- |
| `.github/workflows/anonist-dev.yml` | Reusable workflow: runs Claude Code, opens the PR, replies in Discourse |
| `examples/anonist-dev.yml` | Caller workflow to copy into each repo |
| `discourse/create-dev-task.js` | Discourse AI custom tool that opens the issue |
| `discourse/comment-dev-task.js` | Discourse AI custom tool that sends answers and approvals to the issue |
| `discourse/agent-prompt.md` | System prompt of the anonist_dev agent |

## Setup

### 1. GitHub App

1. Organization settings → Developer settings → GitHub Apps → New GitHub App, named `anonist-dev`. Webhook: off.
2. Repository permissions: Contents, Issues and Pull requests, read and write.
3. Create a private key in the app's **Credentials → Key pairs → New key**, and install the app on the repos anonist_dev may work on.

### 2. Organization secrets

| Secret | Value |
| --- | --- |
| `CLAUDE_CODE_OAUTH_TOKEN` | Claude plan token from `claude setup-token`. Runs use the plan's limits; the API credits included in a plan do not cover this Action |
| `ANONIST_DEV_APP_ID` | App ID of `anonist-dev` |
| `ANONIST_DEV_APP_PRIVATE_KEY` | Contents of the `.pem` key |
| `DISCOURSE_API_KEY` | Optional until Discourse is set up. Discourse API key, single user `anonist_dev` (the agent's bot user), granular scope Topics → write |

### 3. Each repo

Copy `examples/anonist-dev.yml` to `.github/workflows/anonist-dev.yml`. Skills in the repo's own `.claude/skills/` load automatically. Default plugins: `comunidad` and `marca` from `nautas-skills`, `i-have-adhd` (always on) and `frontend-design` from the official marketplace. Repositories with an `about.json` or `plugin.rb` also get Discourse's own skills (HTML/CSS, frontend, site settings, themes, blocks), pinned to a commit in the workflow. Override the plugins in the caller:

```yaml
jobs:
  anonist-dev:
    uses: criptonautas/criptonautas-anonist-dev-github/.github/workflows/anonist-dev.yml@main
    with:
      plugin_marketplaces: |
        https://github.com/criptonautas/nautas-skills.git
      plugins: |
        comunidad@criptonautas
    secrets: inherit
```

### 4. Discourse

1. **Secret:** Admin → AI → Secrets, a fine-grained GitHub PAT with Issues read and write on the `criptonautas` repos.
2. **Tool:** Admin → Plugins → Discourse AI → Tools → New tool `create_dev_task`, with string parameters `repo`, `title` and `request` (all required), the script from `discourse/create-dev-task.js`, and a secret contract with alias `github_token` bound to the secret above. Create `comment_dev_task` the same way, with parameters `repo` (string), `issue_number` (number) and `message` (string), all required, and the script from `discourse/comment-dev-task.js`.
3. **Agent:** new agent `anonist_dev` with the prompt from `discourse/agent-prompt.md`, the tools `create_dev_task` and `comment_dev_task`, and access limited to the developers group. Discourse names its bot user `anonist_dev_bot`; rename it to `anonist_dev`.
4. **GitHub plugin (bundled in core):** enable `github pr status enabled`, set `github_onebox_access_tokens` (core setting) and add an organization webhook for Pull requests and Pull request reviews, so the PR onebox shows its live status. Enable `github linkback enabled` with `criptonautas/*` so the PR links back to the topic.

## Security

- Only people with write access can trigger the workflow; claude-code-action checks it.
- The Discourse tool accepts only a repo name inside `criptonautas` and needs confirmation in the agent prompt.
- The workflow reads the topic id from the issue body only as `<!-- discourse-topic-id: N -->` with a numeric id.

## License

Code: [MIT](LICENSE). Documentation: [CC BY-NC-SA 4.0](CC-BY-NC-SA-4.0.txt).

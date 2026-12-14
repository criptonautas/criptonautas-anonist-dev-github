// Discourse AI custom tool "comment_dev_task".
// Parameters: repo (string, required), issue_number (number, required), message (string, required).
// Secret contract: alias "github_token" -> the same fine-grained PAT as create_dev_task.
const OWNER = "criptonautas";

function invoke(params) {
  const repo = String(params.repo || "").trim();
  const issueNumber = Number(params.issue_number);
  const message = String(params.message || "").trim();

  if (!/^[A-Za-z0-9._-]{1,100}$/.test(repo)) return { error: "Invalid repo name. Use only the repo name, without the owner." };
  if (!Number.isInteger(issueNumber) || issueNumber < 1) return { error: "issue_number must be a positive integer." };
  if (!message) return { error: "message is required." };
  if (!context.topic_id) return { error: "This tool only works inside a topic or private message." };

  const body = [
    `@anonist_dev ${message}`,
    "",
    `Answered by ${context.username} in ${discourse.baseUrl}/t/${context.topic_id}`,
  ].join("\n");

  const res = http.post(`https://api.github.com/repos/${OWNER}/${repo}/issues/${issueNumber}/comments`, {
    headers: {
      Authorization: `Bearer ${secrets.get("github_token")}`,
      Accept: "application/vnd.github+json",
      "X-GitHub-Api-Version": "2022-11-28",
      "Content-Type": "application/json",
      "User-Agent": "anonist-dev",
    },
    body: JSON.stringify({ body }),
  });

  if (res.status !== 201) return { error: `GitHub answered ${res.status}`, detail: String(res.body).slice(0, 300) };
  return { comment_url: JSON.parse(res.body).html_url };
}

function details() {
  return "Sent the answer to anonist_dev on GitHub";
}

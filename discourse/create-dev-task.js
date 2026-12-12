// Discourse AI custom tool "create_dev_task".
// Parameters: repo (string, required), title (string, required), request (string, required).
// Secret contract: alias "github_token" -> fine-grained PAT with Issues read/write on the criptonautas repos.
const OWNER = "criptonautas";

function invoke(params) {
  const repo = String(params.repo || "").trim();
  const title = String(params.title || "").trim().slice(0, 200);
  const request = String(params.request || "").trim();

  if (!/^[A-Za-z0-9._-]{1,100}$/.test(repo)) return { error: "Invalid repo name. Use only the repo name, without the owner." };
  if (!title || !request) return { error: "title and request are required." };
  if (!context.topic_id) return { error: "This tool only works inside a topic or private message." };

  const topicUrl = `${discourse.baseUrl}/t/${context.topic_id}`;
  const body = [
    `@anonist_dev ${request}`,
    "",
    `Requested by ${context.username} in ${topicUrl}`,
    "",
    `<!-- discourse-topic-id: ${context.topic_id} -->`,
  ].join("\n");

  const res = http.post(`https://api.github.com/repos/${OWNER}/${repo}/issues`, {
    headers: {
      Authorization: `Bearer ${secrets.get("github_token")}`,
      Accept: "application/vnd.github+json",
      "X-GitHub-Api-Version": "2022-11-28",
      "Content-Type": "application/json",
      "User-Agent": "anonist-dev",
    },
    body: JSON.stringify({ title, body }),
  });

  if (res.status !== 201) return { error: `GitHub answered ${res.status}`, detail: String(res.body).slice(0, 300) };
  const issue = JSON.parse(res.body);
  return { issue_url: issue.html_url, issue_number: issue.number };
}

function details() {
  return "Created a GitHub task for anonist_dev";
}

import { execSync } from "child_process";

const TOKEN = process.env.GITHUB_TOKEN;
const REPO_NAME = "reliefpulse";
const USERNAME = "rifafathima2311000";

if (!TOKEN || TOKEN.length < 20) {
  console.error("❌ GITHUB_TOKEN is missing or too short:", TOKEN?.length);
  process.exit(1);
}

console.log("✅ Token found, length:", TOKEN.length);

// 1. Create repository via GitHub API
const res = await fetch("https://api.github.com/user/repos", {
  method: "POST",
  headers: {
    Authorization: `Bearer ${TOKEN}`,
    "Content-Type": "application/json",
    "User-Agent": "ReliefPulse",
  },
  body: JSON.stringify({
    name: REPO_NAME,
    description: "AI-powered disaster relief resource management system for India — MCA final-year project",
    private: false,
    auto_init: false,
  }),
});

const data = await res.json();

if (res.status === 201) {
  console.log("✅ Repository created:", data.html_url);
} else if (res.status === 422 && data.errors?.[0]?.message?.includes("already exists")) {
  console.log("ℹ️  Repository already exists, continuing...");
} else {
  console.error("❌ Failed to create repo:", res.status, JSON.stringify(data));
  process.exit(1);
}

// 2. Set up git remote and push
const remoteUrl = `https://${USERNAME}:${TOKEN}@github.com/${USERNAME}/${REPO_NAME}.git`;

try {
  const currentRemote = execSync("git remote get-url origin 2>/dev/null || echo ''").toString().trim();
  if (currentRemote) {
    console.log("🔄 Updating existing remote...");
    execSync(`git remote set-url origin "${remoteUrl}"`);
  } else {
    console.log("➕ Adding remote...");
    execSync(`git remote add origin "${remoteUrl}"`);
  }
} catch {
  execSync(`git remote add origin "${remoteUrl}"`);
}

// 3. Configure git identity
execSync('git config user.email "reliefpulse@project.com"');
execSync('git config user.name "ReliefPulse Project"');

// 4. Push
console.log("📤 Pushing to GitHub...");
execSync("git push -u origin main --force", { stdio: "inherit" });

console.log(`\n✅ Done! Repository: https://github.com/${USERNAME}/${REPO_NAME}`);

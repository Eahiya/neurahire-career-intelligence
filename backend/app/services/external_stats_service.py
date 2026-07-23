import logging
import httpx

logger = logging.getLogger("neurahire.external_stats")

LEETCODE_GRAPHQL_URL = "https://leetcode.com/graphql"
GITHUB_API_URL = "https://api.github.com"

LEETCODE_QUERY = """
query userPublicProfile($username: String!) {
  matchedUser(username: $username) {
    username
    submitStatsGlobal {
      acSubmissionNum {
        difficulty
        count
      }
    }
    languageProblemCount {
      languageName
      problemsSolved
    }
    profile {
      ranking
    }
  }
}
"""


async def fetch_leetcode_stats(username: str) -> dict | None:
    try:
        async with httpx.AsyncClient(timeout=10) as client:
            resp = await client.post(
                LEETCODE_GRAPHQL_URL,
                json={"query": LEETCODE_QUERY, "variables": {"username": username}},
                headers={"Content-Type": "application/json", "Referer": "https://leetcode.com"},
            )
            if resp.status_code != 200:
                logger.warning(f"LeetCode API returned {resp.status_code} for {username}")
                return None

            data = resp.json()
            user_data = data.get("data", {}).get("matchedUser")
            if not user_data:
                return None

            ac_stats = user_data.get("submitStatsGlobal", {}).get("acSubmissionNum", [])
            stats = {"total": 0, "easy": 0, "medium": 0, "hard": 0}
            for item in ac_stats:
                d = item.get("difficulty", "").lower()
                c = item.get("count", 0)
                if d == "all":
                    stats["total"] = c
                elif d in stats:
                    stats[d] = c

            langs = {}
            for lp in user_data.get("languageProblemCount", []):
                name = lp.get("languageName", "")
                solved = lp.get("problemsSolved", 0)
                if name and solved > 0:
                    langs[name.lower()] = solved

            ranking = user_data.get("profile", {}).get("ranking")

            return {
                "username": user_data.get("username", username),
                "total_solved": stats["total"],
                "easy_solved": stats["easy"],
                "medium_solved": stats["medium"],
                "hard_solved": stats["hard"],
                "language_stats": langs,
                "ranking": ranking,
            }
    except Exception as e:
        logger.error(f"LeetCode fetch failed for {username}: {e}")
        return None


async def fetch_github_stats(username: str) -> dict | None:
    try:
        async with httpx.AsyncClient(timeout=10) as client:
            resp = await client.get(
                f"{GITHUB_API_URL}/users/{username}",
                headers={"Accept": "application/vnd.github.v3+json"},
            )
            if resp.status_code != 200:
                logger.warning(f"GitHub API returned {resp.status_code} for {username}")
                return None

            user = resp.json()

            repos_resp = await client.get(
                f"{GITHUB_API_URL}/users/{username}/repos",
                params={"per_page": 100, "sort": "pushed", "type": "owner"},
                headers={"Accept": "application/vnd.github.v3+json"},
            )
            repos = repos_resp.json() if repos_resp.status_code == 200 else []

            language_counts = {}
            total_stars = 0
            for repo in repos:
                if isinstance(repo, dict) and not repo.get("fork"):
                    lang = repo.get("language")
                    if lang:
                        language_counts[lang.lower()] = language_counts.get(lang.lower(), 0) + 1
                    total_stars += repo.get("stargazers_count", 0)

            return {
                "username": user.get("login", username),
                "name": user.get("name"),
                "public_repos": user.get("public_repos", 0),
                "followers": user.get("followers", 0),
                "total_stars": total_stars,
                "top_languages": dict(sorted(language_counts.items(), key=lambda x: -x[1])[:10]),
                "avatar_url": user.get("avatar_url"),
                "bio": user.get("bio"),
            }
    except Exception as e:
        logger.error(f"GitHub fetch failed for {username}: {e}")
        return None

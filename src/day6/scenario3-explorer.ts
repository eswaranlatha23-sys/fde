// Scenario 3: The Public API Explorer
//
// Fetches users and posts from https://jsonplaceholder.typicode.com at the same time,
// gives up on any request that takes too long, and answers three questions.
//
// Run:  npm run s3
//       npm run s3 -- --keyword dolorem     (choose the keyword)
//       npm run s3 -- --timeout 1           (a 1 ms timeout, to see it give up)

import { fetchJson, HttpError, isRecord, NetworkError, TimeoutError } from "./fetch-json";

const API = "https://jsonplaceholder.typicode.com";

interface User {
  id: number;
  name: string;
  username: string;
  email: string;
}

interface Post {
  userId: number;
  id: number;
  title: string;
  body: string;
}

function isUser(value: unknown): value is User {
  return isRecord(value) && typeof value.id === "number" && typeof value.name === "string" &&
    typeof value.username === "string" && typeof value.email === "string";
}

function isPost(value: unknown): value is Post {
  return isRecord(value) && typeof value.userId === "number" && typeof value.id === "number" &&
    typeof value.title === "string" && typeof value.body === "string";
}

/** The value after a flag, e.g. option("--keyword", "qui") for `--keyword dolorem`. */
function option(name: string, fallback: string): string {
  const at = process.argv.indexOf(name);
  return at !== -1 && process.argv[at + 1] ? process.argv[at + 1] : fallback;
}

/** Fetch a list and keep only the entries that pass the type guard. */
async function fetchList<T>(path: string, guard: (value: unknown) => value is T, timeoutMs: number): Promise<{ list: T[]; ms: number }> {
  const started = Date.now();
  const data = await fetchJson(`${API}${path}`, timeoutMs);
  if (!Array.isArray(data)) throw new Error(`${path} did not return a list`);
  const list = data.filter(guard);
  if (list.length < data.length) console.warn(`Skipped ${data.length - list.length} malformed record(s) from ${path}.`);
  return { list, ms: Date.now() - started };
}

const escapeRegExp = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const average = (numbers: number[]) => (numbers.length ? numbers.reduce((a, b) => a + b, 0) / numbers.length : 0);

async function main(): Promise<void> {
  const keyword = option("--keyword", "dolorem");
  const timeoutMs = Number(option("--timeout", "5000"));

  // Both requests start now and run at the same time. Promise.all waits for both;
  // if either fails or times out, it rejects and we land in the catch below.
  const started = Date.now();
  let users: User[];
  let posts: Post[];
  try {
    const [userReply, postReply] = await Promise.all([
      fetchList("/users", isUser, timeoutMs),
      fetchList("/posts", isPost, timeoutMs),
    ]);
    users = userReply.list;
    posts = postReply.list;
    const total = Date.now() - started;
    console.log(`Fetched ${users.length} users (${userReply.ms} ms) and ${posts.length} posts (${postReply.ms} ms) in parallel.`);
    console.log(`Total wait: ${total} ms, instead of about ${userReply.ms + postReply.ms} ms one after the other.\n`);
  } catch (error) {
    if (error instanceof TimeoutError) console.error(`Too slow: ${error.message}. Try again, or raise --timeout.`);
    else if (error instanceof NetworkError) console.error(`No connection: ${error.message}`);
    else if (error instanceof HttpError) console.error(`The API refused the request (${error.status}): ${error.message}`);
    else console.error(error instanceof Error ? error.message : String(error));
    process.exitCode = 1;
    return;
  }

  // Group posts by the user who wrote them, once, for all three questions.
  const postsByUser = new Map<number, Post[]>(users.map((user) => [user.id, []]));
  for (const post of posts) postsByUser.get(post.userId)?.push(post);
  const postsOf = (user: User) => postsByUser.get(user.id) ?? [];

  // 1. Who has written the most posts? Several users can share the top count.
  const most = Math.max(0, ...users.map((user) => postsOf(user).length));
  const leaders = users.filter((user) => postsOf(user).length === most);
  console.log("1. Who has written the most posts?");
  if (leaders.length === 1) {
    console.log(`   ${leaders[0].name} (@${leaders[0].username}), with ${most} posts.`);
  } else if (leaders.length === users.length) {
    console.log(`   It's a tie: all ${users.length} users have written ${most} posts each.`);
  } else {
    console.log(`   A tie at ${most} posts: ${leaders.map((user) => user.name).join(", ")}.`);
  }

  // 2. Average post title length (in characters) per user, longest first.
  console.log("\n2. Average post title length per user");
  const titleStats = users
    .map((user) => ({ user, posts: postsOf(user).length, avg: average(postsOf(user).map((post) => post.title.length)) }))
    .sort((a, b) => b.avg - a.avg);
  for (const { user, posts: count, avg } of titleStats) {
    const figure = count ? `${avg.toFixed(1)} characters` : "no posts";
    console.log(`   ${user.name.padEnd(26)} ${figure.padStart(16)}   (${count} posts)`);
  }

  // 3. Which users have posts whose body includes the keyword? Whole word, any case.
  const pattern = new RegExp(`\\b${escapeRegExp(keyword)}\\b`, "i");
  console.log(`\n3. Users with posts whose body includes "${keyword}"`);
  const matches = users
    .map((user) => ({ user, hits: postsOf(user).filter((post) => pattern.test(post.body)) }))
    .filter(({ hits }) => hits.length > 0)
    .sort((a, b) => b.hits.length - a.hits.length);
  if (matches.length === 0) {
    console.log(`   No user has a post containing "${keyword}".`);
  } else {
    for (const { user, hits } of matches) {
      const label = `${hits.length} post${hits.length === 1 ? "" : "s"}`;
      console.log(`   ${user.name.padEnd(26)} ${label.padEnd(8)} (post ${hits.map((post) => post.id).join(", ")})`);
    }
    console.log(`   ${matches.length} of ${users.length} users.`);
  }
}

main();

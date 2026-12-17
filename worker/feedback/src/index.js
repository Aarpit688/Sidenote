const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
}

function json(value, status = 200) {
  return new Response(JSON.stringify(value), {
    status,
    headers: { ...CORS, 'Content-Type': 'application/json' },
  })
}

function valid(data) {
  return (
    data &&
    typeof data.id === 'string' && /^[A-Za-z0-9-]{1,64}$/.test(data.id) &&
    ['bug', 'idea', 'other'].includes(data.category) &&
    typeof data.text === 'string' && data.text.trim().length > 0 && data.text.length <= 2000 &&
    typeof data.version === 'string' && data.version.length <= 40 &&
    typeof data.platform === 'string' && data.platform.length <= 20
  )
}

function githubHeaders(token, accept = 'application/vnd.github+json') {
  return {
    Authorization: `Bearer ${token}`,
    Accept: accept,
    'Content-Type': 'application/json',
    'User-Agent': 'sidenote-feedback',
    'X-GitHub-Api-Version': '2022-11-28',
  }
}

function mapHttpError(status) {
  return status === 429 ? 'rate_limited' : status >= 500 ? 'server' : 'rejected'
}

async function createIssue({ repo, token, labels, title, body }) {
  const response = await fetch(`https://api.github.com/repos/${repo}/issues`, {
    method: 'POST',
    headers: githubHeaders(token),
    body: JSON.stringify({
      title,
      body,
      ...(labels.length ? { labels } : {}),
    }),
  })
  if (!response.ok) return { error: mapHttpError(response.status) }
  const issue = await response.json()
  if (!issue.html_url || !issue.number) return { error: 'server' }
  return { sent: { url: issue.html_url, number: issue.number, kind: 'issue' } }
}

async function githubGraphql(token, query, variables) {
  const response = await fetch('https://api.github.com/graphql', {
    method: 'POST',
    headers: githubHeaders(token, 'application/json'),
    body: JSON.stringify({ query, variables }),
  })
  if (!response.ok) return { error: mapHttpError(response.status) }
  const result = await response.json()
  if (Array.isArray(result.errors) && result.errors.length > 0) {
    return { error: 'rejected' }
  }
  return { data: result.data }
}

function pickDiscussionCategory(nodes, category, preferred) {
  if (!Array.isArray(nodes) || !nodes.length) return null
  const byName = target => {
    const lower = target.toLowerCase()
    return nodes.find(node =>
      node.slug?.toLowerCase() === lower || node.name?.toLowerCase() === lower,
    )
  }
  if (preferred) {
    const explicit = byName(preferred)
    if (explicit) return explicit
  }
  if (category === 'idea') {
    return byName('ideas') || byName('idea') || byName('general') || nodes[0]
  }
  return byName('general') || nodes[0]
}

async function createDiscussion({ repo, token, category, preferredCategory, title, body }) {
  const [owner, name] = repo.split('/')
  if (!owner || !name) return { error: 'server' }

  const lookup = await githubGraphql(
    token,
    `query($owner: String!, $name: String!) {
      repository(owner: $owner, name: $name) {
        id
        hasDiscussionsEnabled
        discussionCategories(first: 25) {
          nodes { id name slug }
        }
      }
    }`,
    { owner, name },
  )
  if (lookup.error) return lookup
  const repository = lookup.data?.repository
  if (!repository?.id || !repository.hasDiscussionsEnabled) {
    return { error: 'discussions_unavailable' }
  }

  const chosen = pickDiscussionCategory(
    repository.discussionCategories?.nodes,
    category,
    preferredCategory,
  )
  if (!chosen?.id) return { error: 'discussions_unavailable' }

  const created = await githubGraphql(
    token,
    `mutation($repositoryId: ID!, $categoryId: ID!, $title: String!, $body: String!) {
      createDiscussion(input: {
        repositoryId: $repositoryId,
        categoryId: $categoryId,
        title: $title,
        body: $body
      }) {
        discussion { url number }
      }
    }`,
    { repositoryId: repository.id, categoryId: chosen.id, title, body },
  )
  if (created.error) return created
  const discussion = created.data?.createDiscussion?.discussion
  if (!discussion?.url || !discussion?.number) return { error: 'server' }
  return { sent: { url: discussion.url, number: discussion.number, kind: 'discussion' } }
}

export default {
  async fetch(request, env) {
    if (request.method === 'OPTIONS') return new Response(null, { headers: CORS })
    if (request.method !== 'POST') return json({ error: 'method' }, 405)
    if (!env.GITHUB_TOKEN) return json({ error: 'server' }, 500)

    let data
    try {
      data = await request.json()
    } catch {
      return json({ error: 'invalid' }, 400)
    }
    if (!valid(data)) return json({ error: 'invalid' }, 400)

    const dedupeKey = `fb:${data.id}`
    const existing = await env.FEEDBACK.get(dedupeKey, 'json')
    if (existing && typeof existing.url === 'string') return json(existing)

    // Basic abuse protection. Free KV allows 1,000 writes/day, so keep the limit low.
    const today = new Date().toISOString().slice(0, 10)
    const ip = request.headers.get('CF-Connecting-IP') || 'unknown'
    const rateKey = `rate:${ip}:${today}`
    const count = Number((await env.FEEDBACK.get(rateKey)) || 0)
    if (count >= 10) return json({ error: 'rate_limited' }, 429)
    await env.FEEDBACK.put(rateKey, String(count + 1), { expirationTtl: 86400 })

    const repo = env.GITHUB_REPO || 'hemanshulabs/sidenote'
    const labels = (env.GITHUB_LABELS || '')
      .split(',')
      .map(label => label.trim())
      .filter(Boolean)
    const summary = data.text.replace(/\s+/g, ' ').trim().slice(0, 80)
    const title = `[${data.category}] ${summary}`
    const body = [
      `Category: ${data.category}`,
      `Version: ${data.version || 'unknown'}`,
      `Platform: ${data.platform || 'unknown'}`,
      '',
      data.text,
      '',
      '---',
      'Sent from Sidenote feedback. Please remove personal or meeting details before discussing.',
    ].join('\n')

    const result = data.category === 'bug'
      ? await createIssue({ repo, token: env.GITHUB_TOKEN, labels, title, body })
      : await createDiscussion({
        repo,
        token: env.GITHUB_TOKEN,
        category: data.category,
        preferredCategory: env.GITHUB_DISCUSSION_CATEGORY,
        title,
        body,
      })

    if (result.error) return json({ error: result.error }, 502)
    await env.FEEDBACK.put(dedupeKey, JSON.stringify(result.sent), { expirationTtl: 60 * 60 * 24 * 30 })
    return json(result.sent)
  },
}

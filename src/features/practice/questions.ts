export const questions = [
  {
    topic: 'Technical',
    title: 'How would you debug a slow API?',
    hint: 'Start with what you would measure. Explain how you would narrow the search and confirm the fix.',
    sample: 'I’d compare slow requests with normal ones and check where the extra time goes. If the database stands out, I’d inspect the query plan. Then I’d repeat the same load test and compare tail latency and error rates.',
  },
  {
    topic: 'Behavioral',
    title: 'Tell me about a time you disagreed with a teammate.',
    hint: 'Choose a real disagreement. Explain the trade-off, what you did together and what you learned.',
    sample: 'We disagreed about [decision]. I wanted [outcome], while my teammate was worried about [risk]. We tested [approach] together, which led us to [decision]. The biggest thing I learned was [lesson].',
  },
  {
    topic: 'System design',
    title: 'How would you design a URL shortener?',
    hint: 'Clarify traffic and link lifetime first. Walk through creating a link and following it.',
    sample: 'I’d store each destination under a unique short code. The redirect service would look up that code and return a redirect. If reads dominate, I’d cache popular links and invalidate them when a destination changes or expires.',
  },
] as const

// URL of the Worker deployed from worker/feedback (see its DEPLOY.txt).
export const FEEDBACK_ENDPOINT = 'https://sidenote-feedback.hemanshuypatil.workers.dev'

export function isConfiguredEndpoint(value: string) {
  return /^https:\/\/[^\s/]+/.test(value) && !value.includes('<')
}

export function feedbackConfigured() {
  return isConfiguredEndpoint(FEEDBACK_ENDPOINT)
}

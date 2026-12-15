export const resumeLimit = 50000

async function readPdf(file: File) {
  const [pdf, worker] = await Promise.all([
    import('pdfjs-dist'),
    import('pdfjs-dist/build/pdf.worker.min.mjs?url'),
  ])
  pdf.GlobalWorkerOptions.workerSrc = worker.default
  const task = pdf.getDocument({
    data: await file.arrayBuffer(),
    verbosity: pdf.VerbosityLevel.ERRORS,
    useWorkerFetch: false,
    useWasm: false,
    disableFontFace: true,
  })
  try {
    const doc = await task.promise
    if (doc.numPages > 20) throw new Error('page limit')
    let text = ''
    for (let page = 1; page <= doc.numPages; page++) {
      const content = await (await doc.getPage(page)).getTextContent()
      for (const item of content.items) {
        if ('str' in item) text += item.str + (item.hasEOL ? '\n' : ' ')
        if (text.length > resumeLimit) throw new Error('length limit')
      }
      text += '\n'
    }
    return text
  } finally {
    await task.destroy()
  }
}

export async function readResume(file: File) {
  if (file.size > 5 * 1024 * 1024) throw new Error('file limit')
  const text = /\.pdf$/i.test(file.name) ? await readPdf(file)
    : /\.txt$/i.test(file.name) ? await file.text() : ''
  if (!text.trim() || text.length > resumeLimit || text.includes('\0')) throw new Error('invalid text')
  return text.trim()
}

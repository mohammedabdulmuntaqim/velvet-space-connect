import { useEffect } from 'react'

// sections = [{ heading, paragraphs?: [text], items?: [text] }]
export default function LegalPage({ title, updated, intro, sections }) {
  useEffect(() => {
    document.title = `${title} | Velvet Space Connect`
  }, [title])

  return (
    <div className="container-page max-w-3xl py-12">
      <h1 className="font-display text-4xl font-bold">{title}</h1>
      {updated && <p className="mt-2 text-sm text-ink/60">Last updated: {updated}</p>}
      {intro && <p className="mt-6 text-ink/80">{intro}</p>}

      <div className="mt-8 space-y-8">
        {sections.map((section) => (
          <section key={section.heading}>
            <h2 className="font-display text-2xl font-bold">{section.heading}</h2>
            {section.paragraphs?.map((text, i) => (
              <p key={i} className="mt-3 text-ink/80">{text}</p>
            ))}
            {section.items && (
              <ul className="mt-3 list-disc space-y-1 pl-5 text-ink/80">
                {section.items.map((item) => <li key={item}>{item}</li>)}
              </ul>
            )}
          </section>
        ))}
      </div>
    </div>
  )
}
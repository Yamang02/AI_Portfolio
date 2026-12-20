/** Structured data for search engines. `<` is escaped so text from content cannot close the script tag. */
export function JsonLd({ data }: Readonly<{ data: Record<string, unknown> | readonly Record<string, unknown>[] }>) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, '\\u003c') }} />;
}

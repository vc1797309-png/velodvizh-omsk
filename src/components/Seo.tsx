import { useEffect } from 'react';
export function Seo({ title, description, schema }: { title: string; description: string; schema?: Record<string, unknown> }) {
  useEffect(() => {
    document.title = title;
    let meta = document.querySelector('meta[name="description"]');
    if (!meta) { meta = document.createElement('meta'); meta.setAttribute('name', 'description'); document.head.appendChild(meta); }
    meta.setAttribute('content', description);
    document.querySelector('#route-jsonld')?.remove();
    if (schema) { const script = document.createElement('script'); script.id = 'route-jsonld'; script.type = 'application/ld+json'; script.textContent = JSON.stringify(schema); document.head.appendChild(script); }
    return () => { document.querySelector('#route-jsonld')?.remove(); };
  }, [title, description, schema]);
  return null;
}

import type { Study } from '../types/schema';

function bibtexKey(study: Study): string {
  const firstAuthor = study.authors.split(/[ ,]/)[0].replace(/[^A-Za-z]/g, '') || study.id;
  return `${firstAuthor}${study.year}`;
}

export function buildBibtex(studies: Study[]): string {
  return (
    studies
      .map((s) => {
        const author = s.authors
          .split(',')
          .map((a) => a.trim())
          .filter(Boolean)
          .join(' and ');
        return [
          `@article{${bibtexKey(s)},`,
          `  author  = {${author}},`,
          `  title   = {${s.title}},`,
          `  journal = {${s.journal}},`,
          `  year    = {${s.year}},`,
          `  doi     = {${s.doi}},`,
          `  url     = {${s.doiUrl}}`,
          '}',
        ].join('\n');
      })
      .join('\n\n') + '\n'
  );
}

export function buildRis(studies: Study[]): string {
  return (
    studies
      .map((s) =>
        [
          'TY  - JOUR',
          `AU  - ${s.authors}`,
          `TI  - ${s.title}`,
          `JO  - ${s.journal}`,
          `PY  - ${s.year}`,
          `DO  - ${s.doi}`,
          `UR  - ${s.doiUrl}`,
          'ER  - ',
        ].join('\r\n'),
      )
      .join('\r\n') + '\r\n'
  );
}

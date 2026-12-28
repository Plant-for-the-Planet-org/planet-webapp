import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { getProjectPDFUrl } from './getImageURL';

describe('getProjectPDFUrl', () => {
  beforeEach(() => {
    vi.stubEnv('API_ENDPOINT', 'https://api.example.org');
    vi.stubEnv('CDN_URL', 'https://cdn.example.org');
  });

  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it('links to the document when the file has no pdf name', () => {
    expect(
      getProjectPDFUrl('projectReview', {
        pdf: null,
        document: { url: '/app/documents/doc_1' },
      })
    ).toBe('https://api.example.org/app/documents/doc_1?inline=1');
  });

  it('prefers the document when the file has both', () => {
    expect(
      getProjectPDFUrl('projectExpense', {
        pdf: 'old.pdf',
        document: { url: '/app/documents/doc_1' },
      })
    ).toBe('https://api.example.org/app/documents/doc_1?inline=1');
  });

  it('links to the old pdf when there is no document', () => {
    expect(
      getProjectPDFUrl('projectCertificate', { pdf: 'old.pdf', document: null })
    ).toBe(
      'https://cdn.example.org/media/uploads/pdfs/projectCertificate/old.pdf'
    );
  });

  it('gives no url when there is neither', () => {
    expect(
      getProjectPDFUrl('projectReview', { pdf: null, document: null })
    ).toBeUndefined();
  });
});

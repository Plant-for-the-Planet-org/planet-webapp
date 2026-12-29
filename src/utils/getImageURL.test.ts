import type { DocumentReference } from '@planet-sdk/common';

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { getProjectPDFUrl } from './getImageURL';

const sampleDocument: DocumentReference = {
  id: 'doc_1',
  url: '/app/documents/doc_1',
  filename: 'review.pdf',
  mimeType: 'application/pdf',
  size: 1024,
  version: 1,
  uploadedAt: '2026-12-21T10:00:00+00:00',
};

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
        document: sampleDocument,
      })
    ).toBe('https://api.example.org/app/documents/doc_1?inline=1');
  });

  it('prefers the document when the file has both', () => {
    expect(
      getProjectPDFUrl('projectExpense', {
        pdf: 'old.pdf',
        document: sampleDocument,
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

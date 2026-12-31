import type { Certificate, ProjectExpense, Review } from '@planet-sdk/common';

/**
 * Retrieves the image url.
 * @returns {string} The URL of the image.
 */

// eslint-disable-next-line consistent-return
export default function getImageUrl(
  category: string,
  variant: string,
  imageName: string
): string {
  return `${process.env.CDN_URL}/media/cache/${category}/${variant}/${imageName}`;
}

type ProjectFile = Pick<
  Certificate | ProjectExpense | Review,
  'pdf' | 'document'
>;

/**
 * Retrieves the url of a PDF uploaded for a project.
 * Files uploaded since September 2026 only have a `document`. Some older ones only have a `pdf` file name.
 * @returns The url of the PDF, or undefined if the project file has neither.
 */
export function getProjectPDFUrl(
  category: 'projectReview' | 'projectCertificate' | 'projectExpense',
  file: ProjectFile
): string | undefined {
  if (file.document?.url) {
    // Without `inline`, the API sends the PDF as a download instead of opening it.
    return `${process.env.API_ENDPOINT}${file.document.url}?inline=1`;
  }
  if (file.pdf) {
    return `${process.env.CDN_URL}/media/uploads/pdfs/${category}/${file.pdf}`;
  }
  return undefined;
}

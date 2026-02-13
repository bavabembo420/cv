import pdf from 'pdf-parse';
import mammoth from 'mammoth';

export async function extractResumeText(fileName: string, fileBuffer: Buffer) {
  if (fileName.toLowerCase().endsWith('.pdf')) {
    const parsed = await pdf(fileBuffer);
    const text = parsed.text?.trim();
    if (!text || text.length < 50) {
      throw new Error('PDF appears to be image-only or unreadable. Please upload a text-based PDF.');
    }
    return text;
  }

  if (fileName.toLowerCase().endsWith('.docx')) {
    const result = await mammoth.extractRawText({ buffer: fileBuffer });
    const text = result.value.trim();
    if (!text) throw new Error('DOCX could not be parsed.');
    return text;
  }

  throw new Error('Unsupported resume format. Please upload PDF or DOCX.');
}

import { PDFParse } from "pdf-parse";
import { getPath } from "pdf-parse/worker";

PDFParse.setWorker(getPath());

export async function extractTextFromPdf(buffer: Buffer) {
  console.log("[PDF] buffer.length =", buffer.length);

  const parser = new PDFParse({
    data: buffer,
  });

  try {
    const result = await parser.getText();

    const text = (result.text ?? "")
      .replace(/\u0000/g, "")
      .replace(/\r\n/g, "\n")
      .trim();

    console.log("[PDF] characters extracted =", text.length);

    if (!text || text.length < 50) {
      throw new Error("PDF_TEXT_EXTRACTION_FAILED");
    }

    return text;
  } finally {
    await parser.destroy();
  }
}
import * as XLSX from 'xlsx';
import { questionFromSheetRow } from './questionBuilders.js';

/**
 * Reads an uploaded .xlsx File (the teacher-facing template - see docs/sample-de/mau-de-excel.xlsx)
 * and returns { questions, rowErrors } where rowErrors is [{ row, message }] for any row that
 * couldn't be parsed - the caller shows a friendly report instead of failing the whole upload.
 * Rows with an empty Cau_hoi are treated as blank/instruction rows and silently skipped.
 */
export async function parseDeExcelFile(file) {
  const buf = await file.arrayBuffer();
  const workbook = XLSX.read(buf, { type: 'array' });
  const sheetName = workbook.SheetNames.find((n) => n.toLowerCase().startsWith('cau')) || workbook.SheetNames[0];
  const sheet = workbook.Sheets[sheetName];
  const rows = XLSX.utils.sheet_to_json(sheet, { defval: '' });

  const questions = [];
  const rowErrors = [];
  rows.forEach((row, i) => {
    if (!String(row.Cau_hoi || '').trim()) return; // blank/instruction row
    try {
      questions.push(questionFromSheetRow(row));
    } catch (err) {
      rowErrors.push({ row: i + 2, message: err.message }); // +2: header row + 1-index
    }
  });

  return { questions, rowErrors };
}

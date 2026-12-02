import * as XLSX from 'xlsx';

export function toSheetsExportUrl(sheetUrl: string): string {
  const match = sheetUrl.match(/\/spreadsheets\/d\/([a-zA-Z0-9-_]+)/);
  if (!match) throw new Error('Lien Google Sheets invalide');
  return sheetUrl;
}

export async function loadWorkbook(url: string): Promise<XLSX.WorkBook> {
  const res = await fetch(url);
  if (!res.ok) {
    throw new Error(`Téléchargement échoué (HTTP ${res.status})`);
  }
  const bytes = new Uint8Array(await res.arrayBuffer());

  if (bytes[0] !== 0x50 || bytes[1] !== 0x4b) {
    throw new Error('Le lien ne renvoie pas un fichier Excel (page HTML reçue)');
  }

  return XLSX.read(bytes, { type: 'array', cellDates: true });
}

export function getSheetNames(wb: XLSX.WorkBook): string[] {
  return wb.SheetNames;
}

function getSheet(wb: XLSX.WorkBook, sheetName: string): XLSX.WorkSheet {
  const sheet = wb.Sheets[sheetName];
  if (!sheet) throw new Error(`Feuille "${sheetName}" introuvable`);
  return sheet;
}

export function getCell(wb: XLSX.WorkBook, sheetName: string, address: string) {
  const sheet = wb.Sheets[sheetName];
  if (!sheet) throw new Error(`Feuille "${sheetName}" introuvable`);
  return sheet[address]?.v;
}

export function getTable<T = Record<string, unknown>>(wb: XLSX.WorkBook, sheetName: string): T[] {
  const sheet = wb.Sheets[sheetName];
  if (!sheet) throw new Error(`Feuille "${sheetName}" introuvable`);
  return XLSX.utils.sheet_to_json<T>(sheet, { defval: null });
}

/** Valeur d'une cellule par indices (0-based) : row 0 = ligne 1, col 0 = colonne A. */
export function getCellAt(wb: XLSX.WorkBook, sheetName: string, row: number, col: number) {
  const address = XLSX.utils.encode_cell({ r: row, c: col });
  return getCell(wb, sheetName, address);
}

/* Tableau brut */
export function getRows(wb: XLSX.WorkBook, sheetName: string): unknown[][] {
  return XLSX.utils.sheet_to_json<unknown[]>(getSheet(wb, sheetName), {
    header: 1,
    defval: null,
  });
}
import * as FileSystem from 'expo-file-system/legacy';
import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import { Platform } from 'react-native';
import * as XLSX from 'xlsx';

import { HistoryRecord } from '@/types/classification';

export type ExportFormat = 'csv' | 'xlsx' | 'pdf' | 'json';

function escapeCsvCell(value: string): string {
  const escaped = value.replace(/"/g, '""');
  return `"${escaped}"`;
}

function buildRows(records: HistoryRecord[]) {
  return records.map((item) => ({
    ID: item.id,
    Timestamp: item.createdAt,
    PredictedClass: item.predictedClass,
    ConfidencePercent: Number((item.confidence * 100).toFixed(2)),
    BalutProbPercent: Number(((item.probabilities.Balut ?? 0) * 100).toFixed(2)),
    PenoyProbPercent: Number(((item.probabilities.Penoy ?? 0) * 100).toFixed(2)),
    BaogProbPercent: Number(((item.probabilities.Baog ?? 0) * 100).toFixed(2)),
    UnclassifiedProbPercent: Number(
      ((item.probabilities.Unclassified ?? 0) * 100).toFixed(2)
    ),
    Notes: item.notes ?? '',
    ImageUri: item.imageUri ?? '',
  }));
}

function buildCsvString(records: HistoryRecord[]): string {
  const rows = buildRows(records);
  const headers = Object.keys(rows[0] ?? {});
  const lines = [
    headers.join(','),
    ...rows.map((row) =>
      headers
        .map((key) =>
          escapeCsvCell(String(row[key as keyof typeof row] ?? ''))
        )
        .join(',')
    ),
  ];
  return lines.join('\n');
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function buildPdfHtml(records: HistoryRecord[], periodLabel: string): string {
  const rowsHtml = records
    .map((item) => {
      const conf = `${(item.confidence * 100).toFixed(1)}%`;
      const balut = `${((item.probabilities.Balut ?? 0) * 100).toFixed(1)}%`;
      const penoy = `${((item.probabilities.Penoy ?? 0) * 100).toFixed(1)}%`;
      const baog = `${((item.probabilities.Baog ?? 0) * 100).toFixed(1)}%`;
      const uncl = `${((item.probabilities.Unclassified ?? 0) * 100).toFixed(1)}%`;
      return `
        <tr>
          <td>${escapeHtml(new Date(item.createdAt).toLocaleString())}</td>
          <td><strong>${escapeHtml(item.predictedClass)}</strong></td>
          <td>${conf}</td>
          <td>${balut} / ${penoy} / ${baog} / ${uncl}</td>
          <td>${escapeHtml(item.notes ?? '-')}</td>
        </tr>
      `;
    })
    .join('');

  return `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="utf-8" />
        <style>
          body { font-family: Arial, sans-serif; padding: 24px; color: #111; }
          h1 { font-size: 18px; margin-bottom: 4px; }
          p { font-size: 12px; color: #555; margin-top: 0; margin-bottom: 16px; }
          table { width: 100%; border-collapse: collapse; font-size: 11px; }
          th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
          th { background-color: #f3f4f6; font-weight: bold; }
        </style>
      </head>
      <body>
        <h1>Candlix Classification History (${escapeHtml(periodLabel)})</h1>
        <p>Generated ${escapeHtml(new Date().toLocaleString())} · ${records.length} record(s)</p>
        <table>
          <thead>
            <tr>
              <th>Timestamp</th>
              <th>Class</th>
              <th>Confidence</th>
              <th>Balut / Penoy / Baog / Uncl.</th>
              <th>Notes</th>
            </tr>
          </thead>
          <tbody>
            ${rowsHtml}
          </tbody>
        </table>
      </body>
    </html>
  `;
}

function triggerWebDownload(
  content: BlobPart,
  filename: string,
  mimeType: string
): void {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

export async function exportHistoryRecords(
  records: HistoryRecord[],
  format: ExportFormat,
  periodLabel: string
): Promise<string> {
  if (records.length === 0) {
    throw new Error('There are no records to export.');
  }

  const stamp = new Date().toISOString().slice(0, 10);
  const baseName = `candlix-history-${periodLabel.toLowerCase()}-${stamp}`;

  if (format === 'csv') {
    const csv = buildCsvString(records);
    if (Platform.OS === 'web') {
      triggerWebDownload(csv, `${baseName}.csv`, 'text/csv;charset=utf-8;');
      return `Exported ${records.length} record(s) as CSV.`;
    }
    const uri = `${FileSystem.cacheDirectory}${baseName}.csv`;
    await FileSystem.writeAsStringAsync(uri, csv, {
      encoding: FileSystem.EncodingType.UTF8,
    });
    await Sharing.shareAsync(uri, {
      mimeType: 'text/csv',
      dialogTitle: 'Export Candlix History (CSV)',
    });
    return `Prepared ${baseName}.csv`;
  }

  if (format === 'json') {
    const jsonStr = JSON.stringify(buildRows(records), null, 2);
    if (Platform.OS === 'web') {
      triggerWebDownload(
        jsonStr,
        `${baseName}.json`,
        'application/json;charset=utf-8;'
      );
      return `Exported ${records.length} record(s) as JSON.`;
    }
    const uri = `${FileSystem.cacheDirectory}${baseName}.json`;
    await FileSystem.writeAsStringAsync(uri, jsonStr, {
      encoding: FileSystem.EncodingType.UTF8,
    });
    await Sharing.shareAsync(uri, {
      mimeType: 'application/json',
      dialogTitle: 'Export Candlix History (JSON)',
    });
    return `Prepared ${baseName}.json`;
  }

  if (format === 'xlsx') {
    const wb = XLSX.utils.book_new();
    const ws = XLSX.utils.json_to_sheet(buildRows(records));
    XLSX.utils.book_append_sheet(wb, ws, 'History');

    if (Platform.OS === 'web') {
      const arrayBuf = XLSX.write(wb, { type: 'array', bookType: 'xlsx' }) as ArrayBuffer;
      triggerWebDownload(
        arrayBuf,
        `${baseName}.xlsx`,
        'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
      );
      return `Exported ${records.length} record(s) as Excel (.xlsx).`;
    }

    const base64 = XLSX.write(wb, { type: 'base64', bookType: 'xlsx' }) as string;
    const uri = `${FileSystem.cacheDirectory}${baseName}.xlsx`;
    await FileSystem.writeAsStringAsync(uri, base64, {
      encoding: FileSystem.EncodingType.Base64,
    });
    await Sharing.shareAsync(uri, {
      mimeType:
        'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      dialogTitle: 'Export Candlix History (Excel)',
    });
    return `Prepared ${baseName}.xlsx`;
  }

  // PDF
  const html = buildPdfHtml(records, periodLabel);
  if (Platform.OS === 'web') {
    await Print.printAsync({ html });
    return 'Opened PDF print dialog.';
  }
  const { uri } = await Print.printToFileAsync({ html });
  await Sharing.shareAsync(uri, {
    mimeType: 'application/pdf',
    dialogTitle: 'Export Candlix History (PDF)',
  });
  return `Prepared ${baseName}.pdf`;
}

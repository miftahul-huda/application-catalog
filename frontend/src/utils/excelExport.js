import ExcelJS from 'exceljs';

/**
 * Export data to a formatted Excel file with a native Excel Table.
 * 
 * @param {Object} options
 * @param {string} options.fileName - Base file name (without .xlsx extension)
 * @param {string} [options.sheetName='Data'] - Name of the worksheet tab
 * @param {string} [options.tableName='ExportTable'] - Unique alphanumeric table name
 * @param {Array<{header: string, accessor: Function}>} options.columns - Column configurations
 * @param {Array<Object>} options.data - Data items to export
 */
export async function exportToExcel({
  fileName,
  sheetName = 'Data',
  tableName = 'ExportTable',
  columns = [],
  data = []
}) {
  const workbook = new ExcelJS.Workbook();
  const worksheet = workbook.addWorksheet(sheetName);

  // Excel table names must be alphanumeric and underscores only
  const safeTableName = tableName.replace(/[^a-zA-Z0-9_]/g, '') || 'ExportTable';

  // Map data to rows
  const rows = data.map(item =>
    columns.map(col => {
      const val = col.accessor(item);
      if (val === null || val === undefined) return '';
      return String(val);
    })
  );

  // If dataset is empty, create 1 empty row so Excel Table syntax remains valid
  const tableRows = rows.length > 0 ? rows : [columns.map(() => '')];

  // Add native Excel Table with auto-filters & zebra styling
  worksheet.addTable({
    name: safeTableName,
    ref: 'A1',
    headerRow: true,
    totalsRow: false,
    style: {
      theme: 'TableStyleMedium2',
      showRowStripes: true,
    },
    columns: columns.map(col => ({
      name: col.header,
      filterButton: true,
    })),
    rows: tableRows,
  });

  // Calculate dynamic column widths
  worksheet.columns.forEach((column, colIdx) => {
    const colDef = columns[colIdx];
    let maxLength = colDef ? colDef.header.length : 10;

    data.forEach(item => {
      if (colDef) {
        const val = colDef.accessor(item);
        if (val !== null && val !== undefined) {
          const strLength = String(val).length;
          if (strLength > maxLength) {
            maxLength = strLength;
          }
        }
      }
    });

    // Clamp width between 12 and 60 with padding
    column.width = Math.min(Math.max(maxLength + 4, 12), 60);
  });

  // Export & download buffer
  const buffer = await workbook.xlsx.writeBuffer();
  const blob = new Blob([buffer], {
    type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
  });
  const url = window.URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = `${fileName}.xlsx`;
  anchor.click();
  window.URL.revokeObjectURL(url);
}

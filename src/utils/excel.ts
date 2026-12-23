import * as XLSX from "xlsx";

export interface ExcelColumn<T = any> {
  key: string;
  header: string;
  width?: number;
  required?: boolean;
  description?: string;
  sample?: any;
  render?: (value: any, row: T) => any;
  parse?: (value: any, rawRow: Record<string, any>) => any;
  validate?: (
    value: any,
    rawRow: Record<string, any>,
  ) => string | null | undefined;
}

export interface ParsedExcelRow<T = any> {
  rowIndex: number;
  raw: Record<string, any>;
  data: T;
  isValid: boolean;
  errors: string[];
  status?: "pending" | "processing" | "success" | "error";
  message?: string;
}

export async function exportToExcel<T = any>({
  data,
  columns,
  fileName = "export_data",
  sheetName = "Sheet1",
}: {
  data: T[];
  columns: ExcelColumn<T>[];
  fileName?: string;
  sheetName?: string;
}): Promise<void> {
  const formattedRows = data.map((item, index) => {
    const rowObj: Record<string, any> = {
      STT: index + 1,
    };

    columns.forEach((col) => {
      const rawValue = (item as Record<string, any>)?.[col.key];
      const val = col.render ? col.render(rawValue, item) : rawValue;
      rowObj[col.header] = val ?? "";
    });

    return rowObj;
  });

  const ws = XLSX.utils.json_to_sheet(formattedRows);

  const colWidths = [
    { wch: 6 },
    ...columns.map((col) => ({
      wch: col.width || Math.max(col.header.length + 4, 15),
    })),
  ];
  ws["!cols"] = colWidths;

  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, sheetName);

  const cleanFileName = fileName.endsWith(".xlsx")
    ? fileName
    : `${fileName}.xlsx`;
  XLSX.writeFile(wb, cleanFileName);
}

export interface ExcelExtraSheet<T = any> {
  sheetName: string;
  data: T[];
  columns: {
    key: string;
    header: string;
    width?: number;
    render?: (value: any, row: T) => any;
  }[];
}

export async function downloadExcelTemplate<T = any>({
  columns,
  fileName = "template",
  sheetName = "Template",
  extraSheets,
}: {
  columns: ExcelColumn<T>[];
  fileName?: string;
  sheetName?: string;
  extraSheets?: ExcelExtraSheet[];
}): Promise<void> {
  let rowsToExport: Record<string, any>[] = [];
  const sampleRow: Record<string, any> = { STT: 1 };
  columns.forEach((col) => {
    sampleRow[col.header] = col.sample ?? (col.required ? "(Bắt buộc)" : "");
  });
  rowsToExport = [sampleRow];

  const ws = XLSX.utils.json_to_sheet(rowsToExport);

  const colWidths = [
    { wch: 6 },
    ...columns.map((col) => ({
      wch: col.width || Math.max(col.header.length + 6, 18),
    })),
  ];
  ws["!cols"] = colWidths;

  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, sheetName);

  if (extraSheets && extraSheets.length > 0) {
    extraSheets.forEach((extra) => {
      const formattedRows = extra.data.map((item, index) => {
        const rowObj: Record<string, any> = {
          STT: index + 1,
        };
        extra.columns.forEach((col) => {
          const rawVal = (item as Record<string, any>)?.[col.key];
          const val = col.render ? col.render(rawVal, item) : rawVal;
          rowObj[col.header] = val ?? "";
        });
        return rowObj;
      });

      const emptyRowFallback = [
        extra.columns.reduce((acc, col) => ({ ...acc, [col.header]: "" }), {
          STT: "" as any,
        }),
      ];

      const extraWs = XLSX.utils.json_to_sheet(
        formattedRows.length > 0 ? formattedRows : emptyRowFallback,
      );
      const extraColWidths = [
        { wch: 6 },
        ...extra.columns.map((col) => ({
          wch: col.width || Math.max(col.header.length + 6, 18),
        })),
      ];
      extraWs["!cols"] = extraColWidths;
      XLSX.utils.book_append_sheet(wb, extraWs, extra.sheetName);
    });
  }

  const cleanFileName = fileName.endsWith(".xlsx")
    ? fileName
    : `${fileName}.xlsx`;
  XLSX.writeFile(wb, cleanFileName);
}

export async function readExcelFile(
  file: File,
): Promise<Record<string, any>[]> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = (e) => {
      try {
        const buffer = e.target?.result as ArrayBuffer;
        const workbook = XLSX.read(buffer, { type: "array" });
        const firstSheetName = workbook.SheetNames[0];

        if (!firstSheetName) {
          resolve([]);
          return;
        }

        const worksheet = workbook.Sheets[firstSheetName];
        const rawJson = XLSX.utils.sheet_to_json<Record<string, any>>(
          worksheet,
          {
            defval: "",
          },
        );

        resolve(rawJson);
      } catch (err) {
        reject(err);
      }
    };

    reader.onerror = (err) => reject(err);
    reader.readAsArrayBuffer(file);
  });
}

export function mapAndValidateExcelRows<T = any>(
  rawRows: Record<string, any>[],
  columns: ExcelColumn<T>[],
): ParsedExcelRow<T>[] {
  return rawRows.map((rawRow, index) => {
    const dataObj: Record<string, any> = {};
    const errors: string[] = [];

    const normalizedRawEntries = Object.entries(rawRow).map(([k, v]) => [
      k.trim(),
      v,
    ]);

    columns.forEach((col) => {
      let val: any = undefined;

      for (const [rawKey, rawVal] of normalizedRawEntries) {
        if (
          rawKey.toLowerCase() === col.header.trim().toLowerCase() ||
          rawKey.toLowerCase() === col.key.trim().toLowerCase()
        ) {
          val = rawVal;
          break;
        }
      }

      if (typeof val === "string") {
        val = val.trim();
      }

      if (col.parse) {
        try {
          val = col.parse(val, rawRow);
        } catch {
          errors.push(`${col.header}: Định dạng không hợp lệ`);
        }
      }

      if (
        col.required &&
        (val === undefined ||
          val === null ||
          val === "" ||
          val === "(Bắt buộc)")
      ) {
        errors.push(`${col.header}: Trường này là bắt buộc`);
      }

      if (col.validate && val !== undefined && val !== null && val !== "") {
        const errorMsg = col.validate(val, rawRow);
        if (errorMsg) {
          errors.push(`${col.header}: ${errorMsg}`);
        }
      }

      dataObj[col.key] = val;
    });

    return {
      rowIndex: index + 1,
      raw: rawRow,
      data: dataObj as T,
      isValid: errors.length === 0,
      errors,
      status: "pending",
    };
  });
}

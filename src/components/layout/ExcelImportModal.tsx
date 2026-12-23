import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Progress } from "@/components/ui/progress";
import { Spinner } from "@/components/ui/spinner";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useToast } from "@/store/toastStore";
import {
  type ExcelColumn,
  mapAndValidateExcelRows,
  type ParsedExcelRow,
  readExcelFile,
} from "@/utils/excel";
import {
  AlertCircle,
  CheckCircle2,
  FileSpreadsheet,
  RefreshCw,
  Upload,
  XCircle,
} from "lucide-react";
import React, { useRef, useState } from "react";

export interface ExcelImportModalProps<T = any> {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title?: string;
  description?: string;
  columns: ExcelColumn<T>[];
  delayBetweenRowsMs?: number;
  onProcessRow: (
    row: T,
    index: number,
  ) => Promise<{ success: boolean; message?: string }>;
  onSuccess?: () => void;
}

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export function ExcelImportModal<T = any>({
  open,
  onOpenChange,
  title = "Nhập dữ liệu từ Excel",
  description = "Tải lên file Excel (.xlsx, .xls) để nhập dữ liệu hàng loạt vào hệ thống.",
  columns,
  delayBetweenRowsMs = 350,
  onProcessRow,
  onSuccess,
}: ExcelImportModalProps<T>) {
  const { showToast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [file, setFile] = useState<File | null>(null);
  const [isParsing, setIsParsing] = useState(false);
  const [parsedRows, setParsedRows] = useState<ParsedExcelRow<T>[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isCompleted, setIsCompleted] = useState(false);
  const [processedIndex, setProcessedIndex] = useState(0);
  const [successCount, setSuccessCount] = useState(0);
  const [failCount, setFailCount] = useState(0);

  const resetState = () => {
    setFile(null);
    setIsParsing(false);
    setParsedRows([]);
    setIsProcessing(false);
    setIsCompleted(false);
    setProcessedIndex(0);
    setSuccessCount(0);
    setFailCount(0);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleClose = (newOpen: boolean) => {
    if (isProcessing) {
      showToast({
        type: "warning",
        title: "Đang xử lý",
        message: "Hệ thống đang tiến hành nhập dữ liệu, vui lòng đợi...",
      });
      return;
    }

    if (!newOpen) {
      if (isCompleted && successCount > 0) {
        onSuccess?.();
      }
      resetState();
    }
    onOpenChange(newOpen);
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (!selectedFile) return;

    setFile(selectedFile);
    setIsParsing(true);

    try {
      const rawRows = await readExcelFile(selectedFile);
      if (!rawRows || rawRows.length === 0) {
        showToast({
          type: "error",
          title: "File trống",
          message: "File Excel không chứa dữ liệu hoặc không đúng định dạng.",
        });
        resetState();
        return;
      }

      const mapped = mapAndValidateExcelRows<T>(rawRows, columns);
      setParsedRows(mapped);
      showToast({
        type: "info",
        title: "Đã đọc file",
        message: `Đã đọc thành công ${mapped.length} dòng dữ liệu từ file.`,
      });
    } catch {
      showToast({
        type: "error",
        title: "Lỗi đọc file",
        message:
          "Không thể đọc file Excel. Vui lòng kiểm tra lại định dạng file.",
      });
      resetState();
    } finally {
      setIsParsing(false);
    }
  };

  const handleStartImport = async () => {
    const validRows = parsedRows.filter((r) => r.isValid);
    if (validRows.length === 0) {
      showToast({
        type: "error",
        title: "Không có dòng hợp lệ",
        message: "Vui lòng sửa các dòng bị lỗi trước khi nhập.",
      });
      return;
    }

    setIsProcessing(true);
    setIsCompleted(false);
    setProcessedIndex(0);
    let currentSuccess = 0;
    let currentFail = 0;

    const rowsCopy = [...parsedRows];

    for (let i = 0; i < rowsCopy.length; i++) {
      const row = rowsCopy[i];

      if (!row.isValid) {
        row.status = "error";
        row.message = row.errors.join(", ");
        currentFail++;
        setFailCount(currentFail);
        setProcessedIndex(i + 1);
        setParsedRows([...rowsCopy]);
        continue;
      }

      row.status = "processing";
      setParsedRows([...rowsCopy]);

      let attempts = 0;
      const maxRetries = 2;
      let isSuccess = false;

      while (attempts <= maxRetries && !isSuccess) {
        try {
          if (i > 0 || attempts > 0) {
            await sleep(attempts > 0 ? 1200 : delayBetweenRowsMs);
          }

          const result = await onProcessRow(row.data, i);
          if (result.success) {
            row.status = "success";
            row.message = result.message || "Thành công";
            currentSuccess++;
            setSuccessCount(currentSuccess);
            isSuccess = true;
          } else {
            const msg = result.message || "";
            const isRateLimit =
              msg.includes("429") ||
              msg.toLowerCase().includes("quá nhanh") ||
              msg.toLowerCase().includes("thao tác");

            if (isRateLimit && attempts < maxRetries) {
              attempts++;
              continue;
            }

            row.status = "error";
            row.message = result.message || "Xử lý thất bại";
            currentFail++;
            setFailCount(currentFail);
            break;
          }
        } catch (err: any) {
          const is429 =
            err?.response?.status === 429 ||
            err?.response?.data?.httpCode === 429 ||
            err?.response?.data?.businessCode === -1 ||
            err?.message?.includes("429") ||
            err?.message?.toLowerCase().includes("quá nhanh");

          if (is429 && attempts < maxRetries) {
            attempts++;
            continue;
          }

          row.status = "error";
          row.message =
            err?.response?.data?.message ||
            err?.message ||
            "Lỗi hệ thống khi tạo bản ghi";
          currentFail++;
          setFailCount(currentFail);
          break;
        }
      }

      setProcessedIndex(i + 1);
      setParsedRows([...rowsCopy]);
    }

    setIsProcessing(false);
    setIsCompleted(true);

    showToast({
      type: currentSuccess > 0 ? "success" : "error",
      title: "Nhập dữ liệu hoàn tất",
      message: `Thành công: ${currentSuccess}, Thất bại: ${currentFail}`,
    });
  };

  const validCount = parsedRows.filter((r) => r.isValid).length;
  const invalidCount = parsedRows.filter((r) => !r.isValid).length;
  const progressPercent =
    parsedRows.length > 0
      ? Math.round((processedIndex / parsedRows.length) * 100)
      : 0;

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent
        className="min-w-6xl max-h-[90vh] flex flex-col p-6 gap-4"
        showCloseButton={!isProcessing}
      >
        <DialogHeader>
          <div>
            <DialogTitle className="text-md font-bold flex items-center gap-2">
              <FileSpreadsheet className="size-5 text-emerald-600" />
              {title}
            </DialogTitle>
            <DialogDescription className="mt-1 text-xs text-muted-foreground">
              {description}
            </DialogDescription>
          </div>
        </DialogHeader>

        <input
          ref={fileInputRef}
          type="file"
          accept=".xlsx, .xls, .csv"
          className="hidden"
          onChange={handleFileChange}
        />

        <div className="flex-1 overflow-y-auto min-h-75 flex flex-col gap-4">
          {!file && (
            <div
              onClick={() => fileInputRef.current?.click()}
              className="flex-1 border-2 border-dashed border-muted-foreground/30 hover:border-primary/60 hover:bg-primary/5 rounded-xl p-10 flex flex-col items-center justify-center gap-3 cursor-pointer transition-all duration-200"
            >
              <div className="size-14 rounded-full bg-emerald-100 dark:bg-emerald-950 flex items-center justify-center text-emerald-600">
                <Upload className="size-7" />
              </div>
              <div className="text-center">
                <p className="font-semibold text-sm">
                  Nhấp để tải file lên hoặc kéo thả file vào đây
                </p>
                <p className="text-xs text-muted-foreground mt-1">
                  Hỗ trợ định dạng .xlsx, .xls (Dung lượng tối đa 10MB)
                </p>
              </div>
            </div>
          )}

          {isParsing && (
            <div className="flex-1 flex flex-col items-center justify-center gap-3 p-12">
              <Spinner className="size-8 text-primary" />
              <p className="text-sm font-medium text-muted-foreground">
                Đang rã và kiểm tra dữ liệu file Excel...
              </p>
            </div>
          )}

          {!isParsing && file && parsedRows.length > 0 && (
            <div className="flex flex-col gap-3">
              <div className="flex flex-wrap items-center justify-between gap-3 bg-muted/40 p-3 rounded-lg border">
                <div className="flex items-center gap-2">
                  <FileSpreadsheet className="size-4 text-emerald-600" />
                  <span className="text-xs font-semibold">{file.name}</span>
                </div>

                <div className="flex items-center gap-2">
                  <Badge variant="outline" className="text-xs">
                    Tổng: <b>{parsedRows.length}</b> dòng
                  </Badge>
                  <Badge
                    variant="outline"
                    className="text-xs border-emerald-500 text-emerald-600 bg-emerald-50 dark:bg-emerald-950"
                  >
                    Hợp lệ: <b>{validCount}</b>
                  </Badge>
                  {invalidCount > 0 && (
                    <Badge
                      variant="outline"
                      className="text-xs border-red-500 text-red-600 bg-red-50 dark:bg-red-950"
                    >
                      Lỗi: <b>{invalidCount}</b>
                    </Badge>
                  )}
                </div>
              </div>

              {(isProcessing || isCompleted) && (
                <div className="flex flex-col gap-2 p-3.5 bg-background rounded-lg border shadow-xs">
                  <div className="flex items-center justify-between text-xs font-medium">
                    <span className="flex items-center gap-1.5">
                      {isProcessing && (
                        <Spinner className="size-3 text-primary" />
                      )}
                      {isProcessing
                        ? `Đang xử lý dòng ${processedIndex} / ${parsedRows.length}...`
                        : "Đã hoàn thành quá trình nhập dữ liệu!"}
                    </span>
                    <span className="font-bold text-primary">
                      {progressPercent}%
                    </span>
                  </div>
                  <Progress value={progressPercent} className="h-2" />
                  <div className="flex items-center justify-between text-xs text-muted-foreground pt-1">
                    <span className="text-emerald-600 font-medium">
                      ✓ Thành công: {successCount}
                    </span>
                    <span className="text-red-600 font-medium">
                      ✗ Thất bại: {failCount}
                    </span>
                  </div>
                </div>
              )}

              <div className="rounded-md border overflow-x-auto max-h-87.5">
                <Table>
                  <TableHeader className="bg-muted/50 sticky top-0 z-10">
                    <TableRow>
                      <TableHead className="w-12 text-center">STT</TableHead>
                      <TableHead className="w-32 text-center">
                        Trạng thái
                      </TableHead>
                      {columns.map((col) => (
                        <TableHead key={col.key} className="whitespace-nowrap">
                          {col.header}
                          {col.required && (
                            <span className="text-red-500 ml-0.5">*</span>
                          )}
                        </TableHead>
                      ))}
                      <TableHead className="min-w-50">Ghi chú / Lỗi</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {parsedRows.map((row) => {
                      return (
                        <TableRow
                          key={row.rowIndex}
                          className={
                            !row.isValid || row.status === "error"
                              ? "bg-red-50/40 dark:bg-red-950/20"
                              : row.status === "success"
                                ? "bg-emerald-50/40 dark:bg-emerald-950/20"
                                : ""
                          }
                        >
                          <TableCell className="text-center font-medium text-xs">
                            {row.rowIndex}
                          </TableCell>

                          <TableCell className="text-center">
                            {row.status === "processing" ? (
                              <Badge
                                variant="outline"
                                className="text-[11px] gap-1 border-sky-500 text-sky-600 bg-sky-50"
                              >
                                <Spinner className="size-2.5" />
                                Đang tạo...
                              </Badge>
                            ) : row.status === "success" ? (
                              <Badge
                                variant="outline"
                                className="text-[11px] gap-1 border-emerald-500 text-emerald-600 bg-emerald-50"
                              >
                                <CheckCircle2 className="size-3" />
                                Thành công
                              </Badge>
                            ) : row.status === "error" ? (
                              <Badge
                                variant="outline"
                                className="text-[11px] gap-1 border-red-500 text-red-600 bg-red-50"
                              >
                                <XCircle className="size-3" />
                                Thất bại
                              </Badge>
                            ) : row.isValid ? (
                              <Badge
                                variant="outline"
                                className="text-[11px] gap-1 border-emerald-500 text-emerald-600 bg-emerald-50"
                              >
                                <CheckCircle2 className="size-3" />
                                Hợp lệ
                              </Badge>
                            ) : (
                              <Badge
                                variant="outline"
                                className="text-[11px] gap-1 border-amber-500 text-amber-600 bg-amber-50"
                              >
                                <AlertCircle className="size-3" />
                                Không hợp lệ
                              </Badge>
                            )}
                          </TableCell>

                          {columns.map((col) => (
                            <TableCell
                              key={col.key}
                              className="text-xs whitespace-nowrap"
                            >
                              {String((row.data as any)?.[col.key] ?? "—")}
                            </TableCell>
                          ))}

                          <TableCell className="text-xs text-muted-foreground">
                            {row.message ? (
                              <span
                                className={
                                  row.status === "error"
                                    ? "text-red-500 font-medium"
                                    : row.status === "success"
                                      ? "text-emerald-600 font-medium"
                                      : ""
                                }
                              >
                                {row.message}
                              </span>
                            ) : row.errors.length > 0 ? (
                              <span className="text-red-500 font-medium">
                                {row.errors.join("; ")}
                              </span>
                            ) : (
                              <span className="text-muted-foreground/60">
                                —
                              </span>
                            )}
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </div>

              {invalidCount > 0 && !isProcessing && !isCompleted && (
                <Alert variant="destructive" className="py-2 px-3 text-xs">
                  <AlertCircle className="size-4" />
                  <AlertDescription>
                    Có {invalidCount} dòng dữ liệu không hợp lệ. Các dòng này sẽ
                    bị bỏ qua khi bạn bấm bắt đầu nhập.
                  </AlertDescription>
                </Alert>
              )}
            </div>
          )}
        </div>

        <DialogFooter className="flex items-center justify-between sm:justify-between w-full border-t pt-3">
          <div>
            {file && !isProcessing && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => {
                  resetState();
                  fileInputRef.current?.click();
                }}
                className="text-xs gap-1.5"
              >
                <RefreshCw className="size-3" />
                Chọn file khác
              </Button>
            )}
          </div>

          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => handleClose(false)}
              disabled={isProcessing}
              className="text-xs"
            >
              {isCompleted ? "Đóng" : "Hủy bỏ"}
            </Button>

            {file && !isCompleted && (
              <Button
                type="button"
                size="sm"
                onClick={handleStartImport}
                disabled={isProcessing || validCount === 0}
                className="text-xs gap-1.5 bg-emerald-600 hover:bg-emerald-700 text-white"
              >
                {isProcessing ? (
                  <>
                    <Spinner className="size-3.5" />
                    <span>
                      Đang nhập dữ liệu ({processedIndex}/{parsedRows.length}
                      )...
                    </span>
                  </>
                ) : (
                  <>
                    <Upload className="size-3.5" />
                    <span>Bắt đầu nhập ({validCount} dòng)</span>
                  </>
                )}
              </Button>
            )}
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

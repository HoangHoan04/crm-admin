import type { BaseDto } from "./common";

export interface FileDto extends BaseDto {
  fileCode: string;
  fileName: string;
  fileUrl: string;
  fileType?: string;
  fileSize?: number;
  extension?: string;
}

export interface UploadSingleResponseDto {
  id: string;
  fileCode: string;
  fileName: string;
  fileUrl: string;
  fileType?: string;
  fileSize?: number;
  extension?: string;
}

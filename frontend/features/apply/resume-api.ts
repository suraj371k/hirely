import { apiClient } from "@/lib/apiClient";
import { getErrorMessage } from "@/features/auth/utils/utils";

export type UploadedResume = {
  id: string;
  fileName: string;
  mimeType: string;
  sizeBytes: number;
  isDefault: boolean;
  createdAt: string;
};

type UploadResponse = { resume: UploadedResume };
type ListResponse = { resumes: UploadedResume[] };

function toError(error: unknown): Error {
  return new Error(getErrorMessage(error));
}

// POST /resumes/upload (multipart). onProgress reports real upload %.
export const uploadResume = async (
  file: File,
  onProgress?: (percent: number) => void,
): Promise<UploadedResume> => {
  const formData = new FormData();
  formData.append("resume", file);

  try {
    const res = await apiClient.post<UploadResponse>("/resumes/upload", formData, {
      headers: { "Content-Type": "multipart/form-data" },
      onUploadProgress: (event) => {
        if (event.total) {
          onProgress?.(Math.round(((event.loaded / event.total) * 100) || 0));
        }
      },
    });
    return res.data.resume;
  } catch (error) {
    throw toError(error);
  }
};

export const listMyResumes = async (): Promise<UploadedResume[]> => {
  try {
    const res = await apiClient.get<ListResponse>("/resumes");
    return res.data.resumes;
  } catch (error) {
    throw toError(error);
  }
};

export const deleteMyResume = async (id: string): Promise<void> => {
  try {
    await apiClient.delete(`/resumes/${id}`);
  } catch (error) {
    throw toError(error);
  }
};

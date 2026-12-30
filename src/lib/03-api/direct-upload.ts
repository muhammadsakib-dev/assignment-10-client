import { apiFetch } from "./api";

interface InitDirectUploadResponse {
  uploadUrl: string;
  uploadToken: string;
  contentType: string;
  maxBytes: number;
  expiresAt: string;
}

export interface DirectUploadResult {
  uploadToken: string;
  uploadedFileId: string;
}

const DIRECT_UPLOAD_TIMEOUT_MS = 5 * 60_000;

function isTrustedGoogleDriveUploadUrl(rawUrl: string): boolean {
  try {
    const parsed = new URL(rawUrl);
    return (
      parsed.protocol === "https:" &&
      parsed.hostname.toLowerCase() === "www.googleapis.com" &&
      parsed.pathname.startsWith("/upload/drive/v3/files")
    );
  } catch {
    return false;
  }
}

export async function uploadDigitalAssetDirect(
  file: File,
  options?: {
    productId?: string;
    onProgress?: (percent: number) => void;
  },
): Promise<DirectUploadResult> {
  options?.onProgress?.(0);

  const initRes = await apiFetch<InitDirectUploadResponse>(
    "/seller/uploads/init",
    {
      method: "POST",
      body: {
        fileName: file.name,
        fileSize: file.size,
        ...(options?.productId ? { productId: options.productId } : {}),
      },
    },
  );

  const session = initRes.data;
  if (!session?.uploadUrl || !isTrustedGoogleDriveUploadUrl(session.uploadUrl)) {
    throw new Error("Server did not return a valid direct upload URL.");
  }

  const uploadedFileId = await new Promise<string>((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("PUT", session.uploadUrl, true);
    xhr.timeout = DIRECT_UPLOAD_TIMEOUT_MS;
    xhr.setRequestHeader("Content-Type", session.contentType);

    xhr.upload.onprogress = (event) => {
      if (!event.lengthComputable || event.total <= 0) return;
      const pct = Math.min(
        100,
        Math.max(0, Math.round((event.loaded / event.total) * 100)),
      );
      options?.onProgress?.(pct);
    };

    xhr.onload = () => {
      if (xhr.status < 200 || xhr.status >= 300) {
        reject(
          new Error(
            `Direct file upload failed (status ${xhr.status}). Please try again.`,
          ),
        );
        return;
      }

      try {
        const parsed = JSON.parse(xhr.responseText || "{}") as {
          id?: unknown;
        };
        if (typeof parsed.id !== "string" || parsed.id.trim().length === 0) {
          reject(
            new Error(
              "Upload completed, but storage returned an invalid file reference.",
            ),
          );
          return;
        }
        options?.onProgress?.(100);
        resolve(parsed.id.trim());
      } catch {
        reject(
          new Error(
            "Upload completed, but the storage response could not be read.",
          ),
        );
      }
    };

    xhr.onerror = () => {
      reject(
        new Error(
          "Direct upload to storage was blocked or interrupted. Check your connection and try again.",
        ),
      );
    };

    xhr.ontimeout = () => {
      reject(new Error("Direct file upload timed out. Please try again."));
    };

    xhr.send(file);
  });

  return {
    uploadToken: session.uploadToken,
    uploadedFileId,
  };
}

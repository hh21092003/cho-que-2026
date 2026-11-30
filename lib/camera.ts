/**
 * lib/camera.ts — Camera helpers cho Viet Phuc.
 * Owner: M4 - Camera, Image Export, Mobile Compatibility.
 *
 * getUserMedia voi camera sau uu tien tren mobile (facingMode environment),
 * fallback input file do component xu ly. Khong luu anh, khong log anh.
 */

export type CameraErrorCode = "permission-denied" | "no-camera" | "not-supported" | "unknown";

export class CameraError extends Error {
  readonly code: CameraErrorCode;

  constructor(code: CameraErrorCode, message: string) {
    super(message);
    this.name = "CameraError";
    this.code = code;
  }
}

export function isCameraSupported(): boolean {
  return (
    typeof navigator !== "undefined" &&
    !!navigator.mediaDevices &&
    typeof navigator.mediaDevices.getUserMedia === "function"
  );
}

export interface GetCameraStreamOptions {
  /** Rong mac dinh 1280, cao mac dinh 720; trinh duyet tu dieu chinh theo thiet bi. */
  width?: number;
  height?: number;
}

/**
 * Mo camera sau tren mobile (facingMode environment, ideal).
 * Neu thiet bi khong co camera sau / khong chap nhan facingMode (OverconstrainedError),
 * thu lai khong rang buoc facingMode. Loi quyen -> permission-denied;
 * khong tim thay thiet bi -> no-camera.
 */
export async function getCameraStream(options: GetCameraStreamOptions = {}): Promise<MediaStream> {
  if (!isCameraSupported()) {
    throw new CameraError(
      "not-supported",
      "Trinh duyet nay khong ho tro mo camera truc tiep. Ban hay chon anh tu may.",
    );
  }
  const width = options.width ?? 1280;
  const height = options.height ?? 720;
  const rear: MediaStreamConstraints = {
    audio: false,
    video: {
      facingMode: { ideal: "environment" },
      width: { ideal: width },
      height: { ideal: height },
    },
  };
  try {
    return await navigator.mediaDevices.getUserMedia(rear);
  } catch (err) {
    const name = err instanceof DOMException ? err.name : "";
    if (name === "NotAllowedError" || name === "SecurityError") {
      throw new CameraError(
        "permission-denied",
        "Ban chua cap quyen camera. Hay bat quyen camera trong cai dat trinh duyet roi thu lai, hoac chon anh tu may.",
      );
    }
    if (name === "NotFoundError") {
      throw new CameraError(
        "no-camera",
        "Khong tim thay camera tren thiet bi nay. Ban hay chon anh tu may.",
      );
    }
    if (name === "OverconstrainedError") {
      // Thiet bi co camera nhung khong co camera sau / khong dap ung facingMode.
      try {
        return await navigator.mediaDevices.getUserMedia({
          audio: false,
          video: { width: { ideal: width }, height: { ideal: height } },
        });
      } catch (retryErr) {
        throw mapGetUserMediaError(retryErr);
      }
    }
    throw mapGetUserMediaError(err);
  }
}

function mapGetUserMediaError(err: unknown): CameraError {
  const name = err instanceof DOMException ? err.name : "";
  if (name === "NotAllowedError" || name === "SecurityError") {
    return new CameraError(
      "permission-denied",
      "Ban chua cap quyen camera. Hay bat quyen camera trong cai dat trinh duyet roi thu lai, hoac chon anh tu may.",
    );
  }
  if (name === "NotFoundError" || name === "OverconstrainedError") {
    return new CameraError(
      "no-camera",
      "Khong tim thay camera tren thiet bi nay. Ban hay chon anh tu may.",
    );
  }
  if (name === "NotReadableError" || name === "AbortError") {
    return new CameraError(
      "unknown",
      "Camera dang ban hoac gap loi. Hay dong ung dung khac dang dung camera roi thu lai, hoac chon anh tu may.",
    );
  }
  return new CameraError(
    "unknown",
    "Khong mo duoc camera. Ban hay thu lai hoac chon anh tu may.",
  );
}

/** Dung stream: ngat moi track de tat den camera. */
export function stopCameraStream(stream: MediaStream | null): void {
  if (!stream) return;
  for (const track of stream.getTracks()) track.stop();
}

export interface CapturedPhoto {
  blob: Blob;
  dataUrl: string;
  width: number;
  height: number;
}

/** Chup khung hinh hien tai cua video thanh JPEG. */
export async function capturePhotoFromVideo(video: HTMLVideoElement): Promise<CapturedPhoto> {
  const width = video.videoWidth;
  const height = video.videoHeight;
  if (!width || !height) {
    throw new Error("Video chua co khung hinh de chup. Hay doi camera hien anh roi chup lai.");
  }
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Khong tao duoc canvas de chup anh.");
  ctx.drawImage(video, 0, 0, width, height);
  const blob = await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (b) => (b ? resolve(b) : reject(new Error("Khong tao duoc anh tu camera."))),
      "image/jpeg",
      0.92,
    );
  });
  const dataUrl = await blobToDataUrl(blob);
  return { blob, dataUrl, width, height };
}

/** FileReader -> data URL; chi chap nhan file anh. */
export function fileToDataUrl(file: File): Promise<string> {
  if (!file.type.startsWith("image/")) {
    return Promise.reject(new Error("File ban chon khong phai anh. Hay chon file anh (JPG, PNG...)."));
  }
  return blobToDataUrl(file);
}

function blobToDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = () => reject(new Error("Khong doc duoc file anh."));
    reader.readAsDataURL(blob);
  });
}

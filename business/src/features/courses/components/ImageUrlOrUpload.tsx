"use client";

import { uploadImage } from "../api/upload-image";

import { ImageUrlOrUpload as SharedImageUrlOrUpload } from "@/components/ui/image-url-or-upload";

interface ImageUrlOrUploadProps {
  id: string;
  value: string;
  onChange: (value: string) => void;
  invalid?: boolean;
  describedBy?: string;
}

/** Couverture de formation : image par URL ou téléversée (POST /business/uploads/images, 5 Mo max). */
export function ImageUrlOrUpload(props: ImageUrlOrUploadProps) {
  return <SharedImageUrlOrUpload {...props} upload={uploadImage} />;
}

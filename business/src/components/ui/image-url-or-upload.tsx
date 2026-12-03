"use client";

import { ImagePlus, Trash2, UploadCloud } from "lucide-react";
import * as React from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import { IMAGE_ACCEPT, IMAGE_MAX_BYTES, validateImageFile } from "@/lib/image-upload";
import { cn } from "@/lib/utils";

type Mode = "url" | "upload";

interface ImageUrlOrUploadProps {
  id: string;
  value: string;
  onChange: (value: string) => void;
  invalid?: boolean;
  describedBy?: string;
  /** Envoie le fichier et renvoie l'adresse publique de l'image enregistrée. */
  upload: (file: File) => Promise<string>;
  /** Taille maximale en octets (5 Mo par défaut). */
  maxBytes?: number;
  /** Classes de l'aperçu (16x28 recadré par défaut ; pour un logo : `h-16 w-auto object-contain`). */
  previewClassName?: string;
}

const MODES: { value: Mode; label: string }[] = [
  { value: "url", label: "Saisir une URL" },
  { value: "upload", label: "Téléverser une image" },
];

function ImagePreview({
  value,
  className,
  failed,
  onFail,
  onRemove,
}: {
  value: string;
  className: string;
  failed: boolean;
  onFail: () => void;
  onRemove: () => void;
}) {
  return (
    <div className="border-border flex items-center gap-3 rounded-lg border p-2">
      {failed ? (
        <div className="bg-muted text-muted-foreground flex h-16 w-28 shrink-0 items-center justify-center rounded-md text-xs">
          Aperçu indisponible
        </div>
      ) : (
        <img
          src={value}
          alt=""
          className={cn("max-w-[14rem] shrink-0 rounded-md", className)}
          onError={onFail}
        />
      )}
      <p className="text-muted-foreground min-w-0 flex-1 truncate text-xs">{value}</p>
      <Button
        type="button"
        variant="ghost"
        size="sm"
        onClick={onRemove}
        aria-label="Retirer l'image"
      >
        <Trash2 aria-hidden="true" className="h-4 w-4" />
        Retirer
      </Button>
    </div>
  );
}

/**
 * Image fournie soit par son adresse, soit par un fichier téléversé (PNG, JPG, WebP). Dans les deux cas la valeur
 * finale est l'adresse de l'image : le formulaire ne manipule qu'une chaîne. Composant partagé (couverture de
 * formation, logo et bannière de l'entreprise) : seuls la fonction d'envoi et la taille maximale changent.
 */
export function ImageUrlOrUpload({
  id,
  value,
  onChange,
  invalid,
  describedBy,
  upload,
  maxBytes = IMAGE_MAX_BYTES,
  previewClassName = "h-16 w-28 object-cover",
}: ImageUrlOrUploadProps) {
  const [mode, setMode] = React.useState<Mode>("url");
  const [uploading, setUploading] = React.useState(false);
  const [dragging, setDragging] = React.useState(false);
  const [uploadError, setUploadError] = React.useState<string | null>(null);
  const [previewFailed, setPreviewFailed] = React.useState(false);
  const fileRef = React.useRef<HTMLInputElement>(null);
  React.useEffect(() => setPreviewFailed(false), [value]);

  async function handleFile(file: File | undefined) {
    if (!file) return;
    const problem = validateImageFile(file, maxBytes);
    if (problem) {
      setUploadError(problem);
      return;
    }
    setUploadError(null);
    setUploading(true);
    try {
      onChange(await upload(file));
    } catch (error) {
      setUploadError(
        error instanceof Error && error.message ? error.message : "Le téléversement a échoué.",
      );
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  }

  return (
    <div className="flex flex-col gap-3">
      <div
        role="radiogroup"
        aria-label="Source de l'image"
        className="border-border inline-flex w-fit rounded-lg border p-0.5"
      >
        {MODES.map((option) => (
          <button
            key={option.value}
            type="button"
            role="radio"
            aria-checked={mode === option.value}
            onClick={() => setMode(option.value)}
            className={cn(
              "focus-visible:ring-ring/30 rounded-md px-3 py-1.5 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2",
              mode === option.value
                ? "bg-brand text-white"
                : "text-muted-foreground hover:text-foreground",
            )}
          >
            {option.label}
          </button>
        ))}
      </div>

      {mode === "url" ? (
        <Input
          id={id}
          type="url"
          inputMode="url"
          placeholder="https://..."
          value={value}
          aria-invalid={invalid}
          aria-describedby={describedBy}
          onChange={(event) => onChange(event.target.value)}
        />
      ) : (
        <div
          onDragOver={(event) => {
            event.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={(event) => {
            event.preventDefault();
            setDragging(false);
            void handleFile(event.dataTransfer.files[0]);
          }}
          className={cn(
            "flex flex-col items-center gap-2 rounded-lg border-2 border-dashed px-4 py-6 text-center",
            dragging ? "border-brand bg-brand/5" : "border-border",
          )}
        >
          <UploadCloud aria-hidden="true" className="text-muted-foreground h-6 w-6" />
          <p className="text-muted-foreground text-sm">Glissez une image ici ou</p>
          <input
            ref={fileRef}
            id={id}
            type="file"
            accept={IMAGE_ACCEPT}
            className="sr-only"
            aria-describedby={describedBy}
            onChange={(event) => void handleFile(event.target.files?.[0])}
          />
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={uploading}
            onClick={() => fileRef.current?.click()}
          >
            {uploading ? <Spinner /> : <ImagePlus aria-hidden="true" className="h-4 w-4" />}
            {uploading ? "Envoi en cours…" : "Choisir un fichier"}
          </Button>
          <p className="text-muted-foreground text-xs">
            PNG, JPG ou WebP, {maxBytes / (1024 * 1024)} Mo maximum.
          </p>
        </div>
      )}

      {uploadError && (
        <p role="alert" className="text-danger text-xs">
          {uploadError}
        </p>
      )}

      {value !== "" && (
        <ImagePreview
          value={value}
          className={previewClassName}
          failed={previewFailed}
          onFail={() => setPreviewFailed(true)}
          onRemove={() => onChange("")}
        />
      )}
    </div>
  );
}

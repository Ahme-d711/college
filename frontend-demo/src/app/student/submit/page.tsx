"use client";
import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, ImagePlus, X } from "lucide-react";
import { api, ApiError } from "@/lib/api";
import { useQuery } from "@/lib/hooks";
import { useI18n } from "@/lib/i18n";
import { Banner, Button, Card, Field, inputCls, Modal, PageHeader, Select, cx, useToast } from "@/components/ui";

type Img = { name: string; dataUrl: string; type: string; size: number };

async function compress(file: File): Promise<Img> {
  const raw = await new Promise<string>((res) => {
    const r = new FileReader();
    r.onload = () => res(String(r.result));
    r.onerror = () => res("");
    r.readAsDataURL(file);
  });
  if (!file.type.startsWith("image/")) return { name: file.name, dataUrl: raw, type: file.type || "application/octet-stream", size: file.size };
  // downscale so the browser "database" (localStorage) stays small
  const dataUrl = await new Promise<string>((res) => {
    const img = new Image();
    img.onload = () => {
      const scale = Math.min(1, 900 / Math.max(img.width, img.height));
      const c = document.createElement("canvas");
      c.width = Math.round(img.width * scale);
      c.height = Math.round(img.height * scale);
      c.getContext("2d")!.drawImage(img, 0, 0, c.width, c.height);
      res(c.toDataURL("image/jpeg", 0.7));
    };
    img.onerror = () => res(raw);
    img.src = raw;
  });
  return { name: file.name, dataUrl, type: file.type, size: file.size };
}

/** STU-03 Submit Complaint */
export default function SubmitComplaint() {
  const { t, nm } = useI18n();
  const toast = useToast();
  const router = useRouter();
  const cats = useQuery(() => api.lookups.categories(true), []);
  const [f, setF] = useState({ categoryId: "", title: "", description: "", location: "", anonymous: false });
  const [images, setImages] = useState<Img[]>([]);
  const [errs, setErrs] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState<{ id: string; complaint_no: string } | null>(null);
  const [drag, setDrag] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const addFiles = async (files: FileList | null) => {
    if (!files) return;
    const list = await Promise.all(Array.from(files).map(compress));
    setImages((p) => [...p, ...list]);
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setErrs({});
    try {
      const r = await api.complaints.create({ ...f, images: images.map(({ dataUrl, type, size }) => ({ dataUrl, type, size })) });
      setDone(r);
      window.dispatchEvent(new Event("cc:bell"));
    } catch (err) {
      if (err instanceof ApiError && err.fieldErrors) {
        setErrs(err.fieldErrors);
        toast.error(err);
      } else toast.error(err);
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <PageHeader title={t("Submit Complaint")} subtitle="STU-03" />
      <div className="grid gap-5 lg:grid-cols-[1fr_300px]">
        <Card>
          <form onSubmit={submit} className="space-y-3" noValidate>
            <Field label={t("Category")} required error={errs.categoryId}>
              <Select error={errs.categoryId} value={f.categoryId} onChange={(e) => setF({ ...f, categoryId: e.target.value })} disabled={cats.loading}>
                <option value="">{cats.loading ? `${t("Loading")}…` : t("Select a category")}</option>
                {cats.data?.map((c) => (
                  <option key={c.id} value={c.id}>
                    {nm(c)}
                  </option>
                ))}
              </Select>
            </Field>
            <Field label={t("Title")} required error={errs.title} counter={`${f.title.length} / 150`}>
              <input className={inputCls(errs.title)} maxLength={150} placeholder={t("Short summary (5-150 characters)")} value={f.title} onChange={(e) => setF({ ...f, title: e.target.value })} />
            </Field>
            <Field label={t("Description")} required error={errs.description} counter={`${f.description.length} / 2000`}>
              <textarea rows={5} maxLength={2000} className={inputCls(errs.description)} placeholder={t("Describe the problem (20-2000 characters)")} value={f.description} onChange={(e) => setF({ ...f, description: e.target.value })} />
            </Field>
            <Field label={t("Problem location")} required error={errs.location}>
              <input className={inputCls(errs.location)} placeholder={t("Building, floor, room")} value={f.location} onChange={(e) => setF({ ...f, location: e.target.value })} />
            </Field>
            <div>
              <span className="mb-1 block text-[13px] font-bold">{t("Images (optional)")}</span>
              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  setDrag(true);
                }}
                onDragLeave={() => setDrag(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  setDrag(false);
                  addFiles(e.dataTransfer.files);
                }}
                onClick={() => fileRef.current?.click()}
                className={cx("flex cursor-pointer flex-col items-center gap-1 rounded-md border-2 border-dashed px-4 py-6 text-center transition", drag ? "border-primary bg-primary-50" : errs.images ? "border-danger" : "border-[#B5C0D0] bg-[#F8FAFC] hover:bg-[#F0F4FA]")}
              >
                <ImagePlus className="h-6 w-6 text-muted" />
                <span className="text-[13px] text-muted">{t("Drop images here or click to upload")}</span>
                <span className="text-[11px] text-muted">{t("JPG, JPEG, PNG | max 5 MB each | up to 5 images")}</span>
                <input ref={fileRef} type="file" multiple accept="image/jpeg,image/png" className="hidden" onChange={(e) => { addFiles(e.target.files); e.target.value = ""; }} />
              </div>
              {errs.images && <p className="mt-1 text-[11px] text-danger">{errs.images}</p>}
              {images.length > 0 && (
                <div className="mt-2 flex flex-wrap gap-2">
                  {images.map((img, i) => (
                    <div key={i} className="relative h-20 w-24 overflow-hidden rounded border border-border bg-[#EEF2F8]">
                      {img.type.startsWith("image/") ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={img.dataUrl} alt={img.name} className="h-full w-full object-cover" />
                      ) : (
                        <span className="grid h-full place-items-center p-1 text-center text-[10px] text-danger">{img.name}</span>
                      )}
                      <button type="button" onClick={() => setImages(images.filter((_, j) => j !== i))} className="absolute end-1 top-1 rounded-full bg-black/60 p-0.5 text-white">
                        <X className="h-3 w-3" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
            <label className="block cursor-pointer rounded-md border border-[#E9C86B] bg-warning-bg px-4 py-3">
              <span className="flex items-center gap-2 text-[13px] font-semibold text-text">
                <input type="checkbox" checked={f.anonymous} onChange={(e) => setF({ ...f, anonymous: e.target.checked })} className="h-4 w-4" />
                {t("Submit anonymously")}
              </span>
              <span className="mt-1 block text-[12px] text-warning-text">{t("Staff never see who you are. Only an Admin with a special permission can, and every access is logged.")}</span>
            </label>
            <div className="flex flex-col gap-2 pt-2 sm:flex-row">
              <Button type="submit" loading={busy} className="w-full sm:w-auto">
                {t("Submit complaint")}
              </Button>
              <Button type="button" variant="secondary" onClick={() => router.push("/student")} className="w-full sm:w-auto">
                {t("Cancel")}
              </Button>
            </div>
          </form>
        </Card>
        <div className="space-y-3">
          <Card title={t("Tips")}>
            <ul className="list-disc space-y-1.5 ps-5">
              <li>{t("Choose the closest category")}</li>
              <li>{t("Give the exact location")}</li>
              <li>{t("Add a clear photo if possible")}</li>
            </ul>
          </Card>
        </div>
      </div>

      <Modal open={!!done} onClose={() => router.push("/student/complaints")} title={t("Complaint submitted")}>
        <div className="flex flex-col items-center gap-2 py-4 text-center">
          <CheckCircle2 className="h-12 w-12 text-success" />
          <p>{t("Your complaint number is")}</p>
          <p className="ltr-nums text-2xl font-bold text-primary">{done?.complaint_no}</p>
          <p className="text-[12px] text-muted">{t("Keep this number to track your complaint.")}</p>
          <div className="mt-3 flex gap-2">
            <Button onClick={() => router.push(`/student/complaints/${done?.id}`)}>{t("View complaint")}</Button>
            <Button
              variant="secondary"
              onClick={() => {
                setDone(null);
                setF({ categoryId: "", title: "", description: "", location: "", anonymous: false });
                setImages([]);
              }}
            >
              {t("Submit another")}
            </Button>
          </div>
        </div>
      </Modal>
    </>
  );
}

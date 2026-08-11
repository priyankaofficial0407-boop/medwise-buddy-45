import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import {
  UploadCloud,
  FileText,
  Download,
  RefreshCcw,
  AlertTriangle,
  CheckCircle2,
} from "lucide-react";
import { notify } from "@/lib/notify";
import { track } from "@/lib/analytics";
import { validatePrescriptionFile } from "@/lib/upload";

import { PageHeader } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { EXTRACTED_MEDICINES } from "@/lib/mock-data";

export const Route = createFileRoute("/_app/scanner")({
  head: () => ({
    meta: [
      { title: "Prescription Scanner — MedWise AI" },
      {
        name: "description",
        content:
          "Upload a prescription and let AI extract every medicine, dose and frequency automatically.",
      },
      { property: "og:title", content: "Prescription Scanner — MedWise AI" },
      {
        property: "og:description",
        content:
          "OCR-powered prescription reading with confidence scoring and downloadable reports.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ScannerPage,
});

type State = "idle" | "scanning" | "done" | "unclear";

function ScannerPage() {
  const [state, setState] = useState<State>("idle");
  const [fileName, setFileName] = useState("");
  const [dragging, setDragging] = useState(false);

  const handleFile = (file: File | undefined | null) => {
    if (!file) return;
    const check = validatePrescriptionFile(file);
    if (!check.ok) {
      notify.error(check.error);
      return;
    }
    setFileName(file.name);
    setState("scanning");
    track("prescription_uploaded", { size_kb: Math.round(file.size / 1024) });
    setTimeout(() => setState(file.name.toLowerCase().includes("blur") ? "unclear" : "done"), 1600);
  };

  const avgConfidence = Math.round(
    EXTRACTED_MEDICINES.reduce((a, m) => a + m.confidence, 0) / EXTRACTED_MEDICINES.length,
  );

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <PageHeader
        title="Prescription Scanner"
        description="Drop a photo or PDF of your prescription — we'll read it for you."
      />

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Upload */}
        <section className="card-surface p-5">
          <label
            onDragOver={(e) => {
              e.preventDefault();
              setDragging(true);
            }}
            onDragLeave={() => setDragging(false)}
            onDrop={(e) => {
              e.preventDefault();
              setDragging(false);
              const f = e.dataTransfer.files?.[0];
              handleFile(f);
            }}
            className={`flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed p-12 text-center transition-colors ${
              dragging
                ? "border-primary bg-accent/60"
                : "border-border hover:border-primary hover:bg-accent/30"
            }`}
          >
            <input
              type="file"
              accept="image/jpeg,image/png,application/pdf"
              className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0];
                handleFile(f);
                e.target.value = "";
              }}
            />
            <span className="grid size-14 place-items-center rounded-2xl bg-accent text-primary">
              <UploadCloud className="size-7" />
            </span>
            <span className="mt-4 text-base font-bold">Drag & drop your prescription</span>
            <span className="mt-1 text-sm text-muted-foreground">
              or click to browse — JPG, PNG or PDF up to 5 MB
            </span>
            <span className="mt-4 inline-flex items-center rounded-xl border border-border px-4 py-2 text-sm font-semibold">
              Browse file
            </span>
          </label>

          {fileName && (
            <div className="mt-4 flex min-w-0 items-center gap-3 rounded-xl border border-border p-3">
              <FileText className="size-5 shrink-0 text-primary" />
              <span className="min-w-0 flex-1 truncate text-sm font-medium">{fileName}</span>
              <Button
                variant="ghost"
                size="sm"
                className="shrink-0 rounded-lg"
                onClick={() => {
                  setState("scanning");
                  setTimeout(() => setState("done"), 1200);
                }}
              >
                <RefreshCcw className="size-4" /> Rescan
              </Button>
            </div>
          )}

          <p className="mt-4 text-xs text-muted-foreground">
            Prescriptions are encrypted and used only to extract medicine names. Delete anytime from
            Settings.
          </p>
        </section>

        {/* Extracted */}
        <section className="card-surface flex flex-col overflow-hidden">
          <div className="flex items-center justify-between gap-3 border-b border-border p-5">
            <h2 className="text-lg font-bold">Extracted Medicines</h2>
            {state === "done" && (
              <Badge className="rounded-full bg-success-soft text-success">
                <CheckCircle2 className="mr-1 size-3" /> {EXTRACTED_MEDICINES.length} found
              </Badge>
            )}
          </div>

          {state === "idle" && (
            <div className="flex flex-1 flex-col items-center justify-center gap-2 p-12 text-center">
              <FileText className="size-8 text-muted-foreground" />
              <p className="text-sm font-semibold">Nothing scanned yet</p>
              <p className="text-xs text-muted-foreground">
                Upload a prescription to see extracted medicines here.
              </p>
            </div>
          )}

          {state === "scanning" && (
            <div className="space-y-3 p-5">
              {Array.from({ length: 4 }).map((_, i) => (
                <Skeleton key={i} className="h-12 rounded-xl" />
              ))}
              <p className="pt-2 text-center text-xs text-muted-foreground">
                Reading prescription with OCR…
              </p>
            </div>
          )}

          {state === "unclear" && (
            <div className="flex flex-1 flex-col items-center justify-center gap-2 p-12 text-center">
              <AlertTriangle className="size-8 text-warning" />
              <p className="text-sm font-semibold">Prescription image unclear — please retake</p>
              <p className="text-xs text-muted-foreground">
                Make sure the whole page is visible and well lit.
              </p>
            </div>
          )}

          {state === "done" && (
            <>
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow className="hover:bg-transparent">
                      <TableHead>Medicine</TableHead>
                      <TableHead>Dose</TableHead>
                      <TableHead>Frequency</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {EXTRACTED_MEDICINES.map((m) => (
                      <TableRow key={m.name}>
                        <TableCell className="font-semibold">{m.name}</TableCell>
                        <TableCell className="text-sm text-muted-foreground">{m.dose}</TableCell>
                        <TableCell className="text-sm text-muted-foreground">
                          {m.frequency}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>

              <div className="mt-auto space-y-4 border-t border-border p-5">
                <div>
                  <div className="flex items-center justify-between text-xs font-semibold">
                    <span>Overall confidence score</span>
                    <span className="tabular-nums text-success">{avgConfidence}%</span>
                  </div>
                  <Progress value={avgConfidence} className="mt-2 h-2" />
                </div>
                <Button
                  className="w-full rounded-xl bg-brand-gradient"
                  onClick={() => notify.success("Report downloaded as PDF.")}
                >
                  <Download className="size-4" /> Download Report
                </Button>
              </div>
            </>
          )}
        </section>
      </div>
    </div>
  );
}

import { useEffect, useState, useRef } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { toast } from "sonner";
import {
  Upload,
  Camera,
  ImageIcon,
  ArrowLeft,
  ArrowRight,
  Download,
  Share2,
  Sparkles,
  Check,
  RotateCcw,
  Loader2,
  AlertCircle,
} from "lucide-react";
import { PageFrame } from "@/components/shared/PageFrame";
import { GarmentVisual } from "@/components/shared/GarmentVisual";
import { apiClient } from "@/lib/api";

const STEPS = [
  { key: "upload", label: "Upload photo" },
  { key: "select", label: "Choose outfit" },
  { key: "process", label: "AI processes" },
  { key: "result", label: "Your look" },
];

const CATEGORY_TABS = [
  { key: "all", label: "All" },
  { key: "african", label: "African" },
  { key: "global", label: "Global" },
  { key: "blend", label: "CultureBlend™" },
];

export default function TryOnPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [stepIdx, setStepIdx] = useState(0);
  const [photo, setPhoto] = useState(null);
  const [garments, setGarments] = useState([]);
  const [loadingGarments, setLoadingGarments] = useState(false);
  const [activeCat, setActiveCat] = useState("all");
  const [selectedGarment, setSelectedGarment] = useState(null);
  const [processingStep, setProcessingStep] = useState(0);
  const [result, setResult] = useState(null);
  const [processingError, setProcessingError] = useState(null);

  const fileRef = useRef(null);
  const cameraRef = useRef(null);
  const preGarmentId = searchParams.get("garment");

  useEffect(() => {
    let cancelled = false;
    const run = async () => {
      setLoadingGarments(true);
      try {
        const res = await apiClient.get("/garments");
        if (cancelled) return;
        const items = res.data.items || [];
        setGarments(items);
        if (preGarmentId) {
          const found = items.find((g) => g.id === preGarmentId);
          if (found) setSelectedGarment(found);
        }
      } catch (e) {
        if (!cancelled) toast.error("Could not load the catalog.");
      } finally {
        if (!cancelled) setLoadingGarments(false);
      }
    };
    run();
    return () => {
      cancelled = true;
    };
  }, [preGarmentId]);

  const filtered = garments.filter(
    (g) => activeCat === "all" || g.category === activeCat
  );

  const handleFile = (file) => {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      toast.error("Please upload an image file.");
      return;
    }
    if (file.size > 8 * 1024 * 1024) {
      toast.error("Image must be under 8 MB.");
      return;
    }
    const preview = URL.createObjectURL(file);
    setPhoto({ file, preview });
    toast.success("Photo uploaded.");
  };

  const onDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    const file = e.dataTransfer.files?.[0];
    handleFile(file);
  };

  const startProcessing = async () => {
    if (!selectedGarment) return;
    setStepIdx(2);
    setProcessingStep(0);
    setProcessingError(null);

    // Kick off the actual try-on call immediately, animate stages in parallel
    const fd = new FormData();
    fd.append("garment_id", selectedGarment.id);
    if (photo?.file) fd.append("photo", photo.file, photo.file.name);

    const animate = async () => {
      const stages = 3;
      for (let i = 0; i < stages; i++) {
        await new Promise((r) => setTimeout(r, 1200));
        setProcessingStep((s) => Math.max(s, i + 1));
      }
    };

    try {
      const [resp] = await Promise.all([
        apiClient.post("/tryon", fd, {
          headers: { "Content-Type": "multipart/form-data" },
          timeout: 90000,
        }),
        animate(),
      ]);
      setResult(resp.data);
      if (resp.data?.error) {
        setProcessingError(resp.data.error);
      }
      setProcessingStep(3);
      setStepIdx(3);
    } catch (e) {
      if (e?.response?.status === 429) {
        const detail = e.response.data?.detail;
        const msg =
          typeof detail === "string"
            ? detail
            : detail?.message || "Try-on limit reached. Upgrade your plan for more.";
        toast.error(msg);
      } else {
        toast.error("Try-on failed. Please try again.");
      }
      setStepIdx(1);
    }
  };

  const restart = () => {
    setStepIdx(0);
    setPhoto(null);
    setSelectedGarment(null);
    setResult(null);
    setProcessingStep(0);
    setProcessingError(null);
  };

  const handleShare = async () => {
    const shareUrl = window.location.href;
    if (navigator.share) {
      try {
        await navigator.share({
          title: "My StellarStyle look",
          text: `Just tried on ${result?.garment_name} with StellarStyle AI.`,
          url: shareUrl,
        });
      } catch {
        /* user cancelled */
      }
    } else {
      try {
        await navigator.clipboard.writeText(shareUrl);
        toast.success("Link copied to clipboard.");
      } catch {
        toast.error("Could not copy link.");
      }
    }
  };

  const handleDownload = () => {
    if (!result?.result_image) {
      toast.error("Nothing to download.");
      return;
    }
    const a = document.createElement("a");
    a.href = result.result_image;
    a.download = `stellarstyle-${result.id}.jpg`;
    a.target = "_blank";
    a.rel = "noopener noreferrer";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  return (
    <PageFrame contained={false}>
      <section className="max-w-7xl mx-auto px-6 lg:px-10 py-10 lg:py-16" data-testid="tryon-page">
        <div className="mb-10 lg:mb-14 flex items-end justify-between flex-wrap gap-6">
          <div>
            <div className="inline-flex items-center gap-2 mb-4">
              <span className="h-px w-8 bg-[#C8852A]" />
              <span className="text-xs tracking-[0.25em] uppercase text-[#C8852A] font-semibold">
                Virtual Try-On · powered by Nano Banana
              </span>
            </div>
            <h1 className="font-display text-4xl md:text-5xl lg:text-6xl font-black tracking-tight leading-[1.05]">
              See yourself <span className="italic text-[#C8852A]">styled.</span>
            </h1>
          </div>
          <button
            onClick={() => navigate(-1)}
            className="inline-flex items-center gap-2 text-sm font-medium text-[#1A1A2E]/70 hover:text-[#C8852A] transition-colors"
            data-testid="tryon-back-button"
          >
            <ArrowLeft size={16} />
            Back
          </button>
        </div>

        <Stepper currentIdx={stepIdx} />

        <div className="mt-12">
          {stepIdx === 0 && (
            <UploadStep
              photo={photo}
              onFile={handleFile}
              onDrop={onDrop}
              fileRef={fileRef}
              cameraRef={cameraRef}
              onNext={() => {
                if (!photo) {
                  toast.error("Upload a photo first.");
                  return;
                }
                setStepIdx(1);
              }}
            />
          )}
          {stepIdx === 1 && (
            <SelectStep
              garments={filtered}
              loading={loadingGarments}
              activeCat={activeCat}
              setActiveCat={setActiveCat}
              selectedGarment={selectedGarment}
              setSelectedGarment={setSelectedGarment}
              onBack={() => setStepIdx(0)}
              onNext={startProcessing}
            />
          )}
          {stepIdx === 2 && (
            <ProcessingStep
              processingStep={processingStep}
              photo={photo}
              garment={selectedGarment}
            />
          )}
          {stepIdx === 3 && result && (
            <ResultStep
              result={result}
              photo={photo}
              processingError={processingError}
              onDownload={handleDownload}
              onShare={handleShare}
              onRestart={restart}
            />
          )}
        </div>
      </section>
    </PageFrame>
  );
}

const Stepper = ({ currentIdx }) => (
  <div className="grid grid-cols-4 gap-px bg-[#1A1A2E]/10" data-testid="tryon-stepper">
    {STEPS.map((s, idx) => {
      const done = idx < currentIdx;
      const active = idx === currentIdx;
      return (
        <div
          key={s.key}
          className={`bg-[#FAF7F2] px-5 py-5 ${active ? "bg-[#1A1A2E] text-[#FAF7F2]" : ""}`}
          data-testid={`tryon-step-${idx}`}
        >
          <div className="flex items-center gap-3">
            <span
              className={`flex items-center justify-center w-7 h-7 text-xs font-bold ${
                done || active
                  ? "bg-[#C8852A] text-[#1A1A2E]"
                  : "border border-[#1A1A2E]/30 text-[#1A1A2E]/60"
              }`}
            >
              {done ? <Check size={14} /> : idx + 1}
            </span>
            <span
              className={`hidden sm:block text-xs uppercase tracking-[0.18em] font-semibold ${
                active ? "text-[#FAF7F2]" : "text-[#1A1A2E]/70"
              }`}
            >
              {s.label}
            </span>
          </div>
        </div>
      );
    })}
  </div>
);

/* ============== STEP 1: UPLOAD ============== */
const UploadStep = ({ photo, onFile, onDrop, fileRef, cameraRef, onNext }) => (
  <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 hero-fade-up" data-testid="tryon-step-upload">
    <div className="lg:col-span-7">
      <h2 className="font-display text-2xl md:text-3xl font-bold mb-3">
        Upload your photo
      </h2>
      <p className="text-sm text-[#1A1A2E]/70 mb-8 max-w-xl">
        One clear, front-facing photo works best. Your photo is processed in your session
        only — we never store originals.
      </p>

      <div
        onClick={() => fileRef.current?.click()}
        onDragOver={(e) => {
          e.preventDefault();
          e.stopPropagation();
        }}
        onDrop={onDrop}
        className="relative border-2 border-dashed border-[#1A1A2E]/25 hover:border-[#C8852A] transition-colors cursor-pointer p-10 lg:p-16 text-center bg-[#FAF7F2]"
        data-testid="tryon-dropzone"
      >
        <input
          ref={fileRef}
          type="file"
          accept="image/*"
          onChange={(e) => onFile(e.target.files?.[0])}
          className="hidden"
          data-testid="tryon-file-input"
        />
        <input
          ref={cameraRef}
          type="file"
          accept="image/*"
          capture="user"
          onChange={(e) => onFile(e.target.files?.[0])}
          className="hidden"
          data-testid="tryon-camera-input"
        />
        <div className="flex flex-col items-center gap-4">
          <div className="w-14 h-14 bg-[#C8852A]/15 text-[#C8852A] flex items-center justify-center">
            <Upload size={22} />
          </div>
          <div>
            <p className="font-display text-xl font-bold">
              Drag &amp; drop your photo here
            </p>
            <p className="text-sm text-[#1A1A2E]/60 mt-2">
              or click to pick from your device · JPG, PNG up to 8 MB
            </p>
          </div>
        </div>
      </div>

      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          cameraRef.current?.click();
        }}
        className="mt-4 w-full md:w-auto inline-flex items-center justify-center gap-2 border border-[#1A1A2E]/25 text-[#1A1A2E] hover:border-[#C8852A] hover:text-[#C8852A] transition-colors px-6 py-3 text-sm font-medium"
        data-testid="tryon-open-camera"
      >
        <Camera size={16} /> Use camera (mobile)
      </button>

      <div className="mt-8 flex flex-col sm:flex-row gap-3 sm:gap-4">
        <button
          onClick={onNext}
          disabled={!photo}
          className="inline-flex items-center justify-center gap-2 bg-[#1A1A2E] text-[#FAF7F2] hover:bg-[#C8852A] disabled:opacity-40 disabled:cursor-not-allowed transition-colors px-8 py-3.5 text-sm font-medium"
          data-testid="tryon-upload-next"
        >
          Continue to outfits <ArrowRight size={16} />
        </button>
      </div>
    </div>

    <div className="lg:col-span-5">
      <div className="relative aspect-[4/5] bg-[#1A1A2E]/5 border border-[#1A1A2E]/10 overflow-hidden">
        {photo?.preview ? (
          <img
            src={photo.preview}
            alt="Your upload"
            className="w-full h-full object-cover"
            data-testid="tryon-photo-preview"
          />
        ) : (
          <div className="absolute inset-0 flex flex-col items-center justify-center text-[#1A1A2E]/40 gap-3">
            <ImageIcon size={28} />
            <span className="text-xs uppercase tracking-[0.2em]">No photo yet</span>
          </div>
        )}
      </div>
    </div>
  </div>
);

/* ============== STEP 2: SELECT GARMENT ============== */
const SelectStep = ({
  garments,
  loading,
  activeCat,
  setActiveCat,
  selectedGarment,
  setSelectedGarment,
  onBack,
  onNext,
}) => (
  <div data-testid="tryon-step-select" className="hero-fade-up">
    <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
      <div>
        <h2 className="font-display text-2xl md:text-3xl font-bold">Pick a garment</h2>
        <p className="text-sm text-[#1A1A2E]/65 mt-1">
          {garments.length} pieces ready for your try-on
        </p>
      </div>
      <div className="flex flex-wrap gap-2" role="tablist">
        {CATEGORY_TABS.map((t) => (
          <button
            key={t.key}
            onClick={() => setActiveCat(t.key)}
            className={`px-4 py-2 text-xs font-medium tracking-wide border transition-colors ${
              activeCat === t.key
                ? "bg-[#1A1A2E] text-[#FAF7F2] border-[#1A1A2E]"
                : "bg-transparent text-[#1A1A2E] border-[#1A1A2E]/25 hover:border-[#C8852A] hover:text-[#C8852A]"
            }`}
            data-testid={`tryon-cat-${t.key}`}
          >
            {t.label}
          </button>
        ))}
      </div>
    </div>

    {loading ? (
      <SkeletonGrid />
    ) : (
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
        {garments.map((g) => {
          const active = selectedGarment?.id === g.id;
          return (
            <button
              key={g.id}
              onClick={() => setSelectedGarment(g)}
              className={`group relative text-left transition-all duration-300 ${
                active ? "ring-2 ring-[#C8852A] ring-offset-2 ring-offset-[#FAF7F2]" : ""
              }`}
              data-testid={`tryon-garment-${g.id}`}
            >
              <GarmentVisual garment={g} className="aspect-[3/4]" />
              {active && (
                <div className="absolute top-3 right-3 w-7 h-7 bg-[#C8852A] text-[#1A1A2E] flex items-center justify-center">
                  <Check size={14} />
                </div>
              )}
              <div className="mt-3">
                <p className="font-display text-sm font-semibold leading-tight">{g.name}</p>
                <p className="text-[10px] uppercase tracking-[0.18em] text-[#1A1A2E]/55 mt-1">
                  {g.style_tag}
                </p>
              </div>
            </button>
          );
        })}
      </div>
    )}

    <div className="mt-10 flex items-center justify-between flex-wrap gap-4">
      <button
        onClick={onBack}
        className="inline-flex items-center gap-2 text-sm font-medium text-[#1A1A2E]/70 hover:text-[#C8852A] transition-colors"
        data-testid="tryon-select-back"
      >
        <ArrowLeft size={16} /> Back to upload
      </button>
      <button
        onClick={onNext}
        disabled={!selectedGarment}
        className="inline-flex items-center gap-2 bg-[#1A1A2E] text-[#FAF7F2] hover:bg-[#C8852A] disabled:opacity-40 disabled:cursor-not-allowed transition-colors px-8 py-3.5 text-sm font-medium"
        data-testid="tryon-select-next"
      >
        Run AI try-on <Sparkles size={15} />
      </button>
    </div>
  </div>
);

const SkeletonGrid = () => (
  <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
    {Array.from({ length: 8 }).map((_, i) => (
      <div key={i}>
        <div className="aspect-[3/4] bg-[#1A1A2E]/8 animate-pulse" />
        <div className="h-3 mt-3 w-3/4 bg-[#1A1A2E]/10 animate-pulse" />
        <div className="h-2 mt-2 w-1/3 bg-[#1A1A2E]/10 animate-pulse" />
      </div>
    ))}
  </div>
);

/* ============== STEP 3: PROCESSING ============== */
const PROCESS_STAGES = [
  "Estimating pose…",
  "Draping fabric…",
  "Rendering your look…",
];

const ProcessingStep = ({ processingStep, photo, garment }) => (
  <div
    className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center hero-fade-up"
    data-testid="tryon-step-process"
  >
    <div className="lg:col-span-5">
      <div className="relative aspect-[4/5] bg-[#1A1A2E] overflow-hidden">
        {photo?.preview && (
          <img src={photo.preview} alt="" className="w-full h-full object-cover opacity-65" />
        )}
        <div
          className="absolute inset-x-0 top-0 h-1 bg-[#C8852A]"
          style={{ animation: "scan 2.4s ease-in-out infinite" }}
        />
        <div className="absolute inset-0 bg-[#1A1A2E]/30" />
      </div>
    </div>
    <div className="lg:col-span-7">
      <div className="inline-flex items-center gap-2 mb-5">
        <Loader2 size={14} className="animate-spin text-[#C8852A]" />
        <span className="text-xs uppercase tracking-[0.25em] text-[#C8852A] font-semibold">
          AI processing
        </span>
      </div>
      <h2 className="font-display text-3xl md:text-4xl lg:text-5xl font-black leading-tight tracking-tight">
        Crafting your <span className="italic text-[#C8852A]">{garment?.style_tag}</span> look…
      </h2>

      <div className="mt-10 space-y-4">
        {PROCESS_STAGES.map((stage, idx) => {
          const done = idx < processingStep;
          const active = idx === processingStep;
          return (
            <div key={stage} className="flex items-center gap-4" data-testid={`tryon-process-stage-${idx}`}>
              <div
                className={`w-8 h-8 flex items-center justify-center transition-colors ${
                  done
                    ? "bg-[#C8852A] text-[#1A1A2E]"
                    : active
                    ? "bg-[#1A1A2E] text-[#C8852A] animate-pulse"
                    : "border border-[#1A1A2E]/20 text-[#1A1A2E]/30"
                }`}
              >
                {done ? <Check size={14} /> : idx + 1}
              </div>
              <span
                className={`font-display text-lg md:text-xl ${
                  active
                    ? "text-[#1A1A2E] font-semibold"
                    : done
                    ? "text-[#1A1A2E]/65 line-through decoration-[#C8852A]/40"
                    : "text-[#1A1A2E]/35"
                }`}
              >
                {stage}
              </span>
            </div>
          );
        })}
      </div>

      <p className="mt-10 text-xs text-[#1A1A2E]/45 uppercase tracking-[0.2em]">
        Real AI generation — usually 8–20 seconds
      </p>
    </div>
  </div>
);

/* ============== STEP 4: RESULT ============== */
const ResultStep = ({ result, photo, processingError, onDownload, onShare, onRestart }) => {
  const fallbackGarment = {
    name: result.garment_name,
    style_tag: result.garment_name?.split(" ").slice(-1)[0] || "Look",
    pattern: "ankara",
    bg_color: "#C8852A",
  };

  return (
    <div
      className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start hero-fade-up"
      data-testid="tryon-step-result"
    >
      <div className="lg:col-span-7">
        <div
          className="relative aspect-[4/5] bg-[#1A1A2E] overflow-hidden border border-[#C8852A]/30"
          data-testid="tryon-result-image"
        >
          {result.result_image ? (
            <img
              src={result.result_image}
              alt={result.garment_name}
              className="w-full h-full object-cover"
            />
          ) : (
            <GarmentVisual garment={fallbackGarment} className="w-full h-full" />
          )}
          <div className="absolute top-4 left-4 inline-flex items-center gap-1.5 bg-[#FAF7F2]/95 px-3 py-1.5 text-[10px] uppercase tracking-[0.2em] font-semibold text-[#1A1A2E]">
            <Sparkles size={11} className="text-[#C8852A]" /> AI Generated
          </div>
          <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-[#1A1A2E]/95 to-transparent p-5 text-[#FAF7F2]">
            <div className="font-display italic text-xs text-[#FAF7F2]/75">Now wearing</div>
            <div className="font-display text-2xl font-bold mt-0.5">{result.garment_name}</div>
          </div>
        </div>
      </div>
      <div className="lg:col-span-5">
        <div className="inline-flex items-center gap-2 mb-5">
          <span className="h-px w-8 bg-[#C8852A]" />
          <span className="text-xs tracking-[0.25em] uppercase text-[#C8852A] font-semibold">
            Looking good
          </span>
        </div>
        <h2 className="font-display text-3xl md:text-4xl lg:text-5xl font-black tracking-tight leading-[1.05]">
          Your look is <span className="italic text-[#C8852A]">ready.</span>
        </h2>
        <p className="mt-5 text-sm md:text-base text-[#1A1A2E]/70 max-w-md leading-relaxed">
          Save it, share it, or order this exact piece from the designer.
        </p>

        {processingError && (
          <div
            className="mt-5 p-3 border border-[#C8852A]/40 bg-[#C8852A]/10 text-xs text-[#1A1A2E]/75 leading-relaxed flex items-start gap-2"
            data-testid="tryon-result-note"
          >
            <AlertCircle size={14} className="text-[#C8852A] mt-0.5 shrink-0" />
            <span>{processingError}</span>
          </div>
        )}

        <div className="mt-8 flex flex-col gap-3">
          <button
            onClick={onDownload}
            className="inline-flex items-center justify-center gap-2 bg-[#1A1A2E] text-[#FAF7F2] hover:bg-[#C8852A] transition-colors px-8 py-3.5 text-sm font-medium"
            data-testid="tryon-download"
          >
            <Download size={16} /> Download image
          </button>
          <button
            onClick={onShare}
            className="inline-flex items-center justify-center gap-2 border border-[#1A1A2E] text-[#1A1A2E] hover:bg-[#1A1A2E] hover:text-[#FAF7F2] transition-colors px-8 py-3.5 text-sm font-medium"
            data-testid="tryon-share"
          >
            <Share2 size={16} /> Share
          </button>
          <button
            onClick={onRestart}
            className="mt-2 inline-flex items-center justify-center gap-2 text-sm font-medium text-[#1A1A2E]/70 hover:text-[#C8852A] transition-colors"
            data-testid="tryon-restart"
          >
            <RotateCcw size={14} /> Try another look
          </button>
        </div>

        {photo?.preview && (
          <div className="mt-10 border-t border-[#1A1A2E]/15 pt-6">
            <p className="text-[10px] uppercase tracking-[0.2em] text-[#1A1A2E]/50 font-semibold mb-3">
              From your photo
            </p>
            <img src={photo.preview} alt="Original upload" className="w-24 h-32 object-cover" />
          </div>
        )}
      </div>
    </div>
  );
};

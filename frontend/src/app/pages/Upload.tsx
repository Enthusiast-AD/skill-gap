import { useState, useCallback, useEffect } from "react";
import { motion } from "motion/react";
import { useNavigate, useLocation, useSearchParams } from "react-router";
import {
  Upload as UploadIcon,
  FileText,
  CheckCircle2,
  X,
  Loader2,
  ArrowRight,
  FileCode,
  Briefcase,
  AlertCircle,
} from "lucide-react";
import { BorderBeam } from "border-beam";
import { Button } from "../components/ui/button";
import { Card } from "../components/ui/card";
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";
import { Textarea } from "../components/ui/textarea";
import Navbar from "../components/Navbar";
import { uploadFiles, SAMPLE_PROFILES } from "../services/api";
import { useAppContext } from "../context/AppContext";

export default function Upload() {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const { setSessionId, setSessionToken, setJobTitle: setContextJobTitle } = useAppContext();

  const [resumeFile, setResumeFile] = useState<File | null>(null);
  const [jdFile, setJdFile] = useState<File | null>(null);
  const [jdText, setJdText] = useState("");
  const [jobTitle, setJobTitle] = useState("");
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const [jdMode, setJdMode] = useState<"text" | "file">("text");

  const [resumeDragOver, setResumeDragOver] = useState(false);
  const [jdDragOver, setJdDragOver] = useState(false);

  const handleApplySampleProfile = (profileId: string) => {
    const profile = SAMPLE_PROFILES.find((p) => p.id === profileId);
    if (!profile) return;

    setJobTitle(profile.jobTitle);
    setJdText(profile.jdText);
    setJdMode("text");
    setJdFile(null);

    const blob = new Blob([profile.resumeText], { type: "text/plain" });
    const syntheticFile = new File([blob], `${profile.id}-sample-resume.txt`, {
      type: "text/plain",
      lastModified: Date.now(),
    });
    setResumeFile(syntheticFile);
    setError("");
  };

  useEffect(() => {
    const sampleId =
      (location.state as { sampleProfileId?: string })?.sampleProfileId ||
      searchParams.get("sample");
    if (sampleId) {
      handleApplySampleProfile(sampleId);
    }
  }, [location.state, searchParams]);

  const handleResumeDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setResumeDragOver(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      setResumeFile(e.dataTransfer.files[0]);
    }
  }, []);

  const handleJdDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setJdDragOver(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0];
      setJdFile(file);
      setJdMode("file");
    }
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!resumeFile) {
      setError("Please upload your resume.");
      return;
    }
    if (jdMode === "file" && !jdFile) {
      setError("Please upload a job description file or switch to Paste Text.");
      return;
    }
    if (jdMode === "text" && !jdText.trim()) {
      setError("Please enter or paste the target job description.");
      return;
    }
    if (!jobTitle.trim()) {
      setError("Please enter the target job title.");
      return;
    }

    setUploading(true);
    setError("");

    try {
      const jdData = jdMode === "file" && jdFile ? jdFile : jdText;
      const response = await uploadFiles(resumeFile, jdData, jobTitle.trim());

      setSessionId(response.session_id);
      setSessionToken(response.session_token ?? null);
      setContextJobTitle(jobTitle.trim());

      navigate("/analyzing");
    } catch (err: any) {
      console.error("Upload error:", err);
      setError(
        err.response?.data?.detail ||
          "Could not read your files. Check that the format is PDF, DOCX, or TXT under 5 MB."
      );
      setUploading(false);
    }
  };

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  return (
    <div className="min-h-screen site-warm-canvas text-[#09090b]">
      <Navbar />

      <main className="container mx-auto px-4 sm:px-6 py-10 max-w-4xl">
        <motion.div
          initial={{ y: 12, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.35 }}
          className="space-y-8"
        >
          {/* Header */}
          <div className="text-center space-y-2.5">
            <h1 className="font-heading text-3xl sm:text-5xl font-bold tracking-tight text-[#09090b]">
              Upload your resume and target role
            </h1>
            <p className="text-[#57534e] text-sm sm:text-base max-w-xl mx-auto leading-relaxed">
              Add your resume and a job description to see what skills you are missing and what to study next.
            </p>
          </div>

          {/* Sample Selector Bar */}
          <div className="p-4 rounded-2xl border border-[#e7e2dc] bg-white shadow-xs">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <span className="text-xs font-semibold text-[#57534e]">
                Or load a sample profile:
              </span>
              <div className="flex flex-wrap gap-2">
                {SAMPLE_PROFILES.map((profile) => (
                  <Button
                    key={profile.id}
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => handleApplySampleProfile(profile.id)}
                    className="rounded-lg text-xs font-medium h-8 border-[#e7e2dc] text-[#09090b] hover:border-[#ea580c] hover:bg-orange-50"
                  >
                    {profile.title}
                  </Button>
                ))}
              </div>
            </div>
          </div>

          {/* Main Form wrapped with subtle BorderBeam */}
          <BorderBeam
            colorVariant="colorful"
            theme="light"
            size="line"
            duration={6}
            active={uploading}
            strength={0.9}
            borderRadius={20}
          >
            <form onSubmit={handleSubmit} className="space-y-5 rounded-[20px] bg-white border border-[#e7e2dc] p-6 sm:p-8 shadow-sm">
              {/* Step 1: Job Title */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label htmlFor="jobTitle" className="text-sm font-semibold flex items-center gap-2 text-[#09090b]">
                    <Briefcase className="w-4 h-4 text-[#ea580c]" />
                    Target job title <span className="text-[#dc2626]">*</span>
                  </Label>
                  <span className="text-xs text-[#57534e]">Role you are applying for</span>
                </div>
                <Input
                  id="jobTitle"
                  placeholder="e.g. Senior Cloud Architect, ML Engineer"
                  value={jobTitle}
                  onChange={(e) => setJobTitle(e.target.value)}
                  className="h-11 px-4 rounded-xl bg-[#faf8f6] border-[#e7e2dc] text-sm"
                  required
                />
              </div>

              {/* Step 2: Resume Upload */}
              <div className="space-y-2 pt-2">
                <div className="flex items-center justify-between">
                  <Label className="text-sm font-semibold flex items-center gap-2 text-[#09090b]">
                    <FileText className="w-4 h-4 text-[#ea580c]" />
                    Resume <span className="text-[#dc2626]">*</span>
                  </Label>
                  <span className="text-xs text-[#57534e]">PDF, DOCX, or TXT (max 5 MB)</span>
                </div>

                {resumeFile ? (
                  <div className="flex items-center justify-between p-4 rounded-xl border border-emerald-300 bg-emerald-50/70">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-9 h-9 rounded-lg bg-emerald-100 border border-emerald-200 flex items-center justify-center shrink-0">
                        <CheckCircle2 className="w-5 h-5 text-emerald-700" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-[#09090b] truncate">{resumeFile.name}</p>
                        <p className="text-xs text-[#57534e]">
                          {formatFileSize(resumeFile.size)} · Ready
                        </p>
                      </div>
                    </div>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      onClick={() => setResumeFile(null)}
                      className="rounded-lg w-8 h-8 text-[#57534e] hover:text-[#dc2626]"
                      title="Remove file"
                    >
                      <X className="w-4 h-4" />
                    </Button>
                  </div>
                ) : (
                  <div
                    onDragOver={(e) => {
                      e.preventDefault();
                      setResumeDragOver(true);
                    }}
                    onDragLeave={() => setResumeDragOver(false)}
                    onDrop={handleResumeDrop}
                    className={`relative flex flex-col items-center justify-center p-8 border-2 border-dashed rounded-xl cursor-pointer transition-colors ${
                      resumeDragOver
                        ? "border-[#ea580c] bg-orange-50"
                        : "border-[#e7e2dc] hover:border-[#ea580c]/60 bg-[#faf8f6]"
                    }`}
                  >
                    <input
                      type="file"
                      id="resume-input"
                      accept=".pdf,.docx,.txt"
                      onChange={(e) => e.target.files?.[0] && setResumeFile(e.target.files[0])}
                      className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
                    />
                    <div className="w-11 h-11 rounded-xl bg-orange-100 flex items-center justify-center text-[#ea580c] mb-3">
                      <UploadIcon className="w-5 h-5" />
                    </div>
                    <p className="text-sm font-semibold text-[#09090b] mb-1">
                      Drop your resume here, or <span className="text-[#ea580c] underline">browse</span>
                    </p>
                    <p className="text-xs text-[#57534e]">PDF, DOCX, or TXT up to 5 MB</p>
                  </div>
                )}
              </div>

              {/* Step 3: Job Description */}
              <div className="space-y-3 pt-2">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <Label className="text-sm font-semibold flex items-center gap-2 text-[#09090b]">
                    <FileCode className="w-4 h-4 text-[#ea580c]" />
                    Job description <span className="text-[#dc2626]">*</span>
                  </Label>

                  <div className="flex items-center gap-1 p-1 rounded-lg bg-[#f5f2ee] border border-[#e7e2dc] text-xs self-start">
                    <button
                      type="button"
                      onClick={() => setJdMode("text")}
                      className={`px-3 py-1 rounded-md font-medium transition-colors ${
                        jdMode === "text"
                          ? "bg-white text-[#09090b] shadow-2xs"
                          : "text-[#57534e] hover:text-[#09090b]"
                      }`}
                    >
                      Paste text
                    </button>
                    <button
                      type="button"
                      onClick={() => setJdMode("file")}
                      className={`px-3 py-1 rounded-md font-medium transition-colors ${
                        jdMode === "file"
                          ? "bg-white text-[#09090b] shadow-2xs"
                          : "text-[#57534e] hover:text-[#09090b]"
                      }`}
                    >
                      Upload file
                    </button>
                  </div>
                </div>

                {jdMode === "text" ? (
                  <Textarea
                    placeholder="Paste the job requirements, responsibilities, and required skills..."
                    value={jdText}
                    onChange={(e) => setJdText(e.target.value)}
                    className="min-h-[170px] p-4 rounded-xl bg-[#faf8f6] border-[#e7e2dc] text-sm leading-relaxed"
                    required={!jdFile}
                  />
                ) : jdFile ? (
                  <div className="flex items-center justify-between p-4 rounded-xl border border-emerald-300 bg-emerald-50/70">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-9 h-9 rounded-lg bg-emerald-100 border border-emerald-200 flex items-center justify-center shrink-0">
                        <CheckCircle2 className="w-5 h-5 text-emerald-700" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-[#09090b] truncate">{jdFile.name}</p>
                        <p className="text-xs text-[#57534e]">
                          {formatFileSize(jdFile.size)} · Attached
                        </p>
                      </div>
                    </div>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      onClick={() => setJdFile(null)}
                      className="rounded-lg w-8 h-8 text-[#57534e] hover:text-[#dc2626]"
                      title="Remove file"
                    >
                      <X className="w-4 h-4" />
                    </Button>
                  </div>
                ) : (
                  <div
                    onDragOver={(e) => {
                      e.preventDefault();
                      setJdDragOver(true);
                    }}
                    onDragLeave={() => setJdDragOver(false)}
                    onDrop={handleJdDrop}
                    className={`relative flex flex-col items-center justify-center p-8 border-2 border-dashed rounded-xl cursor-pointer transition-colors ${
                      jdDragOver
                        ? "border-[#ea580c] bg-orange-50"
                        : "border-[#e7e2dc] hover:border-[#ea580c]/60 bg-[#faf8f6]"
                    }`}
                  >
                    <input
                      type="file"
                      id="jd-file-input"
                      accept=".pdf,.docx,.txt"
                      onChange={(e) => e.target.files?.[0] && setJdFile(e.target.files[0])}
                      className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
                    />
                    <FileText className="w-7 h-7 text-[#57534e] mb-2" />
                    <p className="text-sm font-semibold text-[#09090b] mb-0.5">
                      Upload job description document
                    </p>
                    <p className="text-xs text-[#57534e]">PDF, DOCX, or TXT up to 5 MB</p>
                  </div>
                )}
              </div>

              {error && (
                <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-[#dc2626] text-sm flex items-center gap-3">
                  <AlertCircle className="w-5 h-5 shrink-0" />
                  <span className="font-medium">{error}</span>
                </div>
              )}

              <div className="flex justify-end pt-2">
                <Button
                  type="submit"
                  size="lg"
                  disabled={uploading || !resumeFile || (!jdFile && !jdText.trim()) || !jobTitle.trim()}
                  className="w-full sm:w-auto px-8 h-12 rounded-xl text-sm font-semibold bg-[#09090b] text-white hover:bg-[#1c1917] gap-2 group"
                >
                  {uploading ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Analyzing files...
                    </>
                  ) : (
                    <>
                      Analyze skill gaps
                      <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
                    </>
                  )}
                </Button>
              </div>
            </form>
          </BorderBeam>
        </motion.div>
      </main>
    </div>
  );
}

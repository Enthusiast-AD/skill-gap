import { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import { getMyRoadmaps, logoutUser, getSessionData, deleteSession } from "../services/api";
import { Button } from "../components/ui/button";
import {
  LogOut,
  Calendar,
  ArrowRight,
  Trash2,
  Loader2,
  Plus,
} from "lucide-react";
import Navbar from "../components/Navbar";
import { useAppContext } from "../context/AppContext";

export default function Profile() {
  const [roadmaps, setRoadmaps] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [loadingSessionId, setLoadingSessionId] = useState<string | null>(null);
  const [deletingSessionId, setDeletingSessionId] = useState<string | null>(null);
  const navigate = useNavigate();
  const { setSessionId, setAnalysisData, setPathwayData, setJobTitle, clearSession } = useAppContext();

  useEffect(() => {
    fetchRoadmaps();
  }, []);

  const fetchRoadmaps = async () => {
    try {
      const data = await getMyRoadmaps();
      setRoadmaps(data);
    } catch {
      setError("Could not load your saved plans. Please sign in again.");
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    logoutUser();
    clearSession();
    navigate("/signin");
  };

  const handleDelete = async (sessionId: string) => {
    setDeletingSessionId(sessionId);
    try {
      await deleteSession(sessionId);
      setRoadmaps((prev) => prev.filter((rm) => rm.session_id !== sessionId));
    } catch {
      setError("Could not delete that saved plan.");
    } finally {
      setDeletingSessionId(null);
    }
  };

  const viewRoadmap = async (sessionId: string, jobTitle: string) => {
    setLoadingSessionId(sessionId);
    try {
      const fullData = await getSessionData(sessionId);
      setSessionId(sessionId);
      setJobTitle(fullData.job_title || jobTitle);

      setAnalysisData({
        session_id: fullData.session_id,
        resume_skills: fullData.resume_skills,
        required_skills: fullData.required_skills,
        skill_gaps: fullData.skill_gaps,
        reasoning_trace: fullData.reasoning_trace,
      });

      if (fullData.pathway) {
        setPathwayData(fullData.pathway);
        navigate("/roadmap");
      } else {
        navigate("/results");
      }
    } catch (err) {
      console.warn("Could not load stored session directly, falling back to analyzing:", err);
      setSessionId(sessionId);
      setJobTitle(jobTitle);
      navigate("/analyzing");
    } finally {
      setLoadingSessionId(null);
    }
  };

  return (
    <div className="min-h-screen site-warm-canvas text-[#09090b]">
      <Navbar />

      <main className="container mx-auto px-4 sm:px-6 py-10 max-w-5xl space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-6 sm:p-8 rounded-2xl border border-[#e7e2dc] bg-white shadow-sm">
          <div className="space-y-1">
            <h1 className="font-heading text-2xl sm:text-3xl font-bold tracking-tight text-[#09090b]">
              Saved study plans
            </h1>
            <p className="text-xs sm:text-sm text-[#57534e]">
              Reopen past analyses or delete plans you no longer need.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <Button
              onClick={() => navigate("/upload")}
              className="rounded-lg text-xs font-semibold gap-1.5 bg-[#09090b] text-white hover:bg-[#1c1917]"
            >
              <Plus className="w-3.5 h-3.5" />
              New scan
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={handleLogout}
              className="rounded-lg text-xs font-medium gap-1.5 border-[#e7e2dc] hover:text-[#dc2626] hover:bg-red-50"
            >
              <LogOut className="w-3.5 h-3.5" />
              Sign out
            </Button>
          </div>
        </div>

        {loading ? (
          <div className="py-20 text-center space-y-3">
            <Loader2 className="w-8 h-8 animate-spin text-[#ea580c] mx-auto" />
            <p className="text-sm font-medium text-[#57534e]">Loading your saved plans...</p>
          </div>
        ) : error ? (
          <div className="p-8 text-center rounded-2xl border border-red-200 bg-red-50 text-[#dc2626] space-y-3">
            <p className="font-semibold text-sm">{error}</p>
            <Button
              variant="outline"
              size="sm"
              onClick={() => navigate("/signin")}
              className="rounded-lg text-xs"
            >
              Sign in again
            </Button>
          </div>
        ) : roadmaps.length === 0 ? (
          <div className="p-12 text-center rounded-2xl border border-dashed border-[#e7e2dc] bg-white space-y-4">
            <div className="space-y-1">
              <h3 className="font-heading text-xl font-bold text-[#09090b]">No saved plans yet</h3>
              <p className="text-xs sm:text-sm text-[#57534e] max-w-md mx-auto">
                Upload your resume and a job description to generate your first study plan.
              </p>
            </div>
            <Button
              onClick={() => navigate("/upload")}
              className="rounded-xl px-6 h-10 text-xs font-semibold bg-[#09090b] text-white hover:bg-[#1c1917]"
            >
              Analyze my resume
            </Button>
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {roadmaps.map((rm) => {
              const isLoading = loadingSessionId === rm.session_id;
              const isDeleting = deletingSessionId === rm.session_id;

              return (
                <div
                  key={rm.session_id}
                  className="p-6 rounded-2xl border border-[#e7e2dc] bg-white hover:border-[#09090b]/25 transition-colors flex flex-col justify-between space-y-5"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between text-xs text-[#57534e]">
                      <span className="flex items-center gap-1.5">
                        <Calendar className="w-3.5 h-3.5" />
                        {new Date(rm.created_at).toLocaleDateString()}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleDelete(rm.session_id)}
                        disabled={isDeleting}
                        className="p-1.5 rounded-lg text-[#57534e] hover:text-[#dc2626] hover:bg-red-50 transition-colors"
                        title="Delete saved plan"
                        aria-label="Delete saved plan"
                      >
                        {isDeleting ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        ) : (
                          <Trash2 className="w-3.5 h-3.5" />
                        )}
                      </button>
                    </div>

                    <h3 className="font-heading text-lg font-semibold text-[#09090b] line-clamp-2 leading-snug">
                      {rm.job_title || "Untitled Role"}
                    </h3>
                  </div>

                  <Button
                    onClick={() => viewRoadmap(rm.session_id, rm.job_title)}
                    disabled={isLoading || isDeleting}
                    className="w-full rounded-xl text-xs font-semibold gap-2 bg-[#f5f2ee] hover:bg-[#09090b] hover:text-white text-[#09090b] transition-colors"
                  >
                    {isLoading ? (
                      <>
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        Loading...
                      </>
                    ) : (
                      <>
                        Open study plan
                        <ArrowRight className="w-3.5 h-3.5" />
                      </>
                    )}
                  </Button>
                </div>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}

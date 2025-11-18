// src/hooks/useJobPoll.tsx
import { useEffect, useRef, useState } from "react";
import { apiClient } from "@/lib/api";

type JobStatus = {
  id: string;
  status: "pending" | "processing" | "completed" | "failed";
  progress: number; // 0-100
  resultUrl?: string;
  error?: string;
};

type UseJobPollOptions = {
  jobId: string | null;
  pollInterval?: number; // ms
  onComplete?: (resultUrl: string) => void;
  onError?: (error: string) => void;
};

export function useJobPoll({
  jobId,
  pollInterval = 1500,
  onComplete,
  onError,
}: UseJobPollOptions) {
  const [jobStatus, setJobStatus] = useState<JobStatus | null>(null);
  const [isPolling, setIsPolling] = useState(false);

  // Keep latest callbacks in refs so effect doesn't depend on them
  const callbacksRef = useRef<{ onComplete?: (r: string) => void; onError?: (e: string) => void }>({
    onComplete,
    onError,
  });
  useEffect(() => {
    callbacksRef.current.onComplete = onComplete;
    callbacksRef.current.onError = onError;
  }, [onComplete, onError]);

  // track interval id and consecutive errors
  const intervalRef = useRef<number | null>(null);
  const consecutiveErrorsRef = useRef(0);
  const stoppedRef = useRef(false); // to guard against race conditions

  useEffect(() => {
    // cleanup any previous poller when jobId changes
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
    consecutiveErrorsRef.current = 0;
    stoppedRef.current = false;

    if (!jobId) {
      setJobStatus(null);
      setIsPolling(false);
      return;
    }

    const isMock = jobId === "fake" || jobId.startsWith("mock-");
    // --- Mock mode (dev) ---
    if (isMock) {
      setIsPolling(true);
      let progress = 0;
      const id = window.setInterval(() => {
        if (stoppedRef.current) {
          clearInterval(id);
          return;
        }
        progress += 10;
        if (progress >= 100) {
          const mockResult: JobStatus = {
            id: jobId,
            status: "completed",
            progress: 100,
            resultUrl: "/assets/samples/sample-1.mp4",
          };
          setJobStatus(mockResult);
          setIsPolling(false);
          callbacksRef.current.onComplete?.(mockResult.resultUrl!);
          clearInterval(id);
        } else {
          setJobStatus({ id: jobId, status: "processing", progress });
        }
      }, 400);
      intervalRef.current = id;
      return () => {
        stoppedRef.current = true;
        clearInterval(id);
        intervalRef.current = null;
        setIsPolling(false);
      };
    }

    // --- Real polling ---
    setIsPolling(true);

    const fetchStatus = async () => {
      // Guard: stop if already stopped
      if (stoppedRef.current) {
        if (intervalRef.current) {
          clearInterval(intervalRef.current);
          intervalRef.current = null;
        }
        return;
      }

      try {
        const res = await apiClient.get<JobStatus>(`/api/status/${jobId}`);
        const data = res.data;
        
        // Guard: stop if jobId changed during request
        if (stoppedRef.current) return;
        
        // update UI
        setJobStatus(data);
        consecutiveErrorsRef.current = 0; // reset on success

        // Stop polling immediately on terminal states
        if (data.status === "completed" || data.status === "failed") {
          if (intervalRef.current) {
            clearInterval(intervalRef.current);
            intervalRef.current = null;
          }
          setIsPolling(false);
          stoppedRef.current = true;
          
          if (data.status === "completed") {
            callbacksRef.current.onComplete?.(data.resultUrl ?? "");
          } else {
            callbacksRef.current.onError?.(data.error ?? "Render failed");
          }
          return; // Early return to prevent further polling
        }
      } catch (err: any) {
        // Guard: stop if already stopped
        if (stoppedRef.current) return;
        
        console.error("Polling error:", err);
        consecutiveErrorsRef.current += 1;

        // after a few consecutive errors, stop and notify
        if (consecutiveErrorsRef.current >= 4) {
          if (intervalRef.current) {
            clearInterval(intervalRef.current);
            intervalRef.current = null;
          }
          setIsPolling(false);
          stoppedRef.current = true;
          const msg = err?.response?.data?.error || err?.message || "Failed to poll job status";
          callbacksRef.current.onError?.(msg);
        }
      }
    };

    // initial immediate fetch
    fetchStatus();

    // set periodic poll
    const id = window.setInterval(fetchStatus, pollInterval);
    intervalRef.current = id;

    // cleanup on unmount / jobId change
    return () => {
      stoppedRef.current = true;
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
      setIsPolling(false);
    };
    // Only re-run when jobId or pollInterval changes (callbacks are refs)
  }, [jobId, pollInterval]);

  return { jobStatus, isPolling };
}

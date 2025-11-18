// src/hooks/useJobPoll.tsx
import { useEffect, useRef, useState, useCallback } from "react";
import { apiClient } from "@/lib/api";
import type { AxiosError } from "axios";

type JobStatus = {
  id: string;
  status: "pending" | "processing" | "completed" | "failed";
  progress: number;
  resultUrl?: string;
  error?: string;
  message?: string;
  createdAt?: string;
  updatedAt?: string;
};

type UseJobPollOptions = {
  jobId: string | null;
  pollInterval?: number;
  maxRetries?: number;
  onComplete?: (resultUrl: string) => void;
  onError?: (error: string) => void;
  onStatusChange?: (status: JobStatus) => void;
};

export function useJobPoll({
  jobId,
  pollInterval = 2000,
  maxRetries = 5,
  onComplete,
  onError,
  onStatusChange,
}: UseJobPollOptions) {
  const [jobStatus, setJobStatus] = useState<JobStatus | null>(null);
  const [isPolling, setIsPolling] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  // Refs for cleanup and state tracking
  const callbacksRef = useRef({ onComplete, onError, onStatusChange });
  const intervalRef = useRef<number | null>(null);
  const consecutiveErrorsRef = useRef(0);
  const isMounted = useRef(true);
  const stoppedRef = useRef(false);

  // Update callbacks when they change
  useEffect(() => {
    callbacksRef.current = { onComplete, onError, onStatusChange };
  }, [onComplete, onError, onStatusChange]);

  const fetchStatus = useCallback(async () => {
    if (!jobId || !isMounted.current || stoppedRef.current) return;

    try {
      const { data } = await apiClient.get<JobStatus>(`/api/status/${jobId}`, {
        params: { _: Date.now() },
        timeout: 10000,
      });

      if (!isMounted.current) return;

      // Reset error state on successful fetch
      consecutiveErrorsRef.current = 0;
      setError(null);

      setJobStatus(prev => {
        if (JSON.stringify(prev) !== JSON.stringify(data)) {
          callbacksRef.current.onStatusChange?.(data);
          return data;
        }
        return prev;
      });

      // Handle terminal states
      if (data.status === 'completed' || data.status === 'failed') {
        if (intervalRef.current) {
          clearInterval(intervalRef.current);
          intervalRef.current = null;
        }
        setIsPolling(false);
        stoppedRef.current = true;

        if (data.status === 'completed' && data.resultUrl) {
          callbacksRef.current.onComplete?.(data.resultUrl);
        } else if (data.status === 'failed') {
          callbacksRef.current.onError?.(data.error || 'Job failed');
        }
      }
    } catch (err) {
      if (!isMounted.current) return;

      const error = err as AxiosError<{ error?: string }>;
      const errorMessage = error.response?.data?.error || error.message || 'Failed to fetch job status';
      
      console.error('Job status fetch error:', {
        error: errorMessage,
        status: error.response?.status,
        jobId,
      });

      consecutiveErrorsRef.current += 1;
      setError(errorMessage);

      if (consecutiveErrorsRef.current >= maxRetries) {
        if (intervalRef.current) {
          clearInterval(intervalRef.current);
          intervalRef.current = null;
        }
        setIsPolling(false);
        stoppedRef.current = true;
        callbacksRef.current.onError?.(`Failed after ${maxRetries} attempts: ${errorMessage}`);
      }
    }
  }, [jobId, maxRetries]);

  // Effect to handle polling
  useEffect(() => {
    isMounted.current = true;
    
    // Cleanup any existing interval
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }

    // Reset error state
    consecutiveErrorsRef.current = 0;
    setError(null);
    stoppedRef.current = false;

    if (!jobId) {
      setJobStatus(null);
      setIsPolling(false);
      return;
    }

    // Initial fetch
    setIsPolling(true);
    fetchStatus().catch(console.error);

    // Set up polling
    intervalRef.current = window.setInterval(fetchStatus, pollInterval);

    // Cleanup
    return () => {
      isMounted.current = false;
      stoppedRef.current = true;
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    };
  }, [jobId, pollInterval, fetchStatus]);

  // Manual refresh
  const refresh = useCallback(() => {
    if (jobId) {
      return fetchStatus();
    }
    return Promise.resolve();
  }, [jobId, fetchStatus]);

  return {
    jobStatus,
    isPolling,
    error,
    refresh,
    isPending: jobStatus?.status === 'pending',
    isProcessing: jobStatus?.status === 'processing',
    isCompleted: jobStatus?.status === 'completed',
    isFailed: jobStatus?.status === 'failed',
  };
}

import { useState, useEffect, useCallback, useRef } from 'react';
import type { AxiosError } from 'axios';

/**
 * useApi - Generic hook for async API calls with loading, error, and data state.
 *
 * Usage:
 *   const { data, error, loading, refetch } = useApi(() => apiFn(args), [args]);
 *
 * @param fetcher - () => Promise<T>
 * @param deps - dependency array (like useEffect)
 * @param options - { skip?: boolean }
 */
export function useApi<T>(
  fetcher: () => Promise<T>,
  deps: any[] = [],
  options?: { skip?: boolean }
) {
  const [data, setData] = useState<T | undefined>(undefined);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const skip = options?.skip ?? false;
  const isMounted = useRef(true);

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await fetcher();
      if (isMounted.current) {
        setData(result);
      }
    } catch (err: any) {
      let message = 'Unknown error';
      if (err && typeof err === 'object') {
        if ('isAxiosError' in err && err.isAxiosError) {
          const axiosErr = err as AxiosError;
          if (axiosErr.response && axiosErr.response.data) {
            if (typeof axiosErr.response.data === 'string') {
              message = axiosErr.response.data;
            } else if ('detail' in axiosErr.response.data) {
              message = (axiosErr.response.data as any).detail;
            } else {
              message = JSON.stringify(axiosErr.response.data);
            }
          } else if (axiosErr.message) {
            message = axiosErr.message;
          }
        } else if ('message' in err) {
          message = err.message;
        }
      }
      if (isMounted.current) {
        setError(message);
      }
    } finally {
      if (isMounted.current) {
        setLoading(false);
      }
    }
  }, deps); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    isMounted.current = true;
    if (!skip) {
      fetchData();
    }
    return () => {
      isMounted.current = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  const refetch = useCallback(() => {
    if (!skip) {
      fetchData();
    }
  }, [fetchData, skip]);

  return { data, error, loading, refetch };
}

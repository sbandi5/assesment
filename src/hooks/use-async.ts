"use client";

import { useCallback, useEffect, useRef, useState } from "react";

export function useAsync<T, TArgs extends unknown[]>(action: (...args: TArgs) => Promise<T>) {
  const [state, setState] = useState<{
    data?: T;
    error?: unknown;
    loading: boolean;
  }>({ loading: false });
  const actionRef = useRef(action);
  useEffect(() => {
    actionRef.current = action;
  }, [action]);
  const execute = useCallback(async (...args: TArgs) => {
    setState({ loading: true });
    try {
      const data = await actionRef.current(...args);
      setState({ data, loading: false });
      return data;
    } catch (error) {
      setState({ error, loading: false });
      throw error;
    }
  }, []);
  return { ...state, execute };
}

export function useInfiniteScroll(onIntersect: () => void, options: IntersectionObserverInit = {}) {
  const targetRef = useRef<HTMLElement | null>(null);
  const callbackRef = useRef(onIntersect);
  useEffect(() => {
    callbackRef.current = onIntersect;
  }, [onIntersect]);
  useEffect(() => {
    const target = targetRef.current;
    if (!target) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) callbackRef.current();
    }, options);
    observer.observe(target);
    return () => observer.disconnect();
  }, [options]);
  return targetRef;
}

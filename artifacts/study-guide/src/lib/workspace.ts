import { useQueryClient } from "@tanstack/react-query";
import { getGetWorkspaceQueryKey, useGetWorkspace } from "@workspace/api-client-react";
import type { Source, StudyItem } from "@workspace/api-client-react";

export type { Source, StudyItem };

export function useWorkspace() {
  return useGetWorkspace({ query: { queryKey: getGetWorkspaceQueryKey() } });
}

export function useInvalidateWorkspace() {
  const qc = useQueryClient();
  return () => qc.invalidateQueries({ queryKey: getGetWorkspaceQueryKey() });
}

export function errorMessage(err: unknown, fallback = "Something went wrong.") {
  if (!err) return fallback;
  const e = err as { data?: { error?: string; message?: string }; message?: string };
  return e.data?.error || e.data?.message || e.message || fallback;
}

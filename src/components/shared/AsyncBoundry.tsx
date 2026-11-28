import React from "react";
import { AsyncState } from "@/types/tenant";
import { Button } from "@/components/ui/button";

interface AsyncBoundryProps<T> {
  state: AsyncState<T>;
  onRetry?: () => void;
  children: (data: T) => React.ReactNode;
}

export function AsyncBoundry<T>({
  state,
  onRetry,
  children,
}: AsyncBoundryProps<T>) {
  switch (state.status) {
    case "idle":
      return (
        <div className="p-6 text-sm text-muted-foreground border border-dashed border-border rounded-lg">
          Initializing Workspace Data.....
        </div>
      );
    case "loading":
      return (
        <div className="space-y-3 p-6 border border-border rounded-lg animate-pulse">
          <div className="h-4 bg-muted rounded w-1/3" />
          <div className="h-10 bg-muted-60 rounded w-full" />
          <div className="h-10 bg-muted-60 rounded w-full" />
        </div>
      );
    case "error":
      return (
        <div className="p-4 bg-destructive/10 border border-destructive/30 rounded-lg flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-destructive">
              Failed to load data
            </p>
            <p className="text-sx text-muted-foreground mt-0.5">
              {state.error}
            </p>
          </div>
          {state.retryable && onRetry && (
            <Button variant="outline" size="sm" onClick={onRetry}>
              Retry
            </Button>
          )}
        </div>
      );
    case "success":
      return <>{children(state.data)}</>;
  }
}

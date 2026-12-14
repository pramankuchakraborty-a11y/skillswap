import type { ReactNode } from "react";

type ErrorBoundaryProps = { children: ReactNode };

export default function ErrorBoundary({ children }: ErrorBoundaryProps) {
  return <>{children}</>;
}

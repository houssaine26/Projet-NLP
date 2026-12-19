import type { ReactNode } from "react";

interface EmptyStateProps {
  title: string;
  text: string;
  action?: ReactNode;
}

/** État vide ou d'erreur : typographique, sous un filet d'encre. */
export function EmptyState({ title, text, action }: EmptyStateProps) {
  return (
    <div className="border-t-2 border-line-strong py-20 text-center">
      <h2 className="headline headline-xl text-[2.25rem] leading-tight">{title}</h2>
      <p className="mx-auto mt-3 max-w-md text-[15px] text-fg-muted">{text}</p>
      {action && <div className="mt-8 flex justify-center">{action}</div>}
    </div>
  );
}

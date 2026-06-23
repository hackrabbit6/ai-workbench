import { PropsWithChildren } from "react";

type PanelProps = PropsWithChildren<{
  title: string;
  eyebrow?: string;
}>;

export function Panel({ title, eyebrow, children }: PanelProps) {
  return (
    <section className="panel">
      <div className="panel-header">
        {eyebrow ? <span className="eyebrow">{eyebrow}</span> : null}
        <h2>{title}</h2>
      </div>
      {children}
    </section>
  );
}

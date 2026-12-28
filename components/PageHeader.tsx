type PageHeaderProps = {
  title: string;
  lead?: React.ReactNode;
  /** Shown under the lead, e.g. the status key. */
  children?: React.ReactNode;
};

export function PageHeader({ title, lead, children }: PageHeaderProps) {
  return (
    <header className="mb-10">
      <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">{title}</h1>
      {lead ? <p className="mt-4 text-lg text-muted">{lead}</p> : null}
      {children}
    </header>
  );
}

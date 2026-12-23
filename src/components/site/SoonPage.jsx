import PageHeader from "./PageHeader";
import EmptyState from "./EmptyState";

export default function SoonPage({ eyebrow, title, description, emptyTitle, emptyText, action }) {
  return (
    <div className="container-page py-12">
      <PageHeader eyebrow={eyebrow} title={title} description={description} />
      <EmptyState className="mt-10" title={emptyTitle} description={emptyText}>
        {action}
      </EmptyState>
    </div>
  );
}
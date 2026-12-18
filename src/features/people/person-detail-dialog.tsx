import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Spinner } from "@/components/ui/spinner";
import { ErrorState } from "@/components/ui/states";
import { PersonSummaryCard } from "@/components/common/summary-cards";
import { usePerson } from "@/hooks/use-people";
import { Button } from "@/components/ui/button";
import type { Person } from "@/types/domain";

/**
 * Person details fetched fresh from the backend by id (get_person). Opened
 * from any list row or picker. `onEdit`/`onDelete` hand the full record back
 * to the page, which owns the edit drawer and the delete confirmation — so
 * only one overlay is open at a time.
 */
export function PersonDetailDialog({
  personId,
  onOpenChange,
  onEdit,
  onDelete,
}: {
  personId: number | null;
  onOpenChange: (open: boolean) => void;
  onEdit?: (person: Person) => void;
  onDelete?: (person: Person) => void;
}) {
  const { data, isPending, error, refetch } = usePerson(personId);

  return (
    <Dialog open={personId !== null} onOpenChange={onOpenChange}>
      <DialogContent
        title={data?.name ? `مشخصات «${data.name}»` : "مشخصات شخص"}
        description={personId !== null ? `شناسه شخص: ${personId}` : undefined}
        size="sm"
        footer={
          data && (onEdit || onDelete) ? (
            <div className="flex items-center justify-start gap-2">
              {onEdit && (
                <Button variant="secondary" size="sm" onClick={() => onEdit(data)}>
                  ویرایش
                </Button>
              )}
              {onDelete && (
                <Button variant="ghost" size="sm" className="text-danger hover:bg-danger-soft" onClick={() => onDelete(data)}>
                  حذف شخص
                </Button>
              )}
            </div>
          ) : undefined
        }
      >
        {isPending && (
          <div className="flex justify-center py-8">
            <Spinner size={22} />
          </div>
        )}
        {error && <ErrorState message={error.message} onRetry={() => refetch()} />}
        {data && <PersonSummaryCard person={data} />}
      </DialogContent>
    </Dialog>
  );
}

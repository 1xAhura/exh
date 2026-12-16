import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Spinner } from "@/components/ui/spinner";
import { ErrorState } from "@/components/ui/states";
import { PersonSummaryCard } from "@/components/common/summary-cards";
import { usePerson } from "@/hooks/use-people";

/**
 * Person details fetched fresh from the backend by id (get_person). Opened
 * from any list row or picker.
 */
export function PersonDetailDialog({
  personId,
  onOpenChange,
}: {
  personId: number | null;
  onOpenChange: (open: boolean) => void;
}) {
  const { data, isPending, error, refetch } = usePerson(personId);

  return (
    <Dialog open={personId !== null} onOpenChange={onOpenChange}>
      <DialogContent
        title={data?.name ? `مشخصات «${data.name}»` : "مشخصات شخص"}
        description={personId !== null ? `شناسه شخص: ${personId}` : undefined}
        size="sm"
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

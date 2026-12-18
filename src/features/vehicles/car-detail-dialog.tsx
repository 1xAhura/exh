import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Spinner } from "@/components/ui/spinner";
import { ErrorState } from "@/components/ui/states";
import { CarSummaryCard } from "@/components/common/summary-cards";
import { Button } from "@/components/ui/button";
import { useCar } from "@/hooks/use-cars";
import type { Car } from "@/types/domain";

/**
 * Car details fetched fresh from the backend by id (get_car). `onEdit`/
 * `onDelete` hand the full record back to the page, which owns the edit
 * drawer and the delete confirmation — so only one overlay is open at a time.
 */
export function CarDetailDialog({
  carId,
  onOpenChange,
  onEdit,
  onDelete,
}: {
  carId: number | null;
  onOpenChange: (open: boolean) => void;
  onEdit?: (car: Car) => void;
  onDelete?: (car: Car) => void;
}) {
  const { data, isPending, error, refetch } = useCar(carId);

  return (
    <Dialog open={carId !== null} onOpenChange={onOpenChange}>
      <DialogContent
        title={data?.vehicle_type ? `مشخصات «${data.vehicle_type}»` : "مشخصات خودرو"}
        description={carId !== null ? `شناسه خودرو: ${carId}` : undefined}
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
                  حذف خودرو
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
        {data && <CarSummaryCard car={data} />}
      </DialogContent>
    </Dialog>
  );
}

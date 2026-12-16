import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Spinner } from "@/components/ui/spinner";
import { ErrorState } from "@/components/ui/states";
import { CarSummaryCard } from "@/components/common/summary-cards";
import { useCar } from "@/hooks/use-cars";

/** Car details fetched fresh from the backend by id (get_car). */
export function CarDetailDialog({
  carId,
  onOpenChange,
}: {
  carId: number | null;
  onOpenChange: (open: boolean) => void;
}) {
  const { data, isPending, error, refetch } = useCar(carId);

  return (
    <Dialog open={carId !== null} onOpenChange={onOpenChange}>
      <DialogContent
        title={data?.vehicle_type ? `مشخصات «${data.vehicle_type}»` : "مشخصات خودرو"}
        description={carId !== null ? `شناسه خودرو: ${carId}` : undefined}
        size="sm"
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

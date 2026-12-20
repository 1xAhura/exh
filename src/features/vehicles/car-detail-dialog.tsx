import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Spinner } from "@/components/ui/spinner";
import { ErrorState } from "@/components/ui/states";
import { CarSummaryCard } from "@/components/common/summary-cards";
import { INVENTORY_STATUS_LABELS, OWNERSHIP_LABELS } from "@/components/common/domain-badges";
import { Button } from "@/components/ui/button";
import { useCar, useUpdateCarInventoryStatus, useUpdateCarOwnership } from "@/hooks/use-cars";
import { cn } from "@/utils/cn";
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
  /** Dedicated update commands for ownership / inventory status (lib.rs). */
  const updateOwnership = useUpdateCarOwnership();
  const updateStatus = useUpdateCarInventoryStatus();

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
        {data && (
          <>
            <CarSummaryCard car={data} />
            <div className="mt-3 space-y-2">
              <div className="grid grid-cols-2 gap-2">
                {(["Owned", "Consigned"] as const).map((o) => (
                  <button
                    key={o}
                    type="button"
                    disabled={updateOwnership.isPending}
                    onClick={() => {
                      if (data.ownership !== o) updateOwnership.mutate({ id: data.id, carOwnership: o });
                    }}
                    className={cn(
                      "rounded-lg border px-3 py-1.5 text-[13px] font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-70",
                      data.ownership === o
                        ? "border-brand bg-brand-soft text-brand-on-soft"
                        : "border-line text-ink-2 hover:border-ink-3/50",
                    )}
                  >
                    {OWNERSHIP_LABELS[o]}
                  </button>
                ))}
              </div>
              <div className="grid grid-cols-2 gap-2">
                {(["InStock", "Sold"] as const).map((s) => (
                  <button
                    key={s}
                    type="button"
                    disabled={updateStatus.isPending}
                    onClick={() => {
                      if (data.inventory_status !== s) updateStatus.mutate({ id: data.id, inventoryStatus: s });
                    }}
                    className={cn(
                      "rounded-lg border px-3 py-1.5 text-[13px] font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-70",
                      data.inventory_status === s
                        ? "border-brand bg-brand-soft text-brand-on-soft"
                        : "border-line text-ink-2 hover:border-ink-3/50",
                    )}
                  >
                    {INVENTORY_STATUS_LABELS[s]}
                  </button>
                ))}
              </div>
              <p className="text-xs leading-5 text-ink-3">
                با انتخاب هر گزینه، مقدار مستقیماً در هسته برنامه ذخیره می‌شود؛ گزینه فعال وضعیت فعلی خودرو است.
              </p>
            </div>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}

/**
 * Contract creation workflow.
 *
 * The backend requires referenced records to exist first, so saving a contract
 * is an ordered sequence of REAL commands:
 *   1. create_person (seller)   — or verify the existing id with get_person
 *   2. create_person (buyer)    — same
 *   3. create_car               — or verify with get_car
 *   4. create_payment (per draft, in order)
 *   5. create_contract (with payment ids)
 *
 * Progress is reported step-by-step. If a step fails, the workflow stops and
 * reports which records were already created — the backend has no delete or
 * rollback, so partial results are surfaced honestly instead of hidden.
 */

import * as React from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "@/components/ui/toaster";
import { carService, contractService, personService, paymentService, toUserMessage } from "@/services/tauri";
import {
  carFormToCreateCar,
  carFromCreation,
} from "@/features/vehicles/types/car.types";
import {
  personFormToCreatePerson,
  personFromCreation,
} from "@/features/people/types/person.types";
import {
  draftToCreatePayment,
  paymentRecordFromCreation,
} from "@/features/payments/utils/payment-mapping";
import {
  contractFormToCreateContract,
  contractFromCreation,
} from "@/features/contracts/types/contract.types";
import type { ContractFormValues } from "@/features/contracts/schemas/contract-form.schema";
import { useDirectoryStore } from "@/stores/directory.store";
import { formatCount } from "@/lib/formatters/money";

export interface CreatedRecordRef {
  kind: "person" | "car" | "payment";
  id: number;
  label: string;
}

export interface CreationProgress {
  stepIndex: number;
  stepLabel: string;
  createdRecords: CreatedRecordRef[];
}

export interface CreateContractWorkflowResult {
  mutate: (values: ContractFormValues) => void;
  isPending: boolean;
  progress: CreationProgress | null;
  createdRecords: CreatedRecordRef[];
  resetProgress: () => void;
}

export function useCreateContractWorkflow(options: {
  onDone: (contractId: number) => void;
}): CreateContractWorkflowResult {
  const queryClient = useQueryClient();
  const upsertPerson = useDirectoryStore((s) => s.upsertPerson);
  const upsertCar = useDirectoryStore((s) => s.upsertCar);
  const upsertPayment = useDirectoryStore((s) => s.upsertPayment);
  const upsertContract = useDirectoryStore((s) => s.upsertContract);

  const [progress, setProgress] = React.useState<CreationProgress | null>(null);

  const mutation = useMutation<number, unknown, ContractFormValues>({
    mutationFn: async (values) => {
      const createdRecords: CreatedRecordRef[] = [];
      const record = (ref: CreatedRecordRef) => {
        createdRecords.push(ref);
        setProgress((current) =>
          current ? { ...current, createdRecords: [...createdRecords] } : current,
        );
      };

      /* Step 1: seller */
      let sellerId: number | undefined;
      const sellerSteps: Array<{ label: string; run: () => Promise<void> }> = [];
      if (values.sellerSource === "new") {
        sellerSteps.push({
          label: "ثبت فروشنده",
          run: async () => {
            const payload = personFormToCreatePerson(values.sellerNew);
            sellerId = await personService.createPerson(payload);
            upsertPerson(personFromCreation(sellerId, payload));
            record({ kind: "person", id: sellerId, label: "فروشنده" });
          },
        });
      } else {
        sellerSteps.push({
          label: "بررسی فروشندهٔ موجود",
          run: async () => {
            const person = await personService.fetchPerson(
              values.sellerExistingId as number,
            );
            sellerId = person.id;
            upsertPerson(person);
          },
        });
      }

      /* Step 2: buyer */
      let buyerId: number | undefined;
      if (values.buyerSource === "new") {
        sellerSteps.push({
          label: "ثبت خریدار",
          run: async () => {
            const payload = personFormToCreatePerson(values.buyerNew);
            buyerId = await personService.createPerson(payload);
            upsertPerson(personFromCreation(buyerId, payload));
            record({ kind: "person", id: buyerId, label: "خریدار" });
          },
        });
      } else {
        sellerSteps.push({
          label: "بررسی خریدارِ موجود",
          run: async () => {
            const person = await personService.fetchPerson(
              values.buyerExistingId as number,
            );
            buyerId = person.id;
            upsertPerson(person);
          },
        });
      }

      /* Step 3: vehicle */
      let carId: number | undefined;
      if (values.carSource === "new") {
        sellerSteps.push({
          label: "ثبت وسیله نقلیه",
          run: async () => {
            const payload = carFormToCreateCar(values.carNew);
            carId = await carService.createCar(payload);
            upsertCar(carFromCreation(carId, payload));
            record({ kind: "car", id: carId, label: "وسیله نقلیه" });
          },
        });
      } else {
        sellerSteps.push({
          label: "بررسی وسیلهٔ نقلیهٔ موجود",
          run: async () => {
            const car = await carService.fetchCar(values.carExistingId as number);
            carId = car.id;
            upsertCar(car);
          },
        });
      }

      /* Step 4: payments (in collection order) */
      const paymentIds: number[] = [];
      const paymentSteps = values.payments.map((draft, index) => ({
        label: `ثبت پرداخت ${formatCount(index + 1)}`,
        run: async () => {
          const payload = draftToCreatePayment(draft);
          const paymentId = await paymentService.createPayment(payload);
          paymentIds.push(paymentId);
          upsertPayment(paymentRecordFromCreation(paymentId, payload));
          record({ kind: "payment", id: paymentId, label: "پرداخت" });
        },
      }));

      /* Step 5: contract */
      let contractId: number | undefined;
      const contractStep = {
        label: "ثبت قرارداد",
        run: async () => {
          const payload = contractFormToCreateContract(
            values,
            { sellerId: sellerId as number, buyerId: buyerId as number, carId: carId as number },
            paymentIds,
          );
          contractId = await contractService.createContract(payload);
          upsertContract(contractFromCreation(contractId, payload));
        },
      };

      const steps = [...sellerSteps, ...paymentSteps, contractStep];

      let index = 0;
      for (const step of steps) {
        setProgress({
          stepIndex: index,
          stepLabel: step.label,
          createdRecords: [...createdRecords],
        });
        await step.run();
        index += 1;
      }

      return contractId as number;
    },
    onSuccess: (contractId) => {
      setProgress(null);
      toast.success(`قرارداد با شناسه ${formatCount(contractId)} ثبت شد.`);
      queryClient.invalidateQueries({ queryKey: ["contracts"] });
      options.onDone(contractId);
    },
    onError: (error) => {
      // Progress (and thus the created ids) intentionally kept visible.
      console.error("create_contract workflow failed:", error);
      toast.error(toUserMessage(error), {
        description:
          "رکوردهای پیش از خطا ممکن است در سامانه ثبت شده باشند؛ فهرست شناسه‌های ساخته‌شده در پنل کنار فرم نمایش داده می‌شود. حذف خودکار توسط بک‌اند پشتیبانی نمی‌شود.",
      });
    },
  });

  return {
    mutate: (values) => mutation.mutate(values),
    isPending: mutation.isPending,
    progress,
    createdRecords: progress?.createdRecords ?? [],
    resetProgress: () => setProgress(null),
  };
}

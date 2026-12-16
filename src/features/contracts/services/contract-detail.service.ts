/**
 * Assemble the full contract detail bundle using only real backend commands.
 *
 * Person/car reads use Promise.allSettled so one broken reference does not
 * hide the rest of the contract; failures are reported through `missingRefs`.
 * Fetched people/cars are written into the directory cache (real records).
 */

import { carService, contractService, personService } from "@/services/tauri";
import { useDirectoryStore } from "@/stores/directory.store";
import type { ContractDetailBundle, ContractPaymentRef } from "../types/contract.types";

export async function assembleContractDetail(id: number): Promise<ContractDetailBundle> {
  const contract = await contractService.fetchContract(id);

  const [sellerResult, buyerResult, carResult] = await Promise.allSettled([
    personService.fetchPerson(contract.seller_id),
    personService.fetchPerson(contract.buyer_id),
    carService.fetchCar(contract.car_id),
  ]);

  const missingRefs: ContractDetailBundle["missingRefs"] = [];
  let seller = null;
  let buyer = null;
  let car = null;

  if (sellerResult.status === "fulfilled") {
    seller = sellerResult.value;
    useDirectoryStore.getState().upsertPerson(seller);
  } else {
    missingRefs.push({ role: "seller", id: contract.seller_id });
  }
  if (buyerResult.status === "fulfilled") {
    buyer = buyerResult.value;
    useDirectoryStore.getState().upsertPerson(buyer);
  } else {
    missingRefs.push({ role: "buyer", id: contract.buyer_id });
  }
  if (carResult.status === "fulfilled") {
    car = carResult.value;
    useDirectoryStore.getState().upsertCar(car);
  } else {
    missingRefs.push({ role: "car", id: contract.car_id });
  }

  const directory = useDirectoryStore.getState();
  const payments: ContractPaymentRef[] = contract.payments.map((paymentId) => ({
    id: paymentId,
    payment: directory.payments[paymentId] ?? null,
  }));

  return { contract, buyer, seller, car, payments, missingRefs };
}

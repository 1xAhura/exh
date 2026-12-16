/**
 * PREVIEW-ONLY sample data — never used inside the real Tauri desktop app.
 *
 * This module exists solely so the UI can be reviewed in a plain browser
 * (`npm run dev`, then open http://localhost:1420/?preview=1). Every screen
 * shows a persistent "پیش‌نمایش" banner while it is active, and the data is
 * synthetic, in-memory, and resets on reload. Production builds tree-shake it
 * away because `commands.ts` guards the dynamic import behind
 * `import.meta.env.DEV`.
 */

import type {
  Car,
  Contract,
  ContractSummary,
  Payment,
  Person,
} from "@/services/tauri/types";

export const SAMPLE_PEOPLE: Person[] = [
  {
    id: 1,
    name: "علی رضایی",
    father_name: "محمد",
    national_id: "0079234589",
    place_of_issue: "تهران",
    address: "تهران، خیابان ولیعصر، کوچه یاس، پلاک ۱۲",
    phone_number: "09121234567",
  },
  {
    id: 2,
    name: "حسین کاظمی",
    father_name: "رضا",
    national_id: "4589123467",
    place_of_issue: "کرج",
    address: "کرج، عظیمیه، بلوار مهران، پلاک ۴۵",
    phone_number: "09351234567",
  },
  {
    id: 3,
    name: "مریم اسدی",
    father_name: "علی‌اکبر",
    national_id: "1234567890",
    place_of_issue: "اصفهان",
    address: "اصفهان، خیابان چهارباغ بالا، پلاک ۸۹",
    phone_number: "09191234567",
  },
  {
    id: 4,
    name: "نرگس محمدی",
    father_name: "جواد",
    national_id: "9876543210",
    place_of_issue: "شیراز",
    address: "شیراز، بلوار زند، ساختمان نگین",
    phone_number: "09171234567",
  },
];

export const SAMPLE_CARS: Car[] = [
  {
    id: 1,
    vehicle_type: "پژو ۲۰۷ اتوماتیک",
    police_registration_number: "۶۳-۲۹۹",
    engine_number: "B3742A8891",
    chassis_number: "IRFC741JJ82910247",
    production_year: "۱۴۰۲",
    color: "سفید صدفی",
    license_plate: "۱۲ ب ۴۵۶ - ایران ۲۲",
  },
  {
    id: 2,
    vehicle_type: "سمند LX",
    police_registration_number: "۱۲-۵۵۷",
    engine_number: "OJ55992134",
    chassis_number: "NISL45CMD0098321",
    production_year: "۱۴۰۰",
    color: "نقره‌ای",
    license_plate: "۶۴ ط ۱۲۳ - ایران ۱۱",
  },
  {
    id: 3,
    vehicle_type: "هیوندای النترا",
    police_registration_number: "۸۸-۳۰۱",
    engine_number: "G4NA4488120",
    chassis_number: "KMHLM41JD3A098822",
    production_year: "۱۳۹۹",
    color: "مشکی",
    license_plate: "۲۲ ک ۷۸۹ - ایران ۳۳",
  },
  {
    id: 4,
    vehicle_type: "کوییک R",
    police_registration_number: "۴۴-۹۱۲",
    engine_number: "M8R1120934",
    chassis_number: "MAPC991KX2S445110",
    production_year: "۱۴۰۳",
    color: "طوسی متالیک",
    license_plate: "۷۷ د ۲۳۴ - ایران ۵۵",
  },
];

export const SAMPLE_PAYMENTS: Payment[] = [
  {
    id: 1,
    amount: 350000000,
    method: "Cash",
    paid_at: "2025-11-02",
    status: "Completed",
  },
  {
    id: 2,
    amount: 450000000,
    method: {
      BankTransfer: {
        id: 0,
        source_iban: "IR820540102640021273113009",
        source_account_holder_name: "حسین کاظمی",
        destination_iban: "IR550621980000123456789001",
        destination_account_holder_name: "نمایش خودرو پارس",
        amount: 450000000,
        date: "2025-11-03",
      },
    },
    paid_at: "2025-11-03",
    status: "Completed",
  },
  {
    id: 3,
    amount: 300000000,
    method: {
      Check: {
        id: 0,
        amount: 300000000,
        payable_to: "علی رضایی",
        national_id: "0079234589",
        due_date: "2026-02-15",
      },
    },
    paid_at: null,
    status: "Pending",
  },
  {
    id: 4,
    amount: 620000000,
    method: { CarExchange: { car_id: 2 } },
    paid_at: "2025-12-01",
    status: "Completed",
  },
  {
    id: 5,
    amount: 180000000,
    method: {
      Check: {
        id: 0,
        amount: 180000000,
        payable_to: "مریم اسدی",
        national_id: "1234567890",
        due_date: "2026-01-10",
      },
    },
    paid_at: null,
    status: "Pending",
  },
  {
    id: 6,
    amount: 250000000,
    method: "Cash",
    paid_at: "2025-12-05",
    status: "Cancelled",
  },
];

export const SAMPLE_CONTRACTS: Contract[] = [
  {
    id: 1,
    buyer_id: 1,
    seller_id: 2,
    car_id: 1,
    contract_type: "Purchase",
    date: "2025-11-02",
    price: 800000000,
    payments: [1, 2, 3],
    status: "Unpaid",
    delivery_date: "2025-11-05",
    delivery_time: "10:30:00",
    withdrawal_penalty: 50000000,
    document_transfer_deadline_days: 15,
  },
  {
    id: 2,
    buyer_id: 3,
    seller_id: 4,
    car_id: 3,
    contract_type: "Sale",
    date: "2025-12-01",
    price: 920000000,
    payments: [4],
    status: "Paid",
    delivery_date: "2025-12-01",
    delivery_time: "16:00:00",
    withdrawal_penalty: null,
    document_transfer_deadline_days: 20,
  },
  {
    id: 3,
    buyer_id: 2,
    seller_id: 3,
    car_id: 4,
    contract_type: "Purchase",
    date: "2025-12-10",
    price: 430000000,
    payments: [5, 6],
    status: "Unpaid",
    delivery_date: null,
    delivery_time: null,
    withdrawal_penalty: 25000000,
    document_transfer_deadline_days: null,
  },
];

export function buildContractSummaries(
  contracts: Contract[],
  people: Person[],
  cars: Car[],
): ContractSummary[] {
  return contracts.map((contract) => {
    const seller = people.find((p) => p.id === contract.seller_id);
    const buyer = people.find((p) => p.id === contract.buyer_id);
    const car = cars.find((c) => c.id === contract.car_id);
    return {
      id: contract.id,
      seller_name: seller?.name ?? null,
      buyer_name: buyer?.name ?? null,
      vehicle_type: car?.vehicle_type ?? null,
      price: contract.price,
      status: contract.status,
      date: contract.date,
    };
  });
}

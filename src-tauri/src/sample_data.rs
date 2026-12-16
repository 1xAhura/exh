use chrono::NaiveDate;

use crate::{
    AppState, BankTransfer, Car, Contract, ContractStatus, ContractType, InstallmentCheck, Payment,
    PaymentMethod, PaymentStatus, Person,
};

fn date(year: i32, month: u32, day: u32) -> NaiveDate {
    NaiveDate::from_ymd_opt(year, month, day).unwrap()
}

// محاسبه ماه‌های بعدی برای سررسید چک‌ها
fn month_after(year: i32, month: u32, offset: u32) -> (i32, u32) {
    let total = year * 12 + month as i32 - 1 + offset as i32;

    (total / 12, (total % 12 + 1) as u32)
}

// پرداخت نقدی
fn cash(payment_id: u32, amount: u64, paid_at: NaiveDate) -> Payment {
    Payment {
        id: payment_id,
        amount,
        method: PaymentMethod::Cash,
        paid_at: Some(paid_at),
        status: PaymentStatus::Completed,
    }
}

// انتقال بانکی
fn bank_transfer(
    payment_id: u32,
    amount: u64,
    source_iban: &str,
    source_name: &str,
    destination_iban: &str,
    destination_name: &str,
    transfer_date: NaiveDate,
) -> Payment {
    Payment {
        id: payment_id,
        amount,
        method: PaymentMethod::BankTransfer(BankTransfer {
            id: payment_id + 10000,
            source_iban: source_iban.to_string(),
            source_account_holder_name: source_name.to_string(),
            destination_iban: destination_iban.to_string(),
            destination_account_holder_name: destination_name.to_string(),
            amount,
            date: transfer_date,
        }),
        paid_at: Some(transfer_date),
        status: PaymentStatus::Completed,
    }
}

// یک فقره چک
fn check(
    payment_id: u32,
    check_id: u32,
    amount: u64,
    payable_to: &str,
    national_id: &str,
    due_date: NaiveDate,
) -> Payment {
    Payment {
        id: payment_id,
        amount,
        method: PaymentMethod::Check(InstallmentCheck {
            id: check_id,
            amount,
            payable_to: payable_to.to_string(),
            national_id: national_id.to_string(),
            due_date,
        }),
        paid_at: None,
        status: PaymentStatus::Pending,
    }
}

// ایجاد مجموعه‌ای از چک‌ها با شناسه‌های مستقل
fn check_series(
    payment_start_id: u32,
    check_start_id: u32,
    count: u32,
    amount: u64,
    payable_to: &str,
    national_id: &str,
    first_year: i32,
    first_month: u32,
    day: u32,
) -> Vec<Payment> {
    (0..count)
        .map(|i| {
            let (year, month) = month_after(first_year, first_month, i);

            check(
                payment_start_id + i,
                check_start_id + i,
                amount,
                payable_to,
                national_id,
                date(year, month, day),
            )
        })
        .collect()
}

// معاوضه خودرو
fn exchange(payment_id: u32, amount: u64, car_id: u32) -> Payment {
    Payment {
        id: payment_id,
        amount,
        method: PaymentMethod::CarExchange { car_id },
        paid_at: None,
        status: PaymentStatus::Completed,
    }
}

pub(crate) fn sample_app_state() -> AppState {
    // --------------------------------------------------
    // PEOPLE
    // --------------------------------------------------

    let people = vec![
        Person {
            id: 1,
            name: Some("علی رضایی".into()),
            father_name: Some("محمد".into()),
            national_id: Some("0012345678".into()),
            place_of_issue: Some("تهران".into()),
            address: Some("تهران، خیابان شریعتی".into()),
            phone_number: Some("09121234567".into()),
        },
        Person {
            id: 2,
            name: Some("حسین احمدی".into()),
            father_name: Some("محمود".into()),
            national_id: Some("0023456789".into()),
            place_of_issue: Some("کرج".into()),
            address: Some("کرج، عظیمیه".into()),
            phone_number: Some("09122345678".into()),
        },
        Person {
            id: 3,
            name: Some("محمد کریمی".into()),
            father_name: Some("حسن".into()),
            national_id: Some("0034567890".into()),
            place_of_issue: Some("تهران".into()),
            address: Some("تهران، پونک".into()),
            phone_number: Some("09123456789".into()),
        },
        Person {
            id: 4,
            name: Some("رضا موسوی".into()),
            father_name: Some("علی".into()),
            national_id: Some("0045678901".into()),
            place_of_issue: Some("اصفهان".into()),
            address: Some("اصفهان، مرداویج".into()),
            phone_number: Some("09124567890".into()),
        },
        Person {
            id: 5,
            name: Some("امیرحسین محمدی".into()),
            father_name: Some("رضا".into()),
            national_id: Some("0056789012".into()),
            place_of_issue: Some("تهران".into()),
            address: Some("تهران، سعادت‌آباد".into()),
            phone_number: Some("09125678901".into()),
        },
        Person {
            id: 6,
            name: Some("مهدی جعفری".into()),
            father_name: Some("اکبر".into()),
            national_id: Some("0067890123".into()),
            place_of_issue: Some("شیراز".into()),
            address: Some("شیراز، معالی‌آباد".into()),
            phone_number: Some("09126789012".into()),
        },
        Person {
            id: 7,
            name: Some("سعید حیدری".into()),
            father_name: Some("کریم".into()),
            national_id: Some("0078901234".into()),
            place_of_issue: Some("تبریز".into()),
            address: Some("تبریز، ولیعصر".into()),
            phone_number: Some("09127890123".into()),
        },
        Person {
            id: 8,
            name: Some("آرمان نادری".into()),
            father_name: Some("فرهاد".into()),
            national_id: Some("0089012345".into()),
            place_of_issue: Some("تهران".into()),
            address: Some("تهران، جنت‌آباد".into()),
            phone_number: Some("09128901234".into()),
        },
        Person {
            id: 9,
            name: Some("مجید صادقی".into()),
            father_name: Some("احمد".into()),
            national_id: Some("0090123456".into()),
            place_of_issue: Some("قم".into()),
            address: Some("قم، سالاریه".into()),
            phone_number: Some("09129012345".into()),
        },
        Person {
            id: 10,
            name: Some("بابک شریفی".into()),
            father_name: Some("جواد".into()),
            national_id: Some("0101234567".into()),
            place_of_issue: Some("تهران".into()),
            address: Some("تهران، تهرانپارس".into()),
            phone_number: Some("09120123456".into()),
        },
        Person {
            id: 11,
            name: Some("فرزاد اکبری".into()),
            father_name: Some("ناصر".into()),
            national_id: Some("0112345678".into()),
            place_of_issue: Some("رشت".into()),
            address: Some("رشت، گلسار".into()),
            phone_number: Some("09121234678".into()),
        },
        Person {
            id: 12,
            name: Some("پیمان قاسمی".into()),
            father_name: Some("اسماعیل".into()),
            national_id: Some("0123456789".into()),
            place_of_issue: Some("تهران".into()),
            address: Some("تهران، نارمک".into()),
            phone_number: Some("09122345789".into()),
        },
        Person {
            id: 13,
            name: Some("کامران مرادی".into()),
            father_name: Some("بهرام".into()),
            national_id: Some("0134567890".into()),
            place_of_issue: Some("مشهد".into()),
            address: Some("مشهد، احمدآباد".into()),
            phone_number: Some("09123456890".into()),
        },
        Person {
            id: 14,
            name: Some("نیما سلیمانی".into()),
            father_name: Some("داریوش".into()),
            national_id: Some("0145678901".into()),
            place_of_issue: Some("تهران".into()),
            address: Some("تهران، شهرک غرب".into()),
            phone_number: Some("09124567901".into()),
        },
        Person {
            id: 15,
            name: Some("اشکان رحیمی".into()),
            father_name: Some("مسعود".into()),
            national_id: Some("0156789012".into()),
            place_of_issue: Some("یزد".into()),
            address: Some("یزد، صفائیه".into()),
            phone_number: Some("09125678012".into()),
        },
    ];

    // --------------------------------------------------
    // CARS
    // --------------------------------------------------

    let cars = vec![
        Car {
            id: 1,
            vehicle_type: Some("پژو ۲۰۶ تیپ ۲".into()),
            police_registration_number: Some("۱۲۳۴۵۶۷۸۹".into()),
            engine_number: Some("TU3-206-10001".into()),
            chassis_number: Some("NA3-206-10001".into()),
            production_year: Some("۱۳۹۸".into()),
            color: Some("سفید".into()),
            license_plate: Some("۲۱ الف ۳۴۵ ایران ۶۸".into()),
        },
        Car {
            id: 2,
            vehicle_type: Some("پژو پارس LX".into()),
            police_registration_number: Some("۲۲۳۴۵۶۷۸۹".into()),
            engine_number: Some("TU5-PARS-20002".into()),
            chassis_number: Some("NA3-PARS-20002".into()),
            production_year: Some("۱۴۰۰".into()),
            color: Some("مشکی".into()),
            license_plate: Some("۴۵ ب ۶۷۸ ایران ۲۱".into()),
        },
        Car {
            id: 3,
            vehicle_type: Some("سمند سورن پلاس".into()),
            police_registration_number: Some("۳۲۳۴۵۶۷۸۹".into()),
            engine_number: Some("EF7-SOREN-30003".into()),
            chassis_number: Some("NA3-SOREN-30003".into()),
            production_year: Some("۱۴۰۲".into()),
            color: Some("خاکستری".into()),
            license_plate: Some("۱۲ ج ۹۸۷ ایران ۶۸".into()),
        },
        Car {
            id: 4,
            vehicle_type: Some("دنا پلاس توربو".into()),
            police_registration_number: Some("۴۲۳۴۵۶۷۸۹".into()),
            engine_number: Some("EF7-DENA-40004".into()),
            chassis_number: Some("NA3-DENA-40004".into()),
            production_year: Some("۱۴۰۱".into()),
            color: Some("سفید".into()),
            license_plate: Some("۳۳ د ۴۵۶ ایران ۲۱".into()),
        },
        Car {
            id: 5,
            vehicle_type: Some("تیبا ۲".into()),
            police_registration_number: Some("۵۲۳۴۵۶۷۸۹".into()),
            engine_number: Some("M15-TIBA-50005".into()),
            chassis_number: Some("NA3-TIBA-50005".into()),
            production_year: Some("۱۳۹۹".into()),
            color: Some("نقره‌ای".into()),
            license_plate: Some("۵۵ ه ۷۸۹ ایران ۶۸".into()),
        },
        Car {
            id: 6,
            vehicle_type: Some("ساینا S".into()),
            police_registration_number: Some("۶۲۳۴۵۶۷۸۹".into()),
            engine_number: Some("M15-SAINA-60006".into()),
            chassis_number: Some("NA3-SAINA-60006".into()),
            production_year: Some("۱۴۰۲".into()),
            color: Some("سفید".into()),
            license_plate: Some("۶۶ و ۱۲۳ ایران ۲۱".into()),
        },
        Car {
            id: 7,
            vehicle_type: Some("شاهین G".into()),
            police_registration_number: Some("۷۲۳۴۵۶۷۸۹".into()),
            engine_number: Some("M15T-SHAHIN-70007".into()),
            chassis_number: Some("NA3-SHAHIN-70007".into()),
            production_year: Some("۱۴۰۳".into()),
            color: Some("مشکی".into()),
            license_plate: Some("۷۷ ز ۲۳۴ ایران ۶۸".into()),
        },
        Car {
            id: 8,
            vehicle_type: Some("رانا پلاس".into()),
            police_registration_number: Some("۸۲۳۴۵۶۷۸۹".into()),
            engine_number: Some("TU5-RANA-80008".into()),
            chassis_number: Some("NA3-RANA-80008".into()),
            production_year: Some("۱۴۰۰".into()),
            color: Some("آبی".into()),
            license_plate: Some("۸۸ الف ۳۴۵ ایران ۲۱".into()),
        },
        Car {
            id: 9,
            vehicle_type: Some("پراید ۱۳۱".into()),
            police_registration_number: Some("۹۲۳۴۵۶۷۸۹".into()),
            engine_number: Some("M13-PRIDE-90009".into()),
            chassis_number: Some("NA3-PRIDE-90009".into()),
            production_year: Some("۱۳۹۷".into()),
            color: Some("سفید".into()),
            license_plate: Some("۲۲ ب ۵۶۷ ایران ۶۸".into()),
        },
        Car {
            id: 10,
            vehicle_type: Some("هیوندای النترا".into()),
            police_registration_number: Some("۱۰۳۴۵۶۷۸۹".into()),
            engine_number: Some("G4FG-ELANTRA-10010".into()),
            chassis_number: Some("KMHD-ELANTRA-10010".into()),
            production_year: Some("۲۰۱۸".into()),
            color: Some("سفید صدفی".into()),
            license_plate: Some("۳۳ ج ۶۷۸ ایران ۲۱".into()),
        },
        Car {
            id: 11,
            vehicle_type: Some("کیا سراتو".into()),
            police_registration_number: Some("۱۱۳۴۵۶۷۸۹".into()),
            engine_number: Some("G4NA-CERATO-11011".into()),
            chassis_number: Some("KNA-CERATO-11011".into()),
            production_year: Some("۲۰۱۷".into()),
            color: Some("مشکی".into()),
            license_plate: Some("۴۴ د ۷۸۹ ایران ۶۸".into()),
        },
        Car {
            id: 12,
            vehicle_type: Some("تویوتا کرولا".into()),
            police_registration_number: Some("۱۲۳۴۵۶۷۸۰".into()),
            engine_number: Some("2ZR-COROLLA-12012".into()),
            chassis_number: Some("JTDB-COROLLA-12012".into()),
            production_year: Some("۲۰۱۶".into()),
            color: Some("نقره‌ای".into()),
            license_plate: Some("۵۵ ه ۸۹۰ ایران ۲۱".into()),
        },
    ];

    // --------------------------------------------------
    // CONTRACTS
    // --------------------------------------------------

    let contracts = vec![
        // 1. خرید نقدی
        Contract {
            id: 1,
            buyer_id: 1,
            seller_id: 2,
            car_id: 1,
            contract_type: ContractType::Purchase,
            date: date(2026, 1, 10),
            price: 650_000_000,
            payments: vec![cash(1, 650_000_000, date(2026, 1, 10))],
            status: ContractStatus::Paid,
            delivery_date: None,
            delivery_time: None,
        },
        // 2. فروش با انتقال بانکی و دو فقره چک
        Contract {
            id: 2,
            buyer_id: 3,
            seller_id: 1,
            car_id: 2,
            contract_type: ContractType::Sale,
            date: date(2026, 2, 15),
            price: 1_100_000_000,
            payments: {
                let mut payments = vec![bank_transfer(
                    2,
                    300_000_000,
                    "IR820540102680020817909002",
                    "محمد کریمی",
                    "IR820540102680020817909010",
                    "علی رضایی",
                    date(2026, 2, 15),
                )];

                payments.extend(check_series(
                    3,
                    1001,
                    2,
                    400_000_000,
                    "علی رضایی",
                    "0012345678",
                    2026,
                    3,
                    15,
                ));

                payments
            },
            status: ContractStatus::Unpaid,
            delivery_date: None,
            delivery_time: None,
        },
        // 3. خرید با پنج فقره چک
        Contract {
            id: 3,
            buyer_id: 4,
            seller_id: 3,
            car_id: 3,
            contract_type: ContractType::Purchase,
            date: date(2026, 3, 5),
            price: 1_250_000_000,
            payments: check_series(
                5,
                1010,
                5,
                250_000_000,
                "رضا موسوی",
                "0045678901",
                2026,
                4,
                5,
            ),
            status: ContractStatus::Unpaid,
            delivery_date: None,
            delivery_time: None,
        },
        // 4. فروش با یک پرداخت نقدی و شش فقره چک
        Contract {
            id: 4,
            buyer_id: 5,
            seller_id: 4,
            car_id: 4,
            contract_type: ContractType::Sale,
            date: date(2026, 4, 10),
            price: 1_800_000_000,
            payments: {
                let mut payments = vec![cash(10, 300_000_000, date(2026, 4, 10))];

                payments.extend(check_series(
                    11,
                    1020,
                    6,
                    250_000_000,
                    "رضا موسوی",
                    "0045678901",
                    2026,
                    5,
                    10,
                ));

                payments
            },
            status: ContractStatus::Unpaid,
            delivery_date: None,
            delivery_time: None,
        },
        // 5. خرید با معاوضه خودرو و پرداخت نقدی
        Contract {
            id: 5,
            buyer_id: 6,
            seller_id: 5,
            car_id: 5,
            contract_type: ContractType::Purchase,
            date: date(2026, 5, 12),
            price: 700_000_000,
            payments: vec![
                exchange(17, 400_000_000, 6),
                cash(18, 300_000_000, date(2026, 5, 12)),
            ],
            status: ContractStatus::Paid,
            delivery_date: None,
            delivery_time: None,
        },
        // 6. خرید با ده فقره چک
        Contract {
            id: 6,
            buyer_id: 7,
            seller_id: 6,
            car_id: 7,
            contract_type: ContractType::Purchase,
            date: date(2026, 6, 20),
            price: 1_500_000_000,
            payments: check_series(
                19,
                1030,
                10,
                150_000_000,
                "مهدی جعفری",
                "0067890123",
                2026,
                7,
                20,
            ),
            status: ContractStatus::Unpaid,
            delivery_date: None,
            delivery_time: None,
        },
        // 7. فروش با انتقال بانکی کامل
        Contract {
            id: 7,
            buyer_id: 8,
            seller_id: 7,
            car_id: 8,
            contract_type: ContractType::Sale,
            date: date(2026, 7, 5),
            price: 850_000_000,
            payments: vec![bank_transfer(
                29,
                850_000_000,
                "IR820540102680020817909020",
                "آرمان نادری",
                "IR820540102680020817909030",
                "سعید حیدری",
                date(2026, 7, 5),
            )],
            status: ContractStatus::Paid,
            delivery_date: None,
            delivery_time: None,
        },
        // 8. خرید با پانزده فقره چک
        Contract {
            id: 8,
            buyer_id: 9,
            seller_id: 8,
            car_id: 9,
            contract_type: ContractType::Purchase,
            date: date(2026, 8, 1),
            price: 900_000_000,
            payments: check_series(
                30,
                1050,
                15,
                60_000_000,
                "آرمان نادری",
                "0089012345",
                2026,
                9,
                1,
            ),
            status: ContractStatus::Unpaid,
            delivery_date: None,
            delivery_time: None,
        },
        // 9. فروش با پرداخت نقدی، بانکی و یک چک
        Contract {
            id: 9,
            buyer_id: 10,
            seller_id: 9,
            car_id: 10,
            contract_type: ContractType::Sale,
            date: date(2026, 9, 15),
            price: 2_500_000_000,
            payments: vec![
                cash(45, 500_000_000, date(2026, 9, 15)),
                bank_transfer(
                    46,
                    1_000_000_000,
                    "IR820540102680020817909040",
                    "بابک شریفی",
                    "IR820540102680020817909050",
                    "مجید صادقی",
                    date(2026, 9, 15),
                ),
                check(
                    47,
                    1070,
                    1_000_000_000,
                    "مجید صادقی",
                    "0090123456",
                    date(2026, 10, 15),
                ),
            ],
            status: ContractStatus::Unpaid,
            delivery_date: None,
            delivery_time: None,
        },
        // 10. خرید با معاوضه خودرو و دو فقره چک
        Contract {
            id: 10,
            buyer_id: 11,
            seller_id: 10,
            car_id: 11,
            contract_type: ContractType::Purchase,
            date: date(2026, 10, 5),
            price: 1_900_000_000,
            payments: {
                let mut payments = vec![exchange(48, 900_000_000, 12)];

                payments.extend(check_series(
                    49,
                    1080,
                    2,
                    500_000_000,
                    "بابک شریفی",
                    "0101234567",
                    2026,
                    11,
                    5,
                ));

                payments
            },
            status: ContractStatus::Unpaid,
            delivery_date: None,
            delivery_time: None,
        },
        // 11. فروش با پرداخت نقدی و انتقال بانکی
        Contract {
            id: 11,
            buyer_id: 12,
            seller_id: 11,
            car_id: 12,
            contract_type: ContractType::Sale,
            date: date(2026, 11, 12),
            price: 3_200_000_000,
            payments: vec![
                cash(51, 1_200_000_000, date(2026, 11, 12)),
                bank_transfer(
                    52,
                    2_000_000_000,
                    "IR820540102680020817909060",
                    "پیمان قاسمی",
                    "IR820540102680020817909070",
                    "فرزاد اکبری",
                    date(2026, 11, 12),
                ),
            ],
            status: ContractStatus::Paid,
            delivery_date: None,
            delivery_time: None,
        },
        // 12. خرید با شش فقره چک
        // خریدار و فروشنده هر دو در قراردادهای قبلی حضور داشته‌اند.
        Contract {
            id: 12,
            buyer_id: 1,
            seller_id: 12,
            car_id: 6,
            contract_type: ContractType::Purchase,
            date: date(2026, 12, 1),
            price: 780_000_000,
            payments: check_series(
                53,
                1090,
                6,
                130_000_000,
                "پیمان قاسمی",
                "0123456789",
                2027,
                1,
                1,
            ),
            status: ContractStatus::Unpaid,
            delivery_date: None,
            delivery_time: None,
        },
    ];

    // --------------------------------------------------
    // APP STATE
    // --------------------------------------------------

    AppState {
        people,
        cars,
        contracts,
    }
}

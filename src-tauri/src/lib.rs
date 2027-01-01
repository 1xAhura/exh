use chrono::{NaiveDate, NaiveTime};
//use jalali_calendar::JalaliDate;
use std::{sync::Mutex, vec};

const STATE_FILE_NAME: &str = "exh-state.json";

#[derive(serde::Serialize, serde::Deserialize, Clone)]
pub struct Person {
    pub id: u32,
    pub name: Option<String>,
    pub father_name: Option<String>,
    pub national_id: Option<String>,
    pub place_of_issue: Option<String>,
    pub address: Option<String>,
    pub phone_number: Option<String>,
}

#[derive(serde::Serialize, serde::Deserialize, Clone)]
pub struct PersonSummary {
    pub id: u32,
    pub name: Option<String>,
    pub national_id: Option<String>,
    pub phone_number: Option<String>,
}

#[derive(serde::Serialize, serde::Deserialize, Clone)]
pub struct CreatePerson {
    pub name: Option<String>,
    pub father_name: Option<String>,
    pub national_id: Option<String>,
    pub place_of_issue: Option<String>,
    pub address: Option<String>,
    pub phone_number: Option<String>,
}

#[derive(serde::Serialize, serde::Deserialize, Clone)]
pub struct Car {
    pub id: u32,
    pub vehicle_type: Option<String>,
    pub police_registration_number: Option<String>,
    pub engine_number: Option<String>,
    pub chassis_number: Option<String>,
    pub production_year: Option<String>,
    pub color: Option<String>,
    pub license_plate: Option<String>,
    pub purchase_price: Option<u64>,
    pub ownership: CarOwnership,
    pub inventory_status: InventoryStatus,
}

#[derive(serde::Serialize, serde::Deserialize, Clone)]
pub struct CarSummary {
    pub id: u32,
    pub vehicle_type: Option<String>,
    pub production_year: Option<String>,
    pub color: Option<String>,
    pub license_plate: Option<String>,
    pub ownership: CarOwnership,
    pub inventory_status: InventoryStatus,
}

#[derive(serde::Serialize, serde::Deserialize, Clone)]
pub struct InventoryCarSummary {
    pub id: u32,
    pub vehicle_type: Option<String>,
    pub production_year: Option<String>,
    pub color: Option<String>,
    pub license_plate: Option<String>,
    pub purchase_price: Option<u64>,
    pub ownership: CarOwnership,
}

#[derive(serde::Serialize, serde::Deserialize, Clone)]
pub struct CreateCar {
    pub vehicle_type: Option<String>,
    pub police_registration_number: Option<String>,
    pub engine_number: Option<String>,
    pub chassis_number: Option<String>,
    pub production_year: Option<String>,
    pub color: Option<String>,
    pub license_plate: Option<String>,
    pub purchase_price: Option<u64>,
    pub ownership: CarOwnership,
    pub inventory_status: InventoryStatus,
}

#[derive(serde::Serialize, serde::Deserialize, PartialEq, Copy, Clone)]
pub enum CarOwnership {
    Owned,
    Consigned,
}

#[derive(serde::Serialize, serde::Deserialize, PartialEq, Copy, Clone)]
pub enum InventoryStatus {
    InStock,
    Sold,
}

#[derive(serde::Serialize, serde::Deserialize, Clone, PartialEq)]
pub enum BankTransfer {
    IbanToIban(IbanToIban),
    CardToCard(CardToCard),
}

#[derive(serde::Serialize, serde::Deserialize, Clone, PartialEq)]
pub struct IbanToIban {
    pub source_iban: Option<String>,
    pub source_account_holder_name: Option<String>,
    pub destination_iban: Option<String>,
    pub destination_account_holder_name: Option<String>,
    pub amount: u64,
    pub date: NaiveDate,
}

#[derive(serde::Serialize, serde::Deserialize, Clone, PartialEq)]
pub struct CardToCard {
    pub source_card_number: Option<String>,
    pub source_account_holder_name: Option<String>,
    pub destination_card_number: Option<String>,
    pub destination_account_holder_name: Option<String>,
    pub amount: u64,
    pub date: NaiveDate,
}

#[derive(serde::Serialize, serde::Deserialize, Clone, PartialEq)]
pub struct BankCheck {
    pub amount: u64,
    pub payable_to: String,
    pub national_id: String,
    pub due_date: NaiveDate,
    pub status: PaymentStatus,
    pub check_number: Option<String>,
}

#[derive(serde::Serialize, serde::Deserialize, Clone)]
pub struct Payment {
    pub id: u32,
    pub amount: u64,
    pub method: PaymentMethod,
    pub paid_at: Option<NaiveDate>,
}

#[derive(serde::Serialize, serde::Deserialize, Clone)]
pub struct PaymentDetail {
    pub amount: u64,
    pub method: PaymentMethod,
    pub paid_at: Option<NaiveDate>,
    pub contract_summary: Option<ContractSummary>,
}

#[derive(serde::Serialize, serde::Deserialize, Clone)]
pub struct CreatePayment {
    pub amount: u64,
    pub method: PaymentMethod,
    pub paid_at: Option<NaiveDate>,
}

#[derive(serde::Serialize, serde::Deserialize, Clone, PartialEq)]
pub enum PaymentMethod {
    BankTransfer(BankTransfer),
    Check(BankCheck),
    CarExchange { car_id: u32 },
}

#[derive(serde::Serialize, serde::Deserialize, Clone, PartialEq)]
pub enum PaymentStatus {
    Pending,
    Completed,
    Cancelled,
}
#[derive(serde::Serialize, serde::Deserialize, Clone)]
pub struct Contract {
    pub id: u32,
    pub buyer_id: u32,
    pub seller_id: u32,
    pub car_id: u32,
    pub date: NaiveDate,
    pub price: u64,
    pub commission_percent: Option<f64>,
    pub payments: Vec<u32>,
    pub status: ContractStatus,
    pub delivery_date: Option<NaiveDate>,
    pub delivery_time: Option<NaiveTime>,
    pub withdrawal_penalty: Option<u64>,
    pub document_transfer_deadline_days: Option<u32>,
    pub documents: Documents,
}

#[derive(serde::Serialize, serde::Deserialize, Clone)]
pub struct Documents {
    pub id: u32,
    pub vehicle_registration_document: bool,
    pub manufacturer_certificate: bool,
    pub vehicle_identification_card: bool,
    pub fuel_card: bool,
    pub spare_key: bool,
    pub technical_inspection_certificate: bool,
    pub vehicle_insurance_document: bool,
}

#[derive(serde::Serialize, serde::Deserialize, Clone)]
pub struct ContractSummary {
    pub id: u32,
    pub seller_name: Option<String>,
    pub buyer_name: Option<String>,
    pub vehicle_type: Option<String>,
    pub price: u64,
    pub status: ContractStatus,
    pub date: NaiveDate,
}

#[derive(serde::Serialize, serde::Deserialize, Clone)]
pub struct ProfitReport {
    pub contract_id: u32,
    pub selling_price: u64,
    pub purchase_price: Option<u64>,
    pub price_difference: Option<i64>,
    pub commission_percent: Option<f64>,
    pub commission_amount: Option<u64>,
    pub total_profit: Option<i64>,
}

#[derive(serde::Serialize, serde::Deserialize, Clone)]
pub struct DealershipProfitSummary {
    pub total_contract_profit: i64,
    pub total_commission: u64,
    pub total_operating_expenses: u64,
    pub total_profit: i64,
}

fn commission_amount(price: u64, percent: f64) -> u64 {
    let bps = (percent * 100.0).round().max(0.0) as u128;
    let amount = (price as u128 * bps + 5_000) / 10_000;
    amount.min(u64::MAX as u128) as u64
}

/// One received commission for the report — a settled contract's commission
/// computed with the shared commission_amount calculation, dated by the
/// contract date.
#[derive(serde::Serialize, serde::Deserialize, Clone)]
pub struct ReceivedCommissionSummary {
    pub contract_id: u32,
    pub seller_name: Option<String>,
    pub buyer_name: Option<String>,
    pub vehicle_type: Option<String>,
    pub contract_price: u64,
    pub commission_percent: f64,
    pub commission_amount: u64,
    pub date: NaiveDate,
}

#[derive(serde::Serialize, serde::Deserialize, Clone)]
pub struct CreateContract {
    pub buyer_id: u32,
    pub seller_id: u32,
    pub car_id: u32,
    pub date: NaiveDate,
    pub price: u64,
    pub commission_percent: Option<f64>,
    pub payments: Vec<u32>,
    pub status: ContractStatus,
    pub delivery_date: Option<NaiveDate>,
    pub delivery_time: Option<NaiveTime>,
    pub withdrawal_penalty: Option<u64>,
    pub document_transfer_deadline_days: Option<u32>,
    pub documents: Documents,
}

#[derive(serde::Serialize, serde::Deserialize, PartialEq, Copy, Clone)]
pub enum ContractStatus {
    Paid,
    Unpaid,
}

#[derive(serde::Serialize, serde::Deserialize, Clone)]
pub struct OperatingExpense {
    pub id: u32,
    pub date: Option<NaiveDate>,
    pub description: Option<String>,
    pub price: u64,
}

#[derive(serde::Serialize, serde::Deserialize, Clone)]
pub struct CreateOperatingExpense {
    pub date: Option<NaiveDate>,
    pub description: Option<String>,
    pub price: u64,
}

#[derive(serde::Serialize, serde::Deserialize)]
pub struct AppState {
    pub people: Vec<Person>,
    pub cars: Vec<Car>,
    pub payments: Vec<Payment>,
    pub contracts: Vec<Contract>,
    pub operating_expenses: Vec<OperatingExpense>,
}

impl AppState {
    fn new() -> Self {
        Self {
            people: vec![],
            cars: vec![],
            payments: vec![],
            contracts: vec![],
            operating_expenses: vec![],
        }
    }

    fn save(&self) -> Result<(), String> {
        let json = serde_json::to_string_pretty(self)
            .map_err(|e| format!("serialize state failed: {}", e).to_lowercase())?;
        std::fs::write(STATE_FILE_NAME, json)
            .map_err(|e| format!("write state file failed: {}", e).to_lowercase())
    }

    fn load() -> Result<Self, String> {
        if !std::path::Path::new(STATE_FILE_NAME).exists() {
            return Ok(Self::new());
        }

        let json = std::fs::read_to_string(STATE_FILE_NAME)
            .map_err(|e| format!("failed to read state file: {}", e))?;

        serde_json::from_str(&json).map_err(|e| format!("failed to deserialize state: {}", e))
    }

    fn list_contracts(&self) -> Result<Vec<ContractSummary>, String> {
        let mut summaries = vec![];

        for contract in &self.contracts {
            let id = contract.id;
            let seller_name = match self.get_person(contract.seller_id) {
                Some(person) => person.name.clone(),
                None => {
                    return Err(format!("person #{} not found", contract.seller_id));
                }
            };
            let buyer_name = match self.get_person(contract.buyer_id) {
                Some(person) => person.name.clone(),
                None => {
                    return Err(format!("person #{} not found", contract.buyer_id));
                }
            };
            let vehicle_type = match self.get_car(contract.car_id) {
                Some(car) => car.vehicle_type.clone(),
                None => return Err(format!("car #{} not found", contract.car_id)),
            };
            let price = contract.price;
            let status = contract.status;
            let date = contract.date;

            summaries.push(ContractSummary {
                id,
                seller_name,
                buyer_name,
                vehicle_type,
                price,
                status,
                date,
            });
        }

        Ok(summaries)
    }

    fn list_people(&self) -> Vec<PersonSummary> {
        let mut summaries = vec![];

        for person in &self.people {
            let id = person.id;
            let name = person.name.clone();
            let national_id = person.national_id.clone();
            let phone_number = person.phone_number.clone();

            summaries.push(PersonSummary {
                id,
                name,
                national_id,
                phone_number,
            });
        }

        summaries
    }

    fn list_cars(&self) -> Vec<CarSummary> {
        let mut summaries = vec![];

        for car in &self.cars {
            let id = car.id;
            let vehicle_type = car.vehicle_type.clone();
            let production_year = car.production_year.clone();
            let color = car.color.clone();
            let license_plate = car.license_plate.clone();
            let ownership = car.ownership;
            let inventory_status = car.inventory_status;

            summaries.push(CarSummary {
                id,
                vehicle_type,
                production_year,
                color,
                license_plate,
                ownership,
                inventory_status,
            });
        }

        summaries
    }

    fn list_payments(&self) -> Vec<Payment> {
        self.payments.clone()
    }

    fn list_operating_expenses(&self) -> Vec<OperatingExpense> {
        self.operating_expenses.clone()
    }

    fn create_person(&mut self, new_person: CreatePerson) -> Result<u32, String> {
        let next_id = self
            .people
            .iter()
            .map(|person| person.id)
            .max()
            .unwrap_or(0)
            + 1;

        self.people.push(Person {
            id: next_id,
            name: new_person.name,
            father_name: new_person.father_name,
            national_id: new_person.national_id,
            place_of_issue: new_person.place_of_issue,
            address: new_person.address,
            phone_number: new_person.phone_number,
        });

        Ok(next_id)
    }

    fn create_car(&mut self, new_car: CreateCar) -> Result<u32, String> {
        let next_id = self.cars.iter().map(|car| car.id).max().unwrap_or(0) + 1;

        self.cars.push(Car {
            id: next_id,
            vehicle_type: new_car.vehicle_type,
            police_registration_number: new_car.police_registration_number,
            engine_number: new_car.engine_number,
            chassis_number: new_car.chassis_number,
            production_year: new_car.production_year,
            color: new_car.color,
            license_plate: new_car.license_plate,
            purchase_price: new_car.purchase_price,
            ownership: new_car.ownership,
            inventory_status: new_car.inventory_status,
        });

        Ok(next_id)
    }

    fn create_contract(&mut self, new_contract: CreateContract) -> Result<u32, String> {
        let next_id = self
            .contracts
            .iter()
            .map(|contract| contract.id)
            .max()
            .unwrap_or(0)
            + 1;

        self.contracts.push(Contract {
            id: next_id,
            buyer_id: new_contract.buyer_id,
            seller_id: new_contract.seller_id,
            car_id: new_contract.car_id,
            date: new_contract.date,
            price: new_contract.price,
            commission_percent: new_contract.commission_percent,
            payments: new_contract.payments,
            status: new_contract.status,
            delivery_date: new_contract.delivery_date,
            delivery_time: new_contract.delivery_time,
            withdrawal_penalty: new_contract.withdrawal_penalty,
            document_transfer_deadline_days: new_contract.document_transfer_deadline_days,
            documents: new_contract.documents,
        });

        Ok(next_id)
    }

    fn create_payment(&mut self, new_payment: CreatePayment) -> Result<u32, String> {
        let next_id = self
            .payments
            .iter()
            .map(|payment| payment.id)
            .max()
            .unwrap_or(0)
            + 1;

        self.payments.push(Payment {
            id: next_id,
            amount: new_payment.amount,
            method: new_payment.method,
            paid_at: new_payment.paid_at,
        });

        Ok(next_id)
    }

    fn add_contract_payment(
        &mut self,
        contract_id: u32,
        new_payment: CreatePayment,
    ) -> Result<u32, String> {
        if self.get_contract(contract_id).is_none() {
            return Err(format!("contract #{} not found", contract_id));
        }

        let payment_id = self.create_payment(new_payment)?;

        if let Some(contract) = self
            .contracts
            .iter_mut()
            .find(|contract| contract.id == contract_id)
        {
            contract.payments.push(payment_id);
        }

        Ok(payment_id)
    }

    fn create_operating_expense(
        &mut self,
        new_expense: CreateOperatingExpense,
    ) -> Result<u32, String> {
        let next_id = self
            .operating_expenses
            .iter()
            .map(|expense| expense.id)
            .max()
            .unwrap_or(0)
            + 1;

        self.operating_expenses.push(OperatingExpense {
            id: next_id,
            date: new_expense.date,
            description: new_expense.description,
            price: new_expense.price,
        });

        Ok(next_id)
    }

    fn delete_person(&mut self, id: u32) -> Result<(), String> {
        let index = self.people.iter().position(|person| person.id == id);

        match index {
            Some(index) => {
                self.people.remove(index);
                Ok(())
            }
            None => Err(format!("person #{} not found", id)),
        }
    }

    fn delete_car(&mut self, id: u32) -> Result<(), String> {
        let index = self.cars.iter().position(|car| car.id == id);

        match index {
            Some(index) => {
                self.cars.remove(index);
                Ok(())
            }
            None => Err(format!("car #{} not found", id)),
        }
    }

    fn delete_payment(&mut self, id: u32) -> Result<(), String> {
        let index = self.payments.iter().position(|payment| payment.id == id);

        match index {
            Some(index) => {
                self.payments.remove(index);

                if let Some(contract) = self
                    .contracts
                    .iter_mut()
                    .find(|contract| contract.payments.contains(&id))
                {
                    if let Some(index) = contract
                        .payments
                        .iter()
                        .position(|payment_id| *payment_id == id)
                    {
                        contract.payments.remove(index);
                    }
                }

                Ok(())
            }
            None => Err(format!("payment #{} not found", id)),
        }
    }

    fn delete_contract(&mut self, id: u32) -> Result<(), String> {
        let index = self.contracts.iter().position(|contract| contract.id == id);

        match index {
            Some(index) => {
                self.contracts.remove(index);
                Ok(())
            }
            None => Err(format!("contract #{} not found", id)),
        }
    }

    fn delete_operating_expense(&mut self, id: u32) -> Result<(), String> {
        let index = self
            .operating_expenses
            .iter()
            .position(|expense| expense.id == id);

        match index {
            Some(index) => {
                self.operating_expenses.remove(index);
                Ok(())
            }
            None => Err(format!("operating expense #{} not found", id)),
        }
    }

    fn update_person(&mut self, updated_person: Person) -> Result<(), String> {
        match self
            .people
            .iter_mut()
            .find(|person| person.id == updated_person.id)
        {
            Some(person) => {
                *person = updated_person;
                return Ok(());
            }
            None => return Err(format!("person #{} not found!", updated_person.id)),
        }
    }

    fn update_car(&mut self, updated_car: Car) -> Result<(), String> {
        match self.cars.iter_mut().find(|car| car.id == updated_car.id) {
            Some(car) => {
                *car = updated_car;
                return Ok(());
            }
            None => return Err(format!("car #{} not found!", updated_car.id)),
        }
    }

    fn update_check_status(
        &mut self,
        payment_id: u32,
        status: PaymentStatus,
    ) -> Result<(), String> {
        let payment = self
            .payments
            .iter_mut()
            .find(|payment| payment.id == payment_id)
            .ok_or_else(|| format!("payment #{} not found", payment_id))?;

        match &mut payment.method {
            PaymentMethod::Check(check) => {
                check.status = status;
                Ok(())
            }
            _ => Err(format!("payment #{} is not a check", payment_id)),
        }
    }

    fn update_contract_status(
        &mut self,
        contract_id: u32,
        status: ContractStatus,
    ) -> Result<(), String> {
        match self
            .contracts
            .iter_mut()
            .find(|contract| contract.id == contract_id)
        {
            Some(contract) => {
                contract.status = status;
                Ok(())
            }
            None => Err(format!("contract #{} not found", contract_id)),
        }
    }

    fn update_operating_expense(
        &mut self,
        updated_expense: OperatingExpense,
    ) -> Result<(), String> {
        match self
            .operating_expenses
            .iter_mut()
            .find(|expense| expense.id == updated_expense.id)
        {
            Some(expense) => {
                *expense = updated_expense;
                Ok(())
            }
            None => {
                return Err(format!(
                    "operating expense #{} not found",
                    updated_expense.id
                ));
            }
        }
    }

    fn update_documents(&mut self, new_documents: Documents) -> Result<(), String> {
        match self
            .contracts
            .iter_mut()
            .find(|contract| contract.documents.id == new_documents.id)
        {
            Some(contract) => {
                contract.documents = new_documents;
                Ok(())
            }
            None => Err(format!("documents #{} not found", new_documents.id)),
        }
    }

    fn update_car_ownership(&mut self, id: u32, car_ownership: CarOwnership) -> Result<(), String> {
        match self.cars.iter_mut().find(|car| car.id == id) {
            Some(car) => {
                car.ownership = car_ownership;
                Ok(())
            }
            None => Err(format!("car #{} not found", id)),
        }
    }

    fn update_car_inventory_status(
        &mut self,
        id: u32,
        inventory_status: InventoryStatus,
    ) -> Result<(), String> {
        match self.cars.iter_mut().find(|car| car.id == id) {
            Some(car) => {
                car.inventory_status = inventory_status;
                Ok(())
            }
            None => Err(format!("car #{} not found", id)),
        }
    }

    fn get_person(&self, id: u32) -> Option<&Person> {
        self.people.iter().find(|person| person.id == id)
    }

    fn get_car(&self, id: u32) -> Option<&Car> {
        self.cars.iter().find(|car| car.id == id)
    }

    fn get_payment_detail(&self, id: u32) -> Option<PaymentDetail> {
        self.payments
            .iter()
            .find(|payment| payment.id == id)
            .and_then(|payment| {
                let contract_summary = match self
                    .contracts
                    .iter()
                    .find(|contract| contract.payments.contains(&id))
                {
                    Some(contract) => self.get_contract_summary(contract.id),
                    None => None,
                };

                Some(PaymentDetail {
                    amount: payment.amount,
                    method: payment.method.clone(),
                    paid_at: payment.paid_at,
                    contract_summary: contract_summary,
                })
            })
    }

    fn get_contract(&self, id: u32) -> Option<&Contract> {
        self.contracts.iter().find(|contract| contract.id == id)
    }

    fn contract_profit(&self, contract: &Contract) -> Result<ProfitReport, String> {
        let car = self
            .get_car(contract.car_id)
            .ok_or_else(|| format!("car #{} not found", contract.car_id))?;

        let purchase_price = car.purchase_price;

        let price_difference = purchase_price.map(|purchase| {
            (contract.price as i128 - purchase as i128).clamp(i64::MIN as i128, i64::MAX as i128)
                as i64
        });

        let commission_amount = contract
            .commission_percent
            .map(|percent| commission_amount(contract.price, percent));

        let total_profit = price_difference.map(|difference| {
            (difference as i128 + commission_amount.unwrap_or(0) as i128)
                .clamp(i64::MIN as i128, i64::MAX as i128) as i64
        });

        Ok(ProfitReport {
            contract_id: contract.id,
            selling_price: contract.price,
            purchase_price,
            price_difference,
            commission_percent: contract.commission_percent,
            commission_amount,
            total_profit,
        })
    }

    fn get_contract_profit(&self, id: u32) -> Result<ProfitReport, String> {
        let contract = self
            .get_contract(id)
            .ok_or_else(|| format!("contract #{} not found", id))?;
        self.contract_profit(contract)
    }

    fn get_dealership_profit_summary(&self) -> Result<DealershipProfitSummary, String> {
        let mut total_contract_profit = 0;
        let mut total_commission = 0;

        let mut total_operating_expenses = 0;

        for contract in &self.contracts {
            let report = self.contract_profit(contract)?;

            match report.total_profit {
                Some(profit) => {
                    total_contract_profit += profit;
                }
                None => {}
            }

            if let Some(commission) = report.commission_amount {
                total_commission += commission;
            }
        }

        for expense in &self.operating_expenses {
            total_operating_expenses += expense.price;
        }

        let total_profit = total_contract_profit - total_operating_expenses as i64;

        Ok(DealershipProfitSummary {
            total_contract_profit,
            total_commission,
            total_operating_expenses,
            total_profit,
        })
    }

    fn get_received_commissions(&self) -> Vec<ReceivedCommissionSummary> {
        self.contracts
            .iter()
            .filter(|contract| contract.status == ContractStatus::Paid)
            .filter_map(|contract| {
                let percent = contract.commission_percent?;
                let summary = self.get_contract_summary(contract.id)?;
                Some(ReceivedCommissionSummary {
                    contract_id: summary.id,
                    seller_name: summary.seller_name,
                    buyer_name: summary.buyer_name,
                    vehicle_type: summary.vehicle_type,
                    contract_price: summary.price,
                    commission_percent: percent,
                    commission_amount: commission_amount(summary.price, percent),
                    date: summary.date,
                })
            })
            .collect()
    }

    fn get_contract_summary(&self, id: u32) -> Option<ContractSummary> {
        self.contracts
            .iter()
            .find(|contract| contract.id == id)
            .and_then(|contract| {
                let id = contract.id;
                let seller_name = match self.get_person(contract.seller_id) {
                    Some(person) => person.name.clone(),
                    None => {
                        return None;
                    }
                };
                let buyer_name = match self.get_person(contract.buyer_id) {
                    Some(person) => person.name.clone(),
                    None => {
                        return None;
                    }
                };
                let vehicle_type = match self.get_car(contract.car_id) {
                    Some(car) => car.vehicle_type.clone(),
                    None => return None,
                };
                let price = contract.price;
                let status = contract.status;
                let date = contract.date;

                Some(ContractSummary {
                    id,
                    seller_name,
                    buyer_name,
                    vehicle_type,
                    price,
                    status,
                    date,
                })
            })
    }

    fn get_owned_cars(&self) -> Vec<Car> {
        self.cars
            .iter()
            .filter(|car| {
                car.ownership == CarOwnership::Owned
                    && car.inventory_status == InventoryStatus::InStock
            })
            .cloned()
            .collect()
    }

    fn get_inventory_cars(&self) -> Vec<InventoryCarSummary> {
        self.cars
            .iter()
            .filter(|car| car.inventory_status == InventoryStatus::InStock)
            .map(|car| InventoryCarSummary {
                id: car.id,
                vehicle_type: car.vehicle_type.clone(),
                production_year: car.production_year.clone(),
                color: car.color.clone(),
                license_plate: car.license_plate.clone(),
                purchase_price: car.purchase_price,
                ownership: car.ownership,
            })
            .collect()
    }
}

#[tauri::command]
fn list_contracts(state: tauri::State<Mutex<AppState>>) -> Result<Vec<ContractSummary>, String> {
    let db = state.lock().map_err(|e| e.to_string())?;

    db.list_contracts()
}

#[tauri::command]
fn list_people(state: tauri::State<Mutex<AppState>>) -> Result<Vec<PersonSummary>, String> {
    let db = state.lock().map_err(|e| e.to_string())?;

    Ok(db.list_people())
}

#[tauri::command]
fn list_cars(state: tauri::State<Mutex<AppState>>) -> Result<Vec<CarSummary>, String> {
    let db = state.lock().map_err(|e| e.to_string())?;

    Ok(db.list_cars())
}

#[tauri::command]
fn list_payments(state: tauri::State<Mutex<AppState>>) -> Result<Vec<Payment>, String> {
    let db = state.lock().map_err(|e| e.to_string())?;

    Ok(db.list_payments())
}

#[tauri::command]
fn list_operating_expenses(
    state: tauri::State<Mutex<AppState>>,
) -> Result<Vec<OperatingExpense>, String> {
    let db = state.lock().map_err(|e| e.to_string())?;

    Ok(db.list_operating_expenses())
}

#[tauri::command]
fn delete_person(state: tauri::State<Mutex<AppState>>, id: u32) -> Result<(), String> {
    let mut db = state.lock().map_err(|e| e.to_string())?;
    db.delete_person(id)?;
    db.save()
}

#[tauri::command]
fn delete_car(state: tauri::State<Mutex<AppState>>, id: u32) -> Result<(), String> {
    let mut db = state.lock().map_err(|e| e.to_string())?;
    db.delete_car(id)?;
    db.save()
}

#[tauri::command]
fn delete_payment(state: tauri::State<Mutex<AppState>>, id: u32) -> Result<(), String> {
    let mut db = state.lock().map_err(|e| e.to_string())?;
    db.delete_payment(id)?;
    db.save()
}

#[tauri::command]
fn delete_contract(state: tauri::State<Mutex<AppState>>, id: u32) -> Result<(), String> {
    let mut db = state.lock().map_err(|e| e.to_string())?;
    db.delete_contract(id)?;
    db.save()
}

#[tauri::command]
fn delete_operating_expense(state: tauri::State<Mutex<AppState>>, id: u32) -> Result<(), String> {
    let mut db = state.lock().map_err(|e| e.to_string())?;
    db.delete_operating_expense(id)?;
    db.save()
}

#[tauri::command]
fn update_person(
    state: tauri::State<Mutex<AppState>>,
    updated_person: Person,
) -> Result<(), String> {
    let mut db = state.lock().map_err(|e| e.to_string())?;
    db.update_person(updated_person)?;
    db.save()
}

#[tauri::command]
fn update_car(state: tauri::State<Mutex<AppState>>, updated_car: Car) -> Result<(), String> {
    let mut db = state.lock().map_err(|e| e.to_string())?;
    db.update_car(updated_car)?;
    db.save()
}

#[tauri::command]
fn update_check_status(
    state: tauri::State<Mutex<AppState>>,
    installment_id: u32,
    status: PaymentStatus,
) -> Result<(), String> {
    let mut db = state.lock().map_err(|e| e.to_string())?;
    db.update_check_status(installment_id, status)?;
    db.save()
}

#[tauri::command]
fn update_contract_status(
    state: tauri::State<Mutex<AppState>>,
    contract_id: u32,
    status: ContractStatus,
) -> Result<(), String> {
    let mut db = state.lock().map_err(|e| e.to_string())?;
    db.update_contract_status(contract_id, status)?;
    db.save()
}

#[tauri::command]
fn update_operating_expense(
    state: tauri::State<Mutex<AppState>>,
    updated_expense: OperatingExpense,
) -> Result<(), String> {
    let mut db = state.lock().map_err(|e| e.to_string())?;
    db.update_operating_expense(updated_expense)?;
    db.save()
}

#[tauri::command]
fn update_documents(
    state: tauri::State<Mutex<AppState>>,
    new_documents: Documents,
) -> Result<(), String> {
    let mut db = state.lock().map_err(|e| e.to_string())?;
    db.update_documents(new_documents)?;
    db.save()
}

#[tauri::command]
fn update_car_ownership(
    state: tauri::State<Mutex<AppState>>,
    id: u32,
    car_ownership: CarOwnership,
) -> Result<(), String> {
    let mut db = state.lock().map_err(|e| e.to_string())?;
    db.update_car_ownership(id, car_ownership)?;
    db.save()
}

#[tauri::command]
fn update_car_inventory_status(
    state: tauri::State<Mutex<AppState>>,
    id: u32,
    inventory_status: InventoryStatus,
) -> Result<(), String> {
    let mut db = state.lock().map_err(|e| e.to_string())?;
    db.update_car_inventory_status(id, inventory_status)?;
    db.save()
}

#[tauri::command]
fn create_person(
    state: tauri::State<Mutex<AppState>>,
    person: CreatePerson,
) -> Result<u32, String> {
    let mut db = state.lock().map_err(|e| e.to_string())?;
    let id = db.create_person(person)?;
    db.save()?;
    Ok(id)
}

#[tauri::command]
fn create_car(state: tauri::State<Mutex<AppState>>, car: CreateCar) -> Result<u32, String> {
    let mut db = state.lock().map_err(|e| e.to_string())?;
    let id = db.create_car(car)?;
    db.save()?;
    Ok(id)
}

#[tauri::command]
fn create_contract(
    state: tauri::State<Mutex<AppState>>,
    contract: CreateContract,
) -> Result<u32, String> {
    let mut db = state.lock().map_err(|e| e.to_string())?;
    let id = db.create_contract(contract)?;
    db.save()?;
    Ok(id)
}

#[tauri::command]
fn add_contract_payment(
    state: tauri::State<Mutex<AppState>>,
    contract_id: u32,
    payment: CreatePayment,
) -> Result<u32, String> {
    let mut db = state.lock().map_err(|e| e.to_string())?;
    let id = db.add_contract_payment(contract_id, payment)?;
    db.save()?;
    Ok(id)
}

#[tauri::command]
fn create_operating_expense(
    state: tauri::State<Mutex<AppState>>,
    expense: CreateOperatingExpense,
) -> Result<u32, String> {
    let mut db = state.lock().map_err(|e| e.to_string())?;
    let id = db.create_operating_expense(expense)?;
    db.save()?;
    Ok(id)
}

#[tauri::command]
fn get_person(state: tauri::State<Mutex<AppState>>, id: u32) -> Result<Person, String> {
    let db = state.lock().map_err(|e| e.to_string())?;
    db.get_person(id)
        .cloned()
        .ok_or_else(|| format!("person #{} not found", id))
}

#[tauri::command]
fn get_car(state: tauri::State<Mutex<AppState>>, id: u32) -> Result<Car, String> {
    let db = state.lock().map_err(|e| e.to_string())?;
    db.get_car(id)
        .cloned()
        .ok_or_else(|| format!("car #{} not found", id))
}

#[tauri::command]
fn get_payment_detail(
    state: tauri::State<Mutex<AppState>>,
    id: u32,
) -> Result<PaymentDetail, String> {
    let db = state.lock().map_err(|e| e.to_string())?;
    db.get_payment_detail(id)
        .ok_or_else(|| format!("payment #{} not found", id))
}

#[tauri::command]
fn get_contract_summary(
    state: tauri::State<Mutex<AppState>>,
    id: u32,
) -> Result<ContractSummary, String> {
    let db = state.lock().map_err(|e| e.to_string())?;
    db.get_contract_summary(id)
        .ok_or_else(|| format!("contract #{} not found", id))
}

#[tauri::command]
fn get_contract(state: tauri::State<Mutex<AppState>>, id: u32) -> Result<Contract, String> {
    let db = state.lock().map_err(|e| e.to_string())?;
    db.get_contract(id)
        .cloned()
        .ok_or_else(|| format!("contract #{} not found", id))
}

#[tauri::command]
fn get_contract_profit(
    state: tauri::State<Mutex<AppState>>,
    id: u32,
) -> Result<ProfitReport, String> {
    let db = state.lock().map_err(|e| e.to_string())?;
    db.get_contract_profit(id)
}

#[tauri::command]
fn get_dealership_profit_summary(
    state: tauri::State<Mutex<AppState>>,
) -> Result<DealershipProfitSummary, String> {
    let db = state.lock().map_err(|e| e.to_string())?;
    db.get_dealership_profit_summary()
}

#[tauri::command]
fn get_received_commissions(
    state: tauri::State<Mutex<AppState>>,
) -> Result<Vec<ReceivedCommissionSummary>, String> {
    let db = state.lock().map_err(|e| e.to_string())?;
    Ok(db.get_received_commissions())
}

#[tauri::command]
fn get_owned_cars(state: tauri::State<Mutex<AppState>>) -> Result<Vec<Car>, String> {
    let db = state.lock().map_err(|e| e.to_string())?;
    Ok(db.get_owned_cars())
}

#[tauri::command]
fn get_inventory_cars(
    state: tauri::State<Mutex<AppState>>,
) -> Result<Vec<InventoryCarSummary>, String> {
    let db = state.lock().map_err(|e| e.to_string())?;
    Ok(db.get_inventory_cars())
}

#[tauri::command]
fn save_state(state: tauri::State<Mutex<AppState>>) -> Result<String, String> {
    let db = state.lock().map_err(|e| e.to_string())?;
    db.save()?;
    Ok(STATE_FILE_NAME.to_string())
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_opener::init())
        .manage(Mutex::new(AppState::load().unwrap_or_else(|err| {
            eprintln!("failed to load saved state, starting empty: {err}");
            AppState::new()
        })))
        .invoke_handler(tauri::generate_handler![
            list_contracts,
            list_people,
            list_cars,
            list_payments,
            list_operating_expenses,
            delete_person,
            delete_car,
            delete_payment,
            delete_contract,
            delete_operating_expense,
            update_person,
            update_car,
            update_check_status,
            update_contract_status,
            update_operating_expense,
            update_documents,
            update_car_ownership,
            update_car_inventory_status,
            create_person,
            create_car,
            add_contract_payment,
            create_contract,
            create_operating_expense,
            get_person,
            get_car,
            get_payment_detail,
            get_contract_summary,
            get_contract,
            get_contract_profit,
            get_dealership_profit_summary,
            get_received_commissions,
            get_owned_cars,
            get_inventory_cars,
            save_state
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}

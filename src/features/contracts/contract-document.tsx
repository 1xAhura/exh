/**
 * Printable legal document view of a contract.
 *
 * All content comes from the fetched contract, person and car records; the
 * nine clauses preserve the dealership's standard wording. Values the
 * backend does not know (e.g. an unset penalty) render as neutral text
 * rather than invented data. Printing uses the webview's print flow; the
 * .print-area class confines the printout to this document.
 */

import { useMemo } from "react";
import { DOCUMENT_ITEM_LABELS, DOCUMENT_ITEM_ORDER, METHOD_LABELS, methodTag, PaymentStateBadge } from "@/components/common/domain-badges";
import { PlateText } from "@/components/common/license-plate";
import { Identifier, MoneyText } from "@/components/common/value-text";
import { formatDateLong, formatRial, formatTime, groupDigits, toPersianDigits } from "@/utils/format";
import { checkNumberOf } from "@/utils/payment-state";
import { usePayments } from "@/hooks/use-payments";
import { computeTotals } from "./contract-financials";
import type { Car, Contract, Person } from "@/types/domain";

interface ContractDocumentProps {
  contract: Contract;
  seller: Person | null;
  buyer: Person | null;
  car: Car | null;
}

function DocRow({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="flex items-baseline gap-2 py-0.5">
      <span className="w-[130px] shrink-0 text-xs text-ink-3">{label}</span>
      <span className="min-w-0 flex-1 text-[13px] leading-6 text-ink">{value}</span>
    </div>
  );
}

export function ContractDocument({ contract, seller, buyer, car }: ContractDocumentProps) {
  // The full payments list (list_payments) — payments connected to this
  // contract are looked up here so the document renders every payment the
  // backend knows, not only the ones created in the current session.
  const { data: allPayments } = usePayments();
  const payments = useMemo(() => {
    if (!allPayments) return [];
    const byId = new Map(allPayments.map((p) => [p.id, p]));
    return contract.payments
      .map((id) => byId.get(id))
      .filter((p): p is NonNullable<typeof p> => Boolean(p));
  }, [contract.payments, allPayments]);
  const unknownPaymentIds = contract.payments.filter((id) => !payments.some((p) => p.id === id));
  const totals = computeTotals(contract.price, payments);

  const penaltyText =
    contract.withdrawal_penalty !== null
      ? `مبلغ ${formatRial(contract.withdrawal_penalty)}`
      : "خسارت و جریمه توافق‌شده";
  const deadlineText =
    contract.document_transfer_deadline_days !== null
      ? `ظرف ${toPersianDigits(groupDigits(String(contract.document_transfer_deadline_days)))} روز`
      : "طی مهلت توافق‌شده";

  return (
    <div className="contract-document space-y-5 text-ink" dir="rtl">
      <div className="text-center">
        <p className="text-xs text-ink-3">بسمه تعالی</p>
        <h1 className="mt-2 text-base font-bold">قرارداد معامله خودرو</h1>
        <p className="mt-1 text-xs text-ink-3">
          شماره قرارداد: <Identifier value={contract.id} /> — تاریخ: {formatDateLong(contract.date)}
        </p>
      </div>

      <section>
        <h2 className="mb-1.5 border-b border-line pb-1 text-sm font-semibold">مشخصات طرفین</h2>
        <div className="grid gap-3 md:grid-cols-2">
          <div className="rounded-lg border border-line p-3">
            <p className="mb-1 text-[13px] font-semibold">فروشنده: {seller?.name ?? "—"}</p>
            <DocRow label="نام پدر" value={seller?.father_name ?? "—"} />
            <DocRow label="کد ملی" value={<Identifier value={seller?.national_id} />} />
            <DocRow label="محل صدور" value={seller?.place_of_issue ?? "—"} />
            <DocRow label="تلفن" value={<Identifier value={seller?.phone_number} />} />
            <DocRow label="نشانی" value={seller?.address ?? "—"} />
          </div>
          <div className="rounded-lg border border-line p-3">
            <p className="mb-1 text-[13px] font-semibold">خریدار: {buyer?.name ?? "—"}</p>
            <DocRow label="نام پدر" value={buyer?.father_name ?? "—"} />
            <DocRow label="کد ملی" value={<Identifier value={buyer?.national_id} />} />
            <DocRow label="محل صدور" value={buyer?.place_of_issue ?? "—"} />
            <DocRow label="تلفن" value={<Identifier value={buyer?.phone_number} />} />
            <DocRow label="نشانی" value={buyer?.address ?? "—"} />
          </div>
        </div>
      </section>

      <section>
        <h2 className="mb-1.5 border-b border-line pb-1 text-sm font-semibold">مشخصات خودرو</h2>
        <div className="grid gap-x-6 md:grid-cols-2">
          <DocRow label="نوع خودرو" value={car?.vehicle_type ?? "—"} />
          <DocRow label="شماره ثبت پلیس" value={<Identifier value={car?.police_registration_number} />} />
          <DocRow label="شماره موتور" value={<Identifier value={car?.engine_number} />} />
          <DocRow label="شماره شاسی" value={<Identifier value={car?.chassis_number} />} />
          <DocRow label="سال تولید" value={car?.production_year ?? "—"} />
          <DocRow label="رنگ" value={car?.color ?? "—"} />
          <DocRow label="پلاک خودرو" value={<PlateText value={car?.license_plate} />} />
          <DocRow
            label="تحویل"
            value={
              contract.delivery_date
                ? `${formatDateLong(contract.delivery_date)}${contract.delivery_time ? ` ساعت ${formatTime(contract.delivery_time)}` : ""}`
                : "طبق توافق طرفین"
            }
          />
        </div>
      </section>

      <section>
        <h2 className="mb-1.5 border-b border-line pb-1 text-sm font-semibold">اقلام تحویلی</h2>
        <table className="w-full border border-line text-[13px]">
          <thead className="bg-surface-2 text-xs text-ink-3">
            <tr>
              <th className="border-b border-line px-3 py-1.5 text-start font-medium">قلم</th>
              <th className="border-b border-line px-3 py-1.5 text-start font-medium">وضعیت تحویل</th>
            </tr>
          </thead>
          <tbody>
            {DOCUMENT_ITEM_ORDER.map((key) => (
              <tr key={key} className="border-b border-line last:border-b-0">
                <td className="px-3 py-1.5">{DOCUMENT_ITEM_LABELS[key]}</td>
                <td className="px-3 py-1.5">
                  {contract.documents[key] ? (
                    <span className="font-medium">تحویل می‌شود</span>
                  ) : (
                    <span className="text-ink-3">تحویل نمی‌شود</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <section>
        <h2 className="mb-1.5 border-b border-line pb-1 text-sm font-semibold">شرح معامله</h2>
        <p className="text-justify text-[13px] leading-7">
          این قرارداد میان فروشنده و خریدار فوق‌الذکر منعقد گردید. خریدار خودرو موضوع قرارداد را به‌صورت حضوری مشاهده و
          از کیفیت، شرایط و وضعیت کلی آن کاملاً مطلع گردیده و با عنایت به بررسی‌های انجام‌شده، طرفین بر مبلغ کل{" "}
          <MoneyText amount={contract.price} className="font-semibold" /> توافق نموده‌اند. فروشنده اعلام می‌دارد که هرگونه
          سند و مدارک مربوط به خودرو را در {deadlineText} به دفترخانه منتقل و تحویل خواهد نمود.
        </p>
      </section>

      <section>
        <h2 className="mb-1.5 border-b border-line pb-1 text-sm font-semibold">مبالغ و پرداخت‌ها</h2>
        <table className="w-full border border-line text-[13px]">
          <thead className="bg-surface-2 text-xs text-ink-3">
            <tr>
              <th className="border-b border-line px-3 py-1.5 text-start font-medium">ردیف</th>
              <th className="border-b border-line px-3 py-1.5 text-start font-medium">روش پرداخت</th>
              <th className="border-b border-line px-3 py-1.5 text-start font-medium">مبلغ</th>
              <th className="border-b border-line px-3 py-1.5 text-start font-medium">وضعیت</th>
            </tr>
          </thead>
          <tbody>
            {payments.length === 0 && unknownPaymentIds.length === 0 && (
              <tr>
                <td colSpan={4} className="px-3 py-2 text-center text-ink-3">
                  پرداختی برای این قرارداد ثبت نشده است.
                </td>
              </tr>
            )}
            {payments.map((payment, index) => {
              const checkNumber = checkNumberOf(payment.method);
              return (
                <tr key={payment.id} className="border-b border-line last:border-b-0">
                  <td className="px-3 py-1.5">{toFa(index + 1)}</td>
                  <td className="px-3 py-1.5">
                    {METHOD_LABELS[methodTag(payment.method)]}
                    {checkNumber !== null && (
                      <span className="ms-1 text-xs text-ink-3">
                        (شماره چک: <span className="dir-ltr">{checkNumber}</span>)
                      </span>
                    )}
                    <span className="ms-1 text-xs text-ink-3">(شناسه: <Identifier value={payment.id} />)</span>
                  </td>
                  <td className="px-3 py-1.5"><MoneyText amount={payment.amount} /></td>
                  <td className="px-3 py-1.5"><PaymentStateBadge payment={payment} /></td>
                </tr>
              );
            })}
            {unknownPaymentIds.map((id) => (
              <tr key={id} className="border-b border-line last:border-b-0">
                <td className="px-3 py-1.5 text-ink-3">—</td>
                <td className="px-3 py-1.5">پرداخت ثبت‌شده (شناسه: <Identifier value={id} />)</td>
                <td className="px-3 py-1.5 text-ink-3">در دسترس نیست</td>
                <td className="px-3 py-1.5 text-ink-3">در دسترس نیست</td>
              </tr>
            ))}
          </tbody>
        </table>
        <div className="mt-3 space-y-1 text-[13px]">
          <div className="flex justify-between border-b border-line pb-1">
            <span className="text-ink-2">جمع پرداخت‌های وصول‌شده</span>
            <span className="font-medium">{formatRialSafe(totals.collected)}</span>
          </div>
          <div className="flex justify-between border-b border-line pb-1">
            <span className="text-ink-2">پرداخت‌های در انتظار وصول</span>
            <span className="font-medium">{formatRialSafe(totals.pending)}</span>
          </div>
          <div className="flex justify-between border-b border-line pb-1">
            <span className="text-ink-2">مانده باقیمانده قیمت</span>
            <span className="font-semibold">{formatRialSafe(totals.remaining)}</span>
          </div>
        </div>
        {unknownPaymentIds.length > 0 && (
          <p className="mt-2 text-xs leading-5 text-ink-3">
            جزئیات برخی پرداخت‌های متصل به این قرارداد در این نشست در دسترس نیست؛ فقط شناسه آن‌ها نمایش داده می‌شود و مانده بالا محاسبه کامل نیست.
          </p>
        )}
      </section>

      <section>
        <h2 className="mb-1.5 border-b border-line pb-1 text-sm font-semibold">شرایط قرارداد</h2>
        <ol className="list-decimal space-y-2 pe-5 text-justify text-[13px] leading-7">
          <li>
            هرگونه شکایت، عیب و ایراد قانونی مربوط به خودرو پیش از انجام این معامله، بر عهده فروشنده است و فروشنده
            پاسخگوی تمامی مسائل قانونی خودرو خواهد بود.
          </li>
          <li>حق‌الزحمه (کمیسیون) بنگاه به‌طور مساوی بین طرفین تقسیم می‌شود.</li>
          <li>
            در صورتی که هر یک از طرفین به تعهدات خود عمل ننماید یا از معامله منصرف گردد، {penaltyText} به‌عنوان جریمه
            و خسارت پرداخت خواهد شد و حق‌الزحمه هر دو طرف نیز مطابق توافق طرفین تسویه می‌گردد.
          </li>
          <li>طرفین متعهد می‌شوند {deadlineText} برای امضای اسناد انتقال به دفترخانه اسناد رسمی مراجعه نمایند.</li>
          <li>بنگاه معاملات هیچ‌گونه مسئولیتی در قبال چک‌های پرداختی طرفین نخواهد داشت.</li>
          <li>
            این قرارداد با رضایت کامل طرفین تنظیم و امضا گردیده و لازم‌الاجرا است؛ حق‌الزحمه بنگاه در هر حال
            غیرقابل استرداد می‌باشد.
          </li>
          <li>مبالغ پرداخت‌شده به‌عنوان بخشی از قیمت توافق‌شده (پیش‌پرداخت) غیرقابل استرداد است.</li>
          <li>این قرارداد در دو نسخه واحدالاعتبار تنظیم و در هر نسخه مفاد آن برای طرفین معتبر و لازم‌الاجرا است.</li>
          <li>این قرارداد بدون مهر و امضای مدیر بنگاه فاقد اعتبار است.</li>
        </ol>
      </section>

      <section className="grid grid-cols-3 gap-4 pt-4">
        {["فروشنده", "خریدار", "مدیر بنگاه (مهر و امضا)"].map((role) => (
          <div key={role} className="text-center">
            <p className="text-[13px] font-medium">{role}</p>
            <p className="mt-1 text-xs text-ink-3">نام و امضا</p>
            <div className="mt-10 border-t border-dashed border-line-strong pt-1 text-xs text-ink-3">مهر و امضا</div>
          </div>
        ))}
      </section>
    </div>
  );
}

function toFa(n: number): string {
  return toPersianDigits(n);
}

function formatRialSafe(amount: number): string {
  return formatRial(amount);
}

/**
 * The nine standard conditions of the dealership's vehicle purchase agreement.
 *
 * These clauses are contractual reference information printed on the physical
 * agreement. The current backend has no fields to store per-contract
 * conditions, so the UI presents them as read-only reference text and does NOT
 * pretend to persist them. Do not invent additional legal terms.
 */

export interface ContractCondition {
  index: number;
  text: string;
}

export const CONTRACT_CONDITIONS: ContractCondition[] = [
  {
    index: 1,
    text: "هرگونه شکایت، عیب یا مشکل حقوقی مربوط به زمان‌های قبل از تاریخ این قرارداد، بر عهده فروشنده است.",
  },
  {
    index: 2,
    text: "حق‌الکار بنگاه به‌صورت مساوی بین خریدار و فروشنده تقسیم می‌شود.",
  },
  {
    index: 3,
    text: "در صورت تخلف هر یک از طرفین یا انصراف از معامله، متخلف مکلف به پرداخت جریمه توافق‌شده و جبران خسارت وارده، علاوه بر حق‌الکار هر دو طرف بنگاه، خواهد بود.",
  },
  {
    index: 4,
    text: "طرفین موظف‌اند ظرف مدت توافق‌شده برای انتقال رسمی سند به دفترخانه اسناد رسمی مراجعه کنند.",
  },
  {
    index: 5,
    text: "بنگاه مسئولیتی در قبال چک‌های مشتریان ندارد.",
  },
  {
    index: 6,
    text: "طرفین پس از قرائت مفاد قرارداد، آن را با میل خود امضا می‌کنند؛ پس از قطعیت یافتن قرارداد، معامله لازم‌الاجرا و حق‌الکار بنگاه غیرقابل استرداد است.",
  },
  {
    index: 7,
    text: "بیعانه پرداختی بابت خرید خودرو به هیچ وجه قابل استرداد نیست.",
  },
  {
    index: 8,
    text: "دو نسخه یکسان از این قرارداد تنظیم و هر دو نسخه دارای اعتبار قانونی یکسان است.",
  },
  {
    index: 9,
    text: "قرارداد بدون مهر و امضای مدیر بنگاه فاقد اعتبار است.",
  },
];

/** Explanatory note shown with the reference conditions panel. */
export const CONTRACT_CONDITIONS_NOTE =
  "این بندها مطابق فرم قرارداد کاغذی بنگاه هستند و به‌صورت مرجع نمایش داده می‌شوند؛ در نسخه فعلی بک‌اند، شرایط قرارداد ذخیره نمی‌شود.";

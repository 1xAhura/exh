/**
 * Contract creation page (thin wrapper: header + form).
 */

import { PageHeader } from "@/components/common/page-header";
import { ContractForm } from "@/features/contracts/components/contract-forms/contract-form";

export function ContractCreatePage() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="ثبت قرارداد جدید"
        description="اطلاعات را از قرارداد کاغذی وارد کنید؛ ذخیرهٔ نهایی، همهٔ رکوردها را به‌ترتیب در بک‌اند ثبت می‌کند."
      />
      <ContractForm />
    </div>
  );
}

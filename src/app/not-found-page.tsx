import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/states";
import { useNavigate } from "react-router-dom";
import { CircleAlert } from "lucide-react";

export function NotFoundPage() {
  const navigate = useNavigate();
  return (
    <div className="rounded-xl border border-line bg-surface">
      <EmptyState
        icon={CircleAlert}
        title="صفحه موردنظر پیدا نشد"
        description="نشانی واردشده به هیچ بخشی از برنامه اشاره نمی‌کند."
        action={<Button variant="secondary" onClick={() => navigate("/")}>بازگشت به داشبورد</Button>}
      />
    </div>
  );
}

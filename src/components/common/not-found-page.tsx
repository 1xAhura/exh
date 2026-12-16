import { FileQuestion } from "lucide-react";
import { Link } from "react-router-dom";
import { EmptyState } from "@/components/common/empty-state";
import { Button } from "@/components/ui/button";

export function NotFoundPage() {
  return (
    <EmptyState
      icon={<FileQuestion />}
      title="این صفحه وجود ندارد"
      description="نشانی واردشده با هیچ‌یک از بخش‌های برنامه مطابقت ندارد."
      action={
        <Button asChild variant="outline">
          <Link to="/">بازگشت به داشبورد</Link>
        </Button>
      }
      className="mt-10"
    />
  );
}

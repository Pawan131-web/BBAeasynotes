import ReviewQueueClient from "@/components/admin/ReviewQueueClient";

export const instant = false;

export const metadata = {
  title: "Review Queue",
};

export default function AdminReviewPage() {
  return <ReviewQueueClient />;
}

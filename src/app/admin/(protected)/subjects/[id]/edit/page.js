import SubjectEditClient from "@/components/admin/SubjectEditClient";

export const instant = false;

export const metadata = {
  title: "Edit Subject",
};

export default async function AdminEditSubjectPage({ params }) {
  const { id } = await params;
  return <SubjectEditClient subjectId={id} />;
}

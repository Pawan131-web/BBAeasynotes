import UnitEditorClient from "@/components/admin/UnitEditorClient";

export const instant = false;

export const metadata = {
  title: "Add Unit",
};

export default async function AdminNewUnitPage({ params }) {
  const { id } = await params;
  return <UnitEditorClient subjectId={id} unitId="new" />;
}

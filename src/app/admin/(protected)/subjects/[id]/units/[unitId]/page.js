import UnitEditorClient from "@/components/admin/UnitEditorClient";

export const instant = false;

export const metadata = {
  title: "Edit Unit",
};

export default async function AdminEditUnitPage({ params }) {
  const { id, unitId } = await params;
  return <UnitEditorClient subjectId={id} unitId={unitId} />;
}

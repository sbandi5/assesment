import { notFound } from "next/navigation";
import { ReturnDetailWorkspace } from "@/features/returns/return-detail-workspace";
import { returnRecords } from "@/features/returns/returns-data";

export default async function ReturnDetailPage({
  params,
}: {
  params: Promise<{ returnId: string }>;
}) {
  const { returnId } = await params;
  const taxReturn = returnRecords.find((record) => record.id === returnId);
  if (!taxReturn) notFound();
  return <ReturnDetailWorkspace taxReturn={taxReturn} />;
}

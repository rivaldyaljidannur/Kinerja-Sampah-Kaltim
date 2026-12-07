import { getClusterStyle } from "@/lib/formatters";
import type { ClusterId } from "@/types/waste";

interface ClusterBadgeProps {
  cluster: ClusterId;
  showClusterCode?: boolean;
}

export default function ClusterBadge({
  cluster,
  showClusterCode = false,
}: ClusterBadgeProps) {
  const style = getClusterStyle(cluster);
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium ${style.badgeClass}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${style.dotClass}`} />
      {style.label}
      {showClusterCode ? ` (C${cluster})` : ""}
    </span>
  );
}

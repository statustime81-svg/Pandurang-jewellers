import { useEffect, useState } from "react";
import { getMyStaffAccess } from "../../../services/api/adminStaff";
import type { StaffAccess, StaffModule } from "../../../types/staff";

export function useStaffPermissions(module?: StaffModule, action: "view"|"manage" = "view") {
  const [access,setAccess]=useState<StaffAccess|null>(null);const [loading,setLoading]=useState(true);const [error,setError]=useState("");
  useEffect(()=>{let current=true;void getMyStaffAccess().then(result=>{if(!current)return;if(result.error)setError(result.error);else setAccess(result.data);setLoading(false);});return()=>{current=false;};},[]);
  const allowed=access?.role==="admin"||(!module?true:access?.permissions.some(permission=>permission.module===module&&(action==="view"?permission.can_view:permission.can_manage))??false);
  return {access,loading,error,allowed};
}

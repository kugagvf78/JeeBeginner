
export interface PermissionDTO {
  id_permit: number;
  tenquyen: string | null;
  description: string | null;
}

export interface PermissionRow {
  id_permit: number;
  tenquyen: string | null;
  description: string | null;

  checked: boolean;
  edit: boolean;       
  viaGroup?: boolean;   
  disabled?: boolean;    
  editDisabled?: boolean; 
}

export interface PermitSets {
  direct: number[];
  effective: number[];
  directEdit: Record<number, boolean>;
  effectiveEdit: Record<number, boolean>;
}

export interface AccountPermitUpsert {
  id_permit: number;
  edit: boolean;
}
export type UpdateAccountPermitDTO = AccountPermitUpsert[];

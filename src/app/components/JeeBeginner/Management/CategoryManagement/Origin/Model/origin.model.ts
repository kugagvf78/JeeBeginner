export interface XuatXuDTO {
  idXuatXu: number;
  tenXuatXu: string;
  createdBy?: number;
  createdDate?: string;
  isDel: boolean;
  idCustomer?: number;
  selected?: boolean;
  modifiedBy?: number;
  modifiedDate?: string;
}

export interface XuatXuModel {
  tenXuatXu: string;
}

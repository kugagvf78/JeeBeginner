export interface NhanHieuDTO {
  idNhanHieu: number;
  tenNhanHieu: string;
  createdBy?: number;
  modifiedBy?: number;
  createdDate?: Date;
  modifiedDate?: Date;
  isDel: boolean;
  idCustomer: number;
  selected?: boolean;
}

export interface NhanHieuModel {
  tenNhanHieu: string;
}

export interface ApiResponse<T> {
  data: T;
  message: string;
}
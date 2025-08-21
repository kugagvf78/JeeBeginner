export interface LoaiMatHangDTO {
  idLMH: number;
  rowGuid: string;
  tenLMH: string;
  maLMH?: string;
  idLMHParent?: number;
  mota?: string;
  doUuTien?: number;
  isDel: boolean;
  selected?: boolean;
  parentName?: string | null;
}

export interface LoaiMatHangModel {
  idLMH?: number;
  rowGuid?: string;
  tenLMH: string;
  maLMH?: string;
  idLMHParent?: number;
  mota?: string;
  doUuTien?: number;
  idKho: number;
  hinhAnh?: string;
}

export interface LoaiMatHangStatusDeleteModel {
  idLMH: number;
  isDel: boolean;
  deleteBy?: number;
  deleteDate?: Date;
}

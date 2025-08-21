export interface MatHangDTO {
  idMH: number;
  rowGuid: string;
  maHang: string;
  tenMatHang: string;
  idLMH: number;
  idDVT: number;
  isDel: boolean;
  idNhanHieu: number;
  idXuatXu: number;
  ngungKinhDoanh: boolean;
  soKyTinhKhauHaoToiThieu: number;
  soKyTinhKhauHaoToiDa: number;
  selected?: boolean;
}

export interface MatHangModel {
  maHang: string;
  rowGuid?: string;
  tenMatHang: string;
  idLMH: number;
  idDVT: number;
  tenOnSite?: string | null;
  mota?: string | null;
  giaMua: number;
  giaBan: number;
  vat: number;
  idDVTCap2?: number | null;
  quyDoiDVTCap2?: number | null;
  idNhanHieu?: number | null;
  idXuatXu?: number | null;
  idDVTCap3?: number | null;
  quyDoiDVTCap3?: number | null;
  theoDoiLo: boolean;
  isTaiSan: boolean;
  soKyTinhKhauHaoToiThieu: number;
  soKyTinhKhauHaoToiDa: number;
  lowerLimit: number;
  upperLimit: number;
  chiTietMoTa?: string | null;
}

export interface MatHangDetailDTO {
  idMH: number;
  maHang: string;
  tenMatHang: string;
  idLMH: number;
  tenLoaiMatHang?: string | null;
  idDVT: number;
  tenDonViTinh?: string | null;
  tenOnSite?: string | null;
  mota?: string | null;
  giaMua: number;
  giaBan: number;
  vat: number;
  idDVTCap2?: number | null;
  quyDoiDVTCap2?: number | null;
  idDVTCap3?: number | null;
  quyDoiDVTCap3?: number | null;
  idNhanHieu?: number | null;
  tenNhanHieu?: string | null;
  idXuatXu?: number | null;
  tenXuatXu?: string | null;
  theoDoiLo: boolean;
  isTaiSan: boolean;
  soKyTinhKhauHaoToiThieu: number;
  soKyTinhKhauHaoToiDa: number;
  lowerLimit: number;
  upperLimit: number;
  chiTietMoTa?: string | null;
}


export interface MatHangStatusDeleteModel {
  idMH: number;
  isDel: boolean;
  deletedBy?: number | null;
  deletedDate?: string | null;
}

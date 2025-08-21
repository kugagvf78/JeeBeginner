export interface InsurancePartnerDTO {
    id_DV: number;
    tenDonVi: string;
    diaChi: string;
    soDT: string;
    nguoiLienHe: string;
    ghiChu?: string;
    isDisable: boolean;

    selected?: boolean;
}

export interface InsurancePartnerModel {
    tenDonVi: string;
    diaChi: string;
    soDT: string;
    nguoiLienHe: string;
    ghiChu?: string;
}

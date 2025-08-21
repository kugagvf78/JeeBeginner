 
export interface PartnerDTO {
  readonlyowId: number;
  partnerName: string;
  parentID: number;
  note: string;
  contactName: string;
  contactPhone: string;
  contactEmail: string;
  code: string;
  isLock: boolean;
  joinDate: string;
  lockedNote: string;
  unLockNote: string;
  numberAccount: number;
  numberCustomer: number;
  [key: string]: any;
}

export class PartnerModel {
  rowId!: number;
  partnerName!: string;
  code!: string;
  joinDate!: string;
  contactName!: string;
  contactPhone!: string;
  contactEmail!: string;
  username!: string;
  password!: string;
  note!: string;
  parentID!: number;
  empty() {
    this.rowId = 0;
    this.partnerName = '';
    this.code = '';
    this.joinDate = '';
    this.contactName = '';
    this.contactPhone = '';
    this.contactEmail = '';
    this.username = '';
    this.note = '';
    this.password = '';
    this.parentID = -1;
  }

}

export interface PartnerFilterDTO {
  rowId: number;
  partnerName: string;
}

export interface CustomerModelDTO{
  RowID: number;
  Code: string;
  CompanyName: string;
  RegisterName: string;
  Address: string;
  Phone: string;
  RegisterDate: string;
  Status: number;
  Note: string;
  GiaHanDenNgay: string;
}

export class CustomerModel {
  RowID!: number;
  Code!: string;
  CompanyName!: string;
  RegisterName!: string;
  Address!: string;
  Phone!: string;
  RegisterDate!: string;
  Status!: number;
  Note!: string;
  Gender!: string;
  LinhVuc!: string;
  DeadlineDate!: string;
  AppID!: number[];
  SoLuongNhanSu!: number[];
  GoiSuDung!: number[];
  CurrentDBID!: number[];
  Email!: string;
  Username!: string;
  Password!: string;
  StaffID!: number;

  empty() {
    this.RowID = 0;
    this.Code = '';
    this.CompanyName = '';
    this.RegisterName = '';
    this.Address = '';
    this.Phone = '';
    this.RegisterDate = '';
    this.Status = 1;
    this.Note = '';
    this.Gender = '';
    this.LinhVuc = '';
    this.DeadlineDate = '';
    this.AppID = [];
    this.SoLuongNhanSu = [];
    this.GoiSuDung = [];
    this.CurrentDBID = [];
    this.Email = '';
    this.Username = '';
    this.Password = '';
    this.StaffID = 0;
  }
}


export class AppListDTO {
  appID!: number;
  appCode!: string;
  appName!: string;
  description!: string;
  backendURL!: string;
  aPIUrl!: string;
  releaseDate!: string;
  note!: string;
  currentVersion!: string;
  lastUpdate!: string;
  isDefaultApp!: boolean;
  soLuongNhanSu!: number;
  LstPakage: Pakage[] = [];
}

export class AppCustomerDTO {
  customerID!: number;
  appID!: number;
  endDate!: string;
  status!: boolean;
  note!: string;
  appName!: string;
  pakageTitle!: string;
}

export class CustomerAppStatusModel {
  customerID!: number;
  appID!: number;
  status!: boolean;
  note!: string;
  empty() {
    this.customerID = 0;
    this.appID = 0;
    this.status = true;
    this.note = '';
  }
}

export class CustomerResetPasswordModel {
  customerID!: number;
  oldPassword!: string;
  newPassword!: string;
  empty() {
    this.customerID = 0;
    this.oldPassword = '';
    this.newPassword = '';
  }
}

export class CustomerAppGiaHanModel {
  customerID!: number;
  endDate!: string;
  note!: string;
  lstAppCustomerID!: number[];

  empty() {
    this.customerID = 0;
    this.endDate = '';
    this.note = '';
    this.lstAppCustomerID = [];
  }
}

export class CustomerAddDeletAppModel {
  customerID!: number;
  endDate!: string;
  lstAddAppID!: number[];
  lstDeleteAppID!: number[];
  soLuongNhanSu!: number[];
  goiSuDung!: number[];
  empty() {
    this.customerID = 0;
    this.endDate = '';
    this.lstAddAppID = [];
    this.lstDeleteAppID = [];
    this.soLuongNhanSu = [];
    this.goiSuDung = [];
  }
}

export interface CustomerAppDTO {
  customerID: number;
  appID: number;
  appName: string;
  startDate: string;
  endDate: string;
  packageID: number;
  status: number;
  soLuongNhanSu: number;
}

export class CustomerAppAddNumberStaffModel {
  customerID!: number;
  lstCustomerAppDTO!: CustomerAppDTO[];

  empty() {
    this.customerID = 0;
    this.lstCustomerAppDTO = [];
  }
}

export class Pakage {
  rowID!: number;
  title!: string;
  limitedNumberOfProfile!: number;
  note!: string;
  isTrial!: boolean;
  numberOfDayLimit!: number;
  appID!: number;
}

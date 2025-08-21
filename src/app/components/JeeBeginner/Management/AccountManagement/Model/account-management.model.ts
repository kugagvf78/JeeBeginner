
import { AuthModel } from '../../../../../models/auth.model';

export interface LoginModel {
  username: string;
  password: string;
}

export class AccountModel {
  rowId!: number;
  partnerId!: number;
  gender!: string;
  fullname!: string;
  mobile!: string;
  email!: string;
  username!: string;
  isLock!: boolean;
  password!: string;
  note!: string;

  empty() {
    this.rowId = 0;
    this.partnerId = 0;
    this.gender = '';
    this.fullname = '';
    this.mobile = '';
    this.email = '';
    this.username = '';
    this.password = '';
    this.note = '';
  }
}

export interface AccountDTO {
  rowId: number;
  partnerName: string;
  username: string;
  fullname: string;
  mobile: string;
  createdDate: string;
  lastLogin: string;
  isLock: boolean;
  [key: string]: any;
}

export interface RegisterModel {
  rowId: number;
  partnerId?: number;
  gender?: number;
  fullname?: string;
  mobile?: string;
  email?: string;
  username?: string;
  password?: string;
  note?: string;
}

export interface UserDTO {
  id: number;
  username: string;
  fullName: string;
  firstname?: string;
  lastname?: string;
  role: string;
  isLock: boolean;
  isMasterAccount: boolean;
  roleId: number;
}

export class UserModel extends AuthModel {
  id!: number;
  username!: string;
  password!: string;
  fullname!: string;
  email!: string;
  pic!: string;
  roles!: number[];
  occupation!: string;
  companyName!: string;
  phone!: string;
  address?: string;
  socialNetworks?: string;
  // personal information
  firstname!: string;
  lastname!: string;
  website!: string;
  // account information
  language!: string;
  timeZone!: string;
  communication!: {
    email: boolean,
    sms: boolean,
    phone: boolean
  };
  // email settings
  emailSettings!: {
    emailNotification: boolean,
    sendCopyToPersonalEmail: boolean,
    activityRelatesEmail: {
      youHaveNewNotifications: boolean,
      youAreSentADirectMessage: boolean,
      someoneAddsYouAsAsAConnection: boolean,
      uponNewOrder: boolean,
      newMembershipApproval: boolean,
      memberRegistration: boolean
    },
    updatesFromKeenthemes: {
      newsAboutKeenthemesProductsAndFeatureUpdates: boolean,
      tipsOnGettingMoreOutOfKeen: boolean,
      thingsYouMissedSindeYouLastLoggedIntoKeen: boolean,
      newsAboutMetronicOnPartnerProductsAndOtherServices: boolean,
      tipsOnMetronicBusinessProducts: boolean
    }
  };

  setUser(user: any) {
    this.id = user.id;
    this.username = user.username || '';
    this.password = user.password || '';
    this.fullname = user.fullname || '';
    this.email = user.email || '';
    this.pic = user.pic || './assets/media/users/default.jpg';
    this.roles = user.roles || [];
    this.occupation = user.occupation || '';
    this.companyName = user.companyName || '';
    this.phone = user.phone || '';
    this.address = user.address;
    this.socialNetworks = user.socialNetworks;
  }
}

export class User {
  Id!: number;
  Username!: string;
  Fullname!: string;
  Role!: string;
  IsMasterAccount!: boolean;
}

export class AccountStatusModel {
  rowID!: number;
  isLock!: boolean;
  note!: string;

  empty() {
    this.rowID = 0;
    this.isLock = false;
    this.note = '';
  }
}

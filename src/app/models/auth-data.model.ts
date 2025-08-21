import {UserDTO} from '../components/JeeBeginner/Management/AccountManagement/Model/account-management.model';

export interface AuthData {
  user: UserDTO;
  token: string;
}
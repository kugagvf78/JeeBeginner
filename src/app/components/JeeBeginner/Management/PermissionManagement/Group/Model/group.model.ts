export interface GroupAccount {
    id_group: number;
    rowID: number;
    username: string;
    fullname: string;
}

export interface GroupPermit {
    id_Group: number;
    id_Permit: number;
    tenQuyen: string;
    edit?: boolean;
}

export interface GroupDTO {
    id_group: number;
    groupName?: string;
    dateCreated?: string;
    isAdmin?: boolean;
    accounts: GroupAccount[];
    permits: GroupPermit[];
    accountCount: number;
    permitCount: number;
}

export interface GroupModel {
    id_group: number;
    groupName?: string;
    isAdmin?: boolean;
}

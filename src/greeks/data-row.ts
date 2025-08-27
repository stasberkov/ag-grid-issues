export interface DataRow {
  account?: string;
  currency?: string;
  balance?: number;
  pl?: number;
  purchasingPower?: number;
}

export interface AccountChild {
  currency: string;
  balance: number;
  pl: number;
}

export interface AccountItem {
  account: string;
  currency: string;
  balance: number;
  pl: number;
  purchasingPower: number;
  children: AccountChild[];
}
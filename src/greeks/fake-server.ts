import { IServerSideGetRowsRequest } from "ag-grid-enterprise";
import { DataRow } from "./data-row";

import accData from "./acc-data.json";

export function createFakeServer() {
    const fakeServer = {
        getData: (request: IServerSideGetRowsRequest): DataRow[] => {
            if (request.groupKeys.length == 0) {
                return accData.map(x => {
                    const acc: DataRow = {
                        account: x.account,
                        balance: x.balance,
                        currency: x.currency,
                        pl: x.pl,
                        purchasingPower: x.purchasingPower,
                    }
                    return acc;
                });
            }

            // account is specified, need to find acc and return its children.
            const accKey = request.groupKeys[0];

            const account = accData.find(x => x.account == accKey);
            if (!account) {
                return [];
            }

            return account.children.map(x => {
                const res: DataRow = {
                    currency: x.currency,
                    balance: x.balance,
                    pl: x.pl,
                };
                return res;
            });
        },
    };
    return fakeServer;
}

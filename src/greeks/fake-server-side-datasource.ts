import { IServerSideDatasource, IServerSideGetRowsParams, IServerSideGetRowsRequest } from 'ag-grid-community';
import { DataRow } from './data-row';

import accData from "./acc-data.json";

export class FakeServerSideDatasource implements IServerSideDatasource {
    public getRows(params: IServerSideGetRowsParams) {
        console.log("ServerSideDatasource.getRows: request = ", params.request);
        const request = params.request;
        const allRows = this.getUncutData(request);
        const doingInfinite = request.startRow != null && request.endRow != null;
        const result = doingInfinite
            ? {
                rowData: allRows.slice(request.startRow, request.endRow),
                rowCount: allRows.length,
            }
            : { rowData: allRows };
        console.log("getRows: result = ", result);
        setTimeout(() => {
            params.success(result);
        }, 500);
    }

    private getUncutData(request: IServerSideGetRowsRequest): DataRow[] {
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
    }
}

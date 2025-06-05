import { IServerSideDatasource, IServerSideGetRowsParams, IServerSideGetRowsRequest } from 'ag-grid-community';
import { DataRow } from './data-row';

import accData from "./acc-data.json";

export class FakeServerSideDatasource implements IServerSideDatasource {
    public getRows(params: IServerSideGetRowsParams) {
        console.log("getRows: request = ", params.request);
        const request = params.request;
        this.fix10653(request);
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

    // Adjust sortModel: replace "ag-Grid-AutoColumn" with "account"
    // workaround for https://github.com/ag-grid/ag-grid/issues/10653
    private fix10653(request: IServerSideGetRowsRequest) {
        if (request.sortModel) {
            request.sortModel = request.sortModel.map(sortCol => ({
                ...sortCol,
                colId: sortCol.colId === "ag-Grid-AutoColumn" ? "account" : sortCol.colId
            }));
        }
    }

    private getUncutData(request: IServerSideGetRowsRequest): DataRow[] {
        let data: DataRow[];

        if (request.groupKeys.length == 0) {
            data = accData.map(x => {
                const acc: DataRow = {
                    account: x.account,
                    balance: x.balance,
                    currency: x.currency,
                    pl: x.pl,
                    purchasingPower: x.purchasingPower,
                }
                return acc;
            });
        } else {
            // account is specified, need to find acc and return its children.
            const accKey = request.groupKeys[0];

            const account = accData.find(x => x.account == accKey);
            if (!account) {
                return [];
            }

            data = account.children.map(x => {
                const res: DataRow = {
                    currency: x.currency,
                    balance: x.balance,
                    pl: x.pl,
                };
                return res;
            });
        }

        this.sortResult(request, data);

        return data;
    }

    private sortResult(request: IServerSideGetRowsRequest, data: DataRow[]) {
        if (request.sortModel && request.sortModel.length > 0) {
            data.sort((a, b) => {
                for (const sortCol of request.sortModel) {
                    const field = sortCol.colId as keyof DataRow;
                    const valueA = a[field];
                    const valueB = b[field];

                    let result = 0;

                    if (valueA == null && valueB == null) {
                        result = 0;
                    } else if (valueA == null) {
                        result = -1;
                    } else if (valueB == null) {
                        result = 1;
                    } else if (typeof valueA === 'string' && typeof valueB === 'string') {
                        result = valueA.localeCompare(valueB);
                    } else if (typeof valueA === 'number' && typeof valueB === 'number') {
                        result = valueA - valueB;
                    } else {
                        result = String(valueA).localeCompare(String(valueB));
                    }

                    if (result !== 0) {
                        return sortCol.sort === 'desc' ? -result : result;
                    }
                }
                return 0;
            });
        }
    }
}

import { IServerSideDatasource, IServerSideGetRowsParams, IServerSideGetRowsRequest } from 'ag-grid-community';
import { DataRow } from './data-row';

import accData from "./acc-data.json";
import { Subject } from 'rxjs';

export interface BalanceUpdate {
    route?: string[];
    add?: Partial<DataRow>[];
    update?: Partial<DataRow>[];
    remove?: Partial<DataRow>[];
}

export class FakeServerSideDatasource implements IServerSideDatasource {
    private readonly rowsProvidedSubject = new Subject<void>();
    public readonly rowsProvided = this.rowsProvidedSubject.asObservable();

    private readonly balanceUpdatesSubject = new Subject<BalanceUpdate[]>();
    public readonly balanceUpdates = this.balanceUpdatesSubject.asObservable();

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
            this.rowsProvidedSubject.next();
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

        data = this.filterResult(request, data);

        // sort only top rows
        if (request.groupKeys.length == 0) {
            this.sortResult(request, data);
        }

        return data;
    }

    private filterResult(request: IServerSideGetRowsRequest, data: DataRow[]): DataRow[] {
        if (!request.filterModel || Object.keys(request.filterModel).length === 0) {
            return data;
        }

        // filter only 1st level, do not filter in 2nd (currencies).
        if (request.groupKeys?.length != 0) { return data; }

        return data.filter(row => {
            for (const [colId, filterCondition] of Object.entries(request.filterModel!)) {
                const field = colId as keyof DataRow;
                const value = row[field];

                if (!this.passesFilter(value, filterCondition)) {
                    return false;
                }
            }
            return true;
        });
    }

    private passesFilter(value: any, filterCondition: any): boolean {
        if (!filterCondition) return true;

        const filterType = filterCondition.filterType || filterCondition.type;

        switch (filterType) {
            case 'text':
                return this.passesTextFilter(value, filterCondition);
            case 'number':
                return this.passesNumberFilter(value, filterCondition);
            case 'set':
                return this.passesSetFilter(value, filterCondition);
            default:
                // Handle simple filter (legacy format)
                if (filterCondition.filter !== undefined) {
                    return this.passesTextFilter(value, filterCondition);
                }
                return true;
        }
    }

    private passesTextFilter(value: any, filterCondition: any): boolean {
        const filterValue = filterCondition.filter;
        if (filterValue === undefined || filterValue === null || filterValue === '') {
            return true;
        }

        const stringValue = String(value || '').toLowerCase();
        const filterString = String(filterValue).toLowerCase();
        const filterType = filterCondition.type || 'contains';

        switch (filterType) {
            case 'equals':
                return stringValue === filterString;
            case 'notEqual':
                return stringValue !== filterString;
            case 'contains':
                return stringValue.includes(filterString);
            case 'notContains':
                return !stringValue.includes(filterString);
            case 'startsWith':
                return stringValue.startsWith(filterString);
            case 'endsWith':
                return stringValue.endsWith(filterString);
            default:
                return stringValue.includes(filterString);
        }
    }

    private passesNumberFilter(value: any, filterCondition: any): boolean {
        const numValue = Number(value);
        const filterValue = Number(filterCondition.filter);

        if (isNaN(numValue) || isNaN(filterValue)) {
            return true;
        }

        const filterType = filterCondition.type || 'equals';

        switch (filterType) {
            case 'equals':
                return numValue === filterValue;
            case 'notEqual':
                return numValue !== filterValue;
            case 'lessThan':
                return numValue < filterValue;
            case 'lessThanOrEqual':
                return numValue <= filterValue;
            case 'greaterThan':
                return numValue > filterValue;
            case 'greaterThanOrEqual':
                return numValue >= filterValue;
            case 'inRange':
                const filterTo = Number(filterCondition.filterTo);
                return numValue >= filterValue && numValue <= filterTo;
            default:
                return numValue === filterValue;
        }
    }

    private passesSetFilter(value: any, filterCondition: any): boolean {
        const values = filterCondition.values;
        if (!values || !Array.isArray(values)) {
            return true;
        }
        return values.includes(String(value));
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

    public startBalanceSimulation() {
        setInterval(() => {
            this.simulateBalanceChange();
        }, 2000);
    }

    private simulateBalanceChange() {
        const updates: BalanceUpdate[] = [];

        for (let i = 1; i <= 58; i++) {
            const accountId = `acc${i}`;

            // Update top-level account balances (route with single account ID)
            updates.push({
                // route: [accountId],
                update: [{
                    account: accountId,
                    balance: Math.max(0, Math.random() * 10000000),
                    pl: (Math.random() - 0.5) * 10000,
                    purchasingPower: Math.max(0, Math.random() * 1000000)
                }]
            });
        }

        if (updates.length > 0) {
            this.balanceUpdatesSubject.next(updates);
            console.log(`Generated ${updates.length} top-level balance updates for all accounts`);
        }
    }
}

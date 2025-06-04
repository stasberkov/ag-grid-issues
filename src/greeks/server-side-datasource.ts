import { IServerSideDatasource, IServerSideGetRowsParams } from 'ag-grid-community';

export function createServerSideDatasource(fakeServer: any) {
    const dataSource: IServerSideDatasource = {
        getRows: (params: IServerSideGetRowsParams) => {
            console.log("ServerSideDatasource.getRows: request = ", params.request);
            const request = params.request;
            const allRows = fakeServer.getData(request);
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
        },
    };
    return dataSource;
}

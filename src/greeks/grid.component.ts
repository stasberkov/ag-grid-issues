import { ChangeDetectionStrategy, ChangeDetectorRef, Component, inject, OnInit } from '@angular/core';
import { AgGridAngular, } from "ag-grid-angular";

import {
    ClientSideRowModelModule,
    ColDef,
    ModuleRegistry,
    NumberEditorModule,
    NumberFilterModule,
    TextEditorModule,
    TextFilterModule,
    themeAlpine,
    colorSchemeDark,
    ValidationModule,
    IAggFunc,
    GridReadyEvent,
    IsServerSideGroupOpenByDefaultParams,
    IsServerSideGroup,
    GetServerSideGroupKey,
    RowModelType,
    ICellRendererParams,
    IServerSideGetRowsRequest,
    GridApi
} from 'ag-grid-community';
import {
    ColumnMenuModule,
    ColumnsToolPanelModule,
    ContextMenuModule,
    ServerSideRowModelApiModule,
    ServerSideRowModelModule,
    TreeDataModule,
} from 'ag-grid-enterprise';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { DataRow } from './data-row';
import { HttpClient } from '@angular/common/http';
import { createServerSideDatasource } from './server-side-datasource';
import { createFakeServer } from './fake-server';

ModuleRegistry.registerModules([
    ColumnsToolPanelModule,
    TreeDataModule,
    ColumnMenuModule,
    ContextMenuModule,
    ServerSideRowModelModule,
    ServerSideRowModelApiModule,
    ValidationModule
]);

@Component({
    selector: 'app-grid',
    templateUrl: './grid.component.html',
    standalone: true,
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [
        AgGridAngular, FormsModule, CommonModule,
    ],
    styleUrls: ['./grid.component.scss']
})
export class GridComponent {
    public theme = themeAlpine.withPart(colorSchemeDark);
    public columnDefs: ColDef<DataRow>[] = [
        { field: "account", rowGroup: true, hide: true },
        { field: "currency" },
        { field: "balance" },
        { field: "purchasingPower" },
        { field: "pl" },
    ];

    private gridApi!: GridApi;

    defaultColDef: ColDef<DataRow> = {
        width: 235,
        flex: 1,
        sortable: false,
    };

    autoGroupColumnDef: ColDef = {
        field: "account",
        headerName: "Account",
    };
    rowModelType: RowModelType = "serverSide";
    cacheBlockSize = 10;
    isServerSideGroup: IsServerSideGroup = (dataItem: DataRow) => {
        // indicate if node is a group
        return dataItem.account != null;
    };

    getServerSideGroupKey: GetServerSideGroupKey = (dataItem: any) => {
        // specify which group key to use
        return dataItem.account;
    };

    rowData!: any[];

    constructor(private http: HttpClient) { }

    refreshCache(route: string[]) {
        this.gridApi.refreshServerSide({ route: route, purge: true });
    }

    onGridReady(params: GridReadyEvent) {
        this.gridApi = params.api;

        const fakeServer = createFakeServer();
        const datasource = createServerSideDatasource(fakeServer);
        params.api!.setGridOption("serverSideDatasource", datasource);
    }
}

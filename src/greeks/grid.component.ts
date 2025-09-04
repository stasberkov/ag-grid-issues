import { ChangeDetectionStrategy, Component } from '@angular/core';
import { AgGridAngular } from "ag-grid-angular";

import {
    ColDef,
    ModuleRegistry,
    themeAlpine,
    colorSchemeDark,
    ValidationModule,
    GridReadyEvent,
    IsServerSideGroup,
    GetServerSideGroupKey,
    RowModelType,
    GridApi,
    TextFilterModule,
    ScrollApiModule,
    NumberFilterModule,
    GetRowIdFunc
} from 'ag-grid-community';
import {
    ColumnMenuModule,
    ColumnsToolPanelModule,
    ContextMenuModule,
    ServerSideRowModelApiModule,
    ServerSideRowModelModule,
    RowApiModule,
    TreeDataModule,
} from 'ag-grid-enterprise';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';

import { DataRow } from './data-row';
import { FakeServerSideDatasource, BalanceUpdate } from './fake-server-side-datasource';

ModuleRegistry.registerModules([
    ColumnsToolPanelModule,
    TreeDataModule,
    ColumnMenuModule,
    ScrollApiModule,
    RowApiModule,
    ContextMenuModule,
    ServerSideRowModelModule,
    ServerSideRowModelApiModule,
    TextFilterModule,
    NumberFilterModule,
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
        // { field: "account", rowGroup: true, hide: true, sortable: true },
        { field: "currency", sortable: true, filter: false },
        { field: "balance", sortable: true, filter: "agNumberColumnFilter" },
        { field: "purchasingPower", sortable: true, filter: "agNumberColumnFilter" },
        { field: "pl", sortable: true, filter: "agNumberColumnFilter" },
    ];

    private gridApi!: GridApi;

    public defaultColDef: ColDef<DataRow> = {
        width: 235,
        flex: 1,
        sortable: false,
        floatingFilter: true,
        filter: false,
    };

    public autoGroupColumnDef: ColDef = {
        field: "account",
        headerName: "Account",
        sortable: true,
        colId: "account",
    };

    public rowModelType: RowModelType = "serverSide";

    public cacheBlockSize = 20;

    public isServerSideGroup: IsServerSideGroup = (dataItem: DataRow) => {
        // indicate if node is a group
        return dataItem.account != null;
    };

    public getServerSideGroupKey: GetServerSideGroupKey = (dataItem: any) => {
        // specify which group key to use
        return dataItem.account;
    };

    public getRowId: GetRowIdFunc<DataRow> = (params) => {
        // For account level rows (group rows)
        if (params.data.account) {
            return params.data.account;
        }
        // For currency level rows (leaf rows)
        // Use combination of parent account and currency as unique ID
        const parentRoute = params.parentKeys?.join('-') || 'root';
        return `${parentRoute}-${params.data.currency}`;
    };

    public onGoToEnd() {
        const rowCount = this.gridApi.getDisplayedRowCount();
        if (rowCount > 0) {
            this.gridApi.ensureIndexVisible(rowCount - 1, 'bottom');
        }
    }

    public onDelete() {
        for (let i = 1; i <= 10; i++) {
            this.datasource.deleteAcc("acc" + i);
        }
    }

    public onAdd() {
        this.datasource.addAcc("acc6");
    }

    public onRefresh() {
        this.gridApi.refreshServerSide();
        this.gridApi.refreshServerSide({ route: ["acc10"] })
        console.log("Refresh");
    }

    private readonly datasource = new FakeServerSideDatasource();

    public onGridReady(params: GridReadyEvent) {
        this.gridApi = params.api;

        this.datasource.rowsProvided.subscribe(() => {
            const cache = this.gridApi.getCacheBlockState();
            console.log("cache = ", cache);
        });

        // Subscribe to balance updates and apply them to the grid
        this.datasource.balanceUpdates.subscribe((updates: BalanceUpdate[]) => {
            updates.forEach(update => {
                this.gridApi.applyServerSideTransaction({
                    route: update.route,
                    add: update.add,
                    addIndex: update.addIndex,
                    update: update.update,
                    remove: update.remove
                });
            });
            console.log(`Applied balance updates to grid`, updates);
        });

        params.api!.setGridOption("serverSideDatasource", this.datasource);

        // Start balance simulation
        // datasource.startBalanceSimulation();
    }
}

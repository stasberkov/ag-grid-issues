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
  IServerSideDatasource,
  IServerSideGetRowsParams,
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
import accData from "./acc-data.json";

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
  // isServerSideGroupOpenByDefault: (
  //   params: IsServerSideGroupOpenByDefaultParams,
  // ) => boolean = (params: IsServerSideGroupOpenByDefaultParams) => {
  //   const isKathrynPowers =
  //     params.rowNode.level == 0 && params.data.employeeName == "Kathryn Powers";
  //   const isMabelWard =
  //     params.rowNode.level == 1 && params.data.employeeName == "Mabel Ward";
  //   return isKathrynPowers || isMabelWard;
  // };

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

    const fakeServer = createFakeServer(accData);
    const datasource = createServerSideDatasource(fakeServer);
    params.api!.setGridOption("serverSideDatasource", datasource);

    // this.http

    //   .get<any[]>("https://www.ag-grid.com/example-assets/tree-data.json")
    //   .subscribe((data) => {
    //     const fakeServer = createFakeServer(data);
    //     const datasource = createServerSideDatasource(fakeServer);
    //     params.api!.setGridOption("serverSideDatasource", datasource);
    //   });
  }
}

function createFakeServer(fakeServerData: any[]) {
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

      // function extractRowsFromData(groupKeys: string[], data: any[]): any {
      //   if (groupKeys.length === 0) {
      //     return data.map(function (d) {
      //       return {
      //         group: !!d.underlings,
      //         employeeId: d.employeeId + "",
      //         employeeName: d.employeeName,
      //         employmentType: d.employmentType,
      //         startDate: d.startDate,
      //       };
      //     });
      //   }
      //   const key = groupKeys[0];
      //   for (let i = 0; i < data.length; i++) {
      //     if (data[i].employeeName === key) {
      //       return extractRowsFromData(
      //         groupKeys.slice(1),
      //         data[i].underlings.slice(),
      //       );
      //     }
      //   }
      // }
      // return extractRowsFromData(request.groupKeys, fakeServerData);
    },
  };
  return fakeServer;
}

function createServerSideDatasource(fakeServer: any) {
  const dataSource: IServerSideDatasource = {
    getRows: (params: IServerSideGetRowsParams) => {
      console.log("ServerSideDatasource.getRows: params = ", params);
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
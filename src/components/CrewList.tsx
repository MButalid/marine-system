import React, { useMemo } from 'react';
import { AgGridReact } from 'ag-grid-react';
import { type ColDef, type RowClickedEvent } from 'ag-grid-community';
import { useCrewStore } from '../stores/crewStore';
import { useLookupStore } from '../stores/lookupStore';
import { useOrgStore } from '../stores/orgStore';
import { AddRegular } from '@fluentui/react-icons';

// Custom cell renderers
const PhotoCellRenderer: React.FC<any> = (params) => {
  if (!params.value) return null;
  return (
    <div className="flex items-center justify-center h-full py-0.5">
      <img
        src={params.value}
        alt="Crew headshot"
        className="h-6 w-6 rounded-full object-cover border border-gray-300 shadow-sm"
      />
    </div>
  );
};

const StatusCellRenderer: React.FC<any> = (params) => {
  const val = params.value;
  let classes = 'bg-gray-100 text-gray-700 border-gray-300';
  let label = 'Signed Off';

  if (val === 'active') {
    classes = 'bg-green-50 border-green-200 text-green-700';
    label = 'Active';
  } else if (val === 'on_leave') {
    classes = 'bg-amber-50 border-amber-200 text-amber-700';
    label = 'On Leave';
  }

  return (
    <div className="flex items-center h-full select-none">
      <span className={`px-2 py-0.5 border text-[10px] font-bold uppercase tracking-wide ${classes}`}>
        {label}
      </span>
    </div>
  );
};

export const CrewList: React.FC = () => {
  const { crewMembers, activeFilter, setSelectedCrewId, setDrawerOpen } = useCrewStore();
  const { ranks, nationalities } = useLookupStore();
  const { companies } = useOrgStore();

  // Combine store data to populate the grid
  const rowData = useMemo(() => {
    return crewMembers.map((member) => {
      const rankObj = ranks.find((r) => r.id === member.rankId);
      const natObj = nationalities.find((n) => n.id === member.nationalityId);
      const compObj = companies.find((c) => c.id === member.companyId);

      return {
        ...member,
        rankName: rankObj ? rankObj.name : 'Unknown Rank',
        natName: natObj ? `${natObj.country} (${natObj.isoCode})` : 'Unknown NAT',
        companyName: compObj ? compObj.name : 'Unknown Company',
      };
    });
  }, [crewMembers, ranks, nationalities, companies]);

  // Filter grid rows based on left sidebar selection
  const filteredRowData = useMemo(() => {
    const today = new Date();
    return rowData.filter((member) => {
      if (activeFilter === 'active') {
        return member.status === 'active';
      }
      if (activeFilter === 'leave') {
        return member.status === 'on_leave';
      }
      if (activeFilter === 'docs-expiring') {
        // Expiry check: Check passport, seaman's book, or any attached documents
        const checkExpiry = (dateStr: string) => {
          if (!dateStr) return false;
          const expDate = new Date(dateStr);
          const diffDays = Math.ceil((expDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
          return diffDays <= 90; // <=90 days includes Expired and Expiring soon
        };

        const hasExpiringPass = checkExpiry(member.passportExpiry);
        const hasExpiringSb = checkExpiry(member.seamansBookExpiry);
        const hasExpiringDocs = member.documents.some((doc) => checkExpiry(doc.expiryDate));

        return hasExpiringPass || hasExpiringSb || hasExpiringDocs;
      }
      return true;
    });
  }, [rowData, activeFilter]);

  // Column definitions matching original Adonis layout
  const columnDefs = useMemo<ColDef[]>(() => [
    { field: 'pin', headerName: 'PIN', width: 80, sortable: true, filter: 'agTextColumnFilter', pinned: 'left' },
    { field: 'photo', headerName: 'Photo', width: 60, cellRenderer: PhotoCellRenderer, sortable: false, filter: false },
    { field: 'fullName', headerName: 'Name', width: 180, sortable: true, filter: 'agTextColumnFilter', pinned: 'left' },
    { field: 'rankName', headerName: 'Rank', width: 140, sortable: true, filter: 'agTextColumnFilter' },
    { field: 'natName', headerName: 'NAT', width: 120, sortable: true, filter: 'agTextColumnFilter' },
    { field: 'companyName', headerName: 'Org. Name', width: 185, sortable: true, filter: 'agTextColumnFilter' },
    { field: 'status', headerName: 'Status', width: 100, cellRenderer: StatusCellRenderer, sortable: true, filter: 'agTextColumnFilter' },
    { field: 'birthdate', headerName: 'Birthdate', width: 110, sortable: true, filter: 'agDateColumnFilter' },
    { field: 'phone', headerName: 'Phone', width: 130, sortable: true, filter: 'agTextColumnFilter' },
    { field: 'personalIdNo', headerName: 'Personal ID No', width: 120, sortable: true, filter: 'agTextColumnFilter' },
    { field: 'passportNo', headerName: 'Passport No', width: 120, sortable: true, filter: 'agTextColumnFilter' },
    { field: 'passportExpiry', headerName: 'Passport Expiry', width: 120, sortable: true, filter: 'agDateColumnFilter' },
  ], []);

  const onRowClicked = (event: RowClickedEvent) => {
    if (event.data) {
      setSelectedCrewId(event.data.id);
      setDrawerOpen(true);
    }
  };

  const handleAddCrewClick = () => {
    setSelectedCrewId(null);
    setDrawerOpen(true);
  };

  return (
    <div className="flex-1 flex flex-col h-full bg-white select-text">
      
      {/* Dense Grid Action Sub-bar */}
      <div className="h-9 px-3 bg-gray-100 border-b border-gray-300 flex items-center justify-between select-none">
        <div className="flex items-center space-x-2 text-xs text-gray-500">
          <span>Active filter: <strong className="text-gray-700 uppercase">{activeFilter}</strong></span>
          <span className="text-gray-300">|</span>
          <span>Records count: <strong className="text-gray-700">{filteredRowData.length}</strong></span>
        </div>
        <button
          onClick={handleAddCrewClick}
          className="flex items-center space-x-1 px-2.5 py-1 bg-primary hover:bg-primary-dark text-white text-xs font-semibold cursor-pointer shadow-sm"
        >
          <AddRegular className="h-3.5 w-3.5" />
          <span>Add New Crew</span>
        </button>
      </div>

      {/* AG Grid Container */}
      <div className="flex-1 overflow-hidden relative">
        <div className="ag-theme-alpine absolute inset-0">
          <AgGridReact
            theme="legacy"
            rowData={filteredRowData}
            columnDefs={columnDefs}
            rowSelection="single"
            onRowClicked={onRowClicked}
            animateRows={true}
            headerHeight={28}
            rowHeight={28}
          />
        </div>
      </div>
      
    </div>
  );
};

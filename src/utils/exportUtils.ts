import { useCrewStore } from '../stores/crewStore';
import { useRotationStore } from '../stores/rotationStore';
import { useCrewChangeStore } from '../stores/crewChangeStore';
import { useLookupStore } from '../stores/lookupStore';
import { useOrgStore } from '../stores/orgStore';

// Helper: Escape CSV string values
const escapeCSVValue = (val: string): string => {
  const escaped = String(val === null || val === undefined ? '' : val).replace(/"/g, '""');
  if (escaped.includes(',') || escaped.includes('\n') || escaped.includes('\r') || escaped.includes('"')) {
    return `"${escaped}"`;
  }
  return escaped;
};

// Helper: Trigger CSV download in browser
const downloadCSVFile = (csvContent: string, fileName: string) => {
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.setAttribute('href', url);
  link.setAttribute('download', fileName);
  link.style.visibility = 'hidden';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};

// Main Exporter
export const exportToCSV = (activeTabId: string) => {
  const crewMembers = useCrewStore.getState().crewMembers;
  const rotations = useRotationStore.getState().rotations;
  const crewChanges = useCrewChangeStore.getState().crewChanges;
  const { ranks, nationalities, ports, documentTypes, certificateTypes } = useLookupStore.getState();
  const { companies } = useOrgStore.getState();

  let csvContent = '';
  let fileName = 'adonis_export.csv';

  switch (activeTabId) {
    case 'crew-list': {
      fileName = 'crew_list_export.csv';
      const headers = ['PIN', 'Full Name', 'Rank', 'Nationality', 'Vessel Pool', 'Status', 'Birthdate', 'Phone', 'Personal ID No', 'Passport No', 'Passport Expiry', 'Seamans Book No', 'Seamans Book Expiry'];
      csvContent += headers.map(escapeCSVValue).join(',') + '\n';
      
      crewMembers.forEach((crew) => {
        const rankName = ranks.find((r) => r.id === crew.rankId)?.name || 'Unknown Rank';
        const natName = nationalities.find((n) => n.id === crew.nationalityId)?.country || 'Unknown Nationality';
        const companyName = companies.find((c) => c.id === crew.companyId)?.name || 'Unknown Company';
        
        const row = [
          crew.pin,
          crew.fullName,
          rankName,
          natName,
          companyName,
          crew.status,
          crew.birthdate,
          crew.phone,
          crew.personalIdNo,
          crew.passportNo,
          crew.passportExpiry,
          crew.seamansBookNo,
          crew.seamansBookExpiry
        ];
        csvContent += row.map(escapeCSVValue).join(',') + '\n';
      });
      break;
    }

    case 'rotation-plan': {
      fileName = 'rotations_export.csv';
      const headers = ['Crew Member', 'Rank', 'Vessel Pool/Company', 'Start Date', 'End Date', 'Status', 'Planning Notes'];
      csvContent += headers.map(escapeCSVValue).join(',') + '\n';

      rotations.forEach((rot) => {
        const crew = crewMembers.find((m) => m.id === rot.crewId);
        const crewName = crew ? crew.fullName : 'Unknown Crew';
        const rankName = crew ? (ranks.find((r) => r.id === crew.rankId)?.name || 'Unknown Rank') : '';
        const companyName = companies.find((c) => c.id === rot.companyId)?.name || 'Unknown Pool';

        const row = [
          crewName,
          rankName,
          companyName,
          rot.startDate,
          rot.endDate,
          rot.status,
          rot.notes
        ];
        csvContent += row.map(escapeCSVValue).join(',') + '\n';
      });
      break;
    }

    case 'crew-change': {
      fileName = 'crew_change_export.csv';
      const headers = ['Crew Member', 'Rank', 'Vessel Pool', 'Type', 'Date', 'Port Location', 'Status', 'Flight Details', 'Travel Agent', 'Logistics Notes'];
      csvContent += headers.map(escapeCSVValue).join(',') + '\n';

      crewChanges.forEach((rec) => {
        const crew = crewMembers.find((m) => m.id === rec.crewId);
        const crewName = crew ? crew.fullName : 'Unknown Crew';
        const rankName = crew ? (ranks.find((r) => r.id === crew.rankId)?.name || 'Unknown Rank') : '';
        const companyName = companies.find((c) => c.id === rec.companyId)?.name || 'Unknown Pool';
        const portName = ports.find((p) => p.id === rec.portId)?.name || 'Unknown Port';

        const row = [
          crewName,
          rankName,
          companyName,
          rec.type === 'sign_on' ? 'Sign-On' : 'Sign-Off',
          rec.date,
          portName,
          rec.status,
          rec.flightDetails,
          rec.travelAgent,
          rec.notes
        ];
        csvContent += row.map(escapeCSVValue).join(',') + '\n';
      });
      break;
    }

    case 'ranks-lookup': {
      fileName = 'ranks_lookup_export.csv';
      csvContent += ['Rank Name', 'Category'].map(escapeCSVValue).join(',') + '\n';
      ranks.forEach((r) => {
        csvContent += [r.name, r.category].map(escapeCSVValue).join(',') + '\n';
      });
      break;
    }

    case 'nationalities-lookup': {
      fileName = 'nationalities_lookup_export.csv';
      csvContent += ['Country', '2-Letter ISO Code'].map(escapeCSVValue).join(',') + '\n';
      nationalities.forEach((n) => {
        csvContent += [n.country, n.isoCode].map(escapeCSVValue).join(',') + '\n';
      });
      break;
    }

    case 'ports-lookup': {
      fileName = 'ports_lookup_export.csv';
      csvContent += ['Port Name', 'Country', 'UN LOCODE'].map(escapeCSVValue).join(',') + '\n';
      ports.forEach((p) => {
        csvContent += [p.name, p.country, p.locode].map(escapeCSVValue).join(',') + '\n';
      });
      break;
    }

    case 'doc-types-lookup': {
      fileName = 'document_types_lookup_export.csv';
      csvContent += ['Document Name', 'Expiry Tracked', 'Mandatory'].map(escapeCSVValue).join(',') + '\n';
      documentTypes.forEach((d) => {
        csvContent += [d.name, d.expiryTracked ? 'Yes' : 'No', d.required ? 'Yes' : 'No'].map(escapeCSVValue).join(',') + '\n';
      });
      break;
    }

    case 'cert-types-lookup': {
      fileName = 'certificate_types_lookup_export.csv';
      csvContent += ['Certificate Name', 'Expiry Tracked', 'Mandatory'].map(escapeCSVValue).join(',') + '\n';
      certificateTypes.forEach((c) => {
        csvContent += [c.name, c.expiryTracked ? 'Yes' : 'No', c.required ? 'Yes' : 'No'].map(escapeCSVValue).join(',') + '\n';
      });
      break;
    }

    default:
      alert('The active view does not contain a exportable grid table.');
      return;
  }

  downloadCSVFile(csvContent, fileName);
};

// Main Printer
export const printDataset = (activeTabId: string) => {
  const crewMembers = useCrewStore.getState().crewMembers;
  const rotations = useRotationStore.getState().rotations;
  const crewChanges = useCrewChangeStore.getState().crewChanges;
  const { ranks, nationalities, ports, documentTypes, certificateTypes } = useLookupStore.getState();
  const { name: orgName } = useOrgStore.getState();
  const { companies } = useOrgStore.getState();

  let title = 'Adonis Export Report';
  let headerCols: string[] = [];
  let rowsMarkup = '';

  switch (activeTabId) {
    case 'crew-list': {
      title = 'Crew List Directory';
      headerCols = ['PIN', 'Crew Member', 'Rank', 'Nationality', 'Status', 'Phone', 'Passport Expiry'];
      
      crewMembers.forEach((crew) => {
        const rankName = ranks.find((r) => r.id === crew.rankId)?.name || 'Unknown Rank';
        const natName = nationalities.find((n) => n.id === crew.nationalityId)?.country || 'Unknown NAT';
        
        rowsMarkup += `
          <tr>
            <td><strong>${crew.pin}</strong></td>
            <td>${crew.fullName}</td>
            <td>${rankName}</td>
            <td>${natName}</td>
            <td style="text-transform: uppercase; font-weight: bold; color: ${crew.status === 'active' ? '#137333' : '#b06000'}">${crew.status.replace('_', ' ')}</td>
            <td>${crew.phone || '—'}</td>
            <td>${crew.passportExpiry || '—'}</td>
          </tr>
        `;
      });
      break;
    }

    case 'rotation-plan': {
      title = 'Vessel Rotations & Schedules';
      headerCols = ['Crew Member', 'Rank', 'Assigned Vessel Pool', 'Start Date', 'End Date', 'Status'];

      rotations.forEach((rot) => {
        const crew = crewMembers.find((m) => m.id === rot.crewId);
        const crewName = crew ? crew.fullName : 'Unknown Crew';
        const rankName = crew ? (ranks.find((r) => r.id === crew.rankId)?.name || 'Unknown Rank') : '';
        const companyName = companies.find((c) => c.id === rot.companyId)?.name || 'Unknown Pool';

        rowsMarkup += `
          <tr>
            <td><strong>${crewName}</strong></td>
            <td>${rankName}</td>
            <td>${companyName}</td>
            <td>${rot.startDate}</td>
            <td>${rot.endDate}</td>
            <td><span class="badge badge-${rot.status}">${rot.status}</span></td>
          </tr>
        `;
      });
      break;
    }

    case 'crew-change': {
      title = 'Crew Change transits & Travel Logistics';
      headerCols = ['Crew Member', 'Rank', 'Type', 'Date', 'Port Location', 'Status', 'Flight Details'];

      crewChanges.forEach((rec) => {
        const crew = crewMembers.find((m) => m.id === rec.crewId);
        const crewName = crew ? crew.fullName : 'Unknown Crew';
        const rankName = crew ? (ranks.find((r) => r.id === crew.rankId)?.name || 'Unknown Rank') : '';
        const portName = ports.find((p) => p.id === rec.portId)?.name || 'Unknown Port';

        rowsMarkup += `
          <tr>
            <td><strong>${crewName}</strong></td>
            <td>${rankName}</td>
            <td><span class="badge ${rec.type === 'sign_on' ? 'badge-completed' : 'badge-signoff'}">${rec.type === 'sign_on' ? 'Sign-On' : 'Sign-Off'}</span></td>
            <td>${rec.date}</td>
            <td>${portName}</td>
            <td><span class="badge badge-${rec.status}">${rec.status}</span></td>
            <td>${rec.flightDetails || '—'}</td>
          </tr>
        `;
      });
      break;
    }

    case 'ranks-lookup': {
      title = 'Ranks Reference Registry';
      headerCols = ['Rank Name', 'Department Category'];
      ranks.forEach((r) => {
        rowsMarkup += `<tr><td><strong>${r.name}</strong></td><td style="text-transform: uppercase">${r.category}</td></tr>`;
      });
      break;
    }

    case 'nationalities-lookup': {
      title = 'Nationalities Reference Registry';
      headerCols = ['Country Name', 'ISO 2-Letter Code'];
      nationalities.forEach((n) => {
        rowsMarkup += `<tr><td><strong>${n.country}</strong></td><td>${n.isoCode}</td></tr>`;
      });
      break;
    }

    case 'ports-lookup': {
      title = 'Ports Reference Registry';
      headerCols = ['Port Name', 'Country', 'UN LOCODE'];
      ports.forEach((p) => {
        rowsMarkup += `<tr><td><strong>${p.name}</strong></td><td>${p.country}</td><td><code>${p.locode}</code></td></tr>`;
      });
      break;
    }

    case 'doc-types-lookup': {
      title = 'Document Types Reference Registry';
      headerCols = ['Document Name', 'Expiry Tracking', 'Mandatory Required'];
      documentTypes.forEach((d) => {
        rowsMarkup += `<tr><td><strong>${d.name}</strong></td><td>${d.expiryTracked ? 'YES' : 'NO'}</td><td>${d.required ? 'YES' : 'NO'}</td></tr>`;
      });
      break;
    }

    case 'cert-types-lookup': {
      title = 'Certificate Types Reference Registry';
      headerCols = ['Certificate Name', 'Expiry Tracking', 'Mandatory Required'];
      certificateTypes.forEach((c) => {
        rowsMarkup += `<tr><td><strong>${c.name}</strong></td><td>${c.expiryTracked ? 'YES' : 'NO'}</td><td>${c.required ? 'YES' : 'NO'}</td></tr>`;
      });
      break;
    }

    default:
      alert('The active view is not printable.');
      return;
  }

  const printWindow = window.open('', '_blank');
  if (!printWindow) {
    alert('Pop-up blocked! Please enable pop-ups for this website to print reports.');
    return;
  }

  printWindow.document.write(`
    <html>
      <head>
        <title>Adonis Report - ${title}</title>
        <style>
          body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; color: #323130; margin: 40px; font-size: 11px; }
          .header { display: flex; justify-content: space-between; border-bottom: 2px solid #107c41; padding-bottom: 12px; margin-bottom: 20px; }
          .header h1 { font-size: 20px; margin: 0; color: #107c41; font-weight: bold; }
          .header p { margin: 4px 0 0 0; color: #605e5c; font-size: 10px; font-weight: 500; }
          table { width: 100%; border-collapse: collapse; margin-top: 15px; }
          th { background-color: #f3f2f1; font-weight: bold; border: 1px solid #d2d0ce; padding: 7px 9px; text-align: left; font-size: 10px; text-transform: uppercase; color: #484644; }
          td { border: 1px solid #edebe9; padding: 7px 9px; vertical-align: middle; }
          tr:nth-child(even) { background-color: #faf9f8; }
          .badge { display: inline-block; padding: 2px 6px; border: 1px solid #d2d0ce; font-weight: bold; text-transform: uppercase; font-size: 8px; tracking-width: 0.5px; }
          .badge-completed { background-color: #dff6dd; border-color: #c7f0c2; color: #107c41; }
          .badge-signoff { background-color: #fde7e9; border-color: #fbc6ca; color: #a80000; }
          .badge-active { background-color: #dff6dd; border-color: #c7f0c2; color: #107c41; }
          .badge-scheduled { background-color: #deecf9; border-color: #c7e0f4; color: #005a9e; }
          .badge-planned { background-color: #deecf9; border-color: #c7e0f4; color: #005a9e; }
          .badge-cancelled { background-color: #fde7e9; border-color: #fbc6ca; color: #a80000; }
          code { font-family: Consolas, monospace; background-color: #f3f2f1; padding: 1px 3px; border-radius: 2px; }
          @media print {
            body { margin: 15px; }
            tr { page-break-inside: avoid; }
          }
        </style>
      </head>
      <body>
        <div class="header">
          <div>
            <h1>${orgName}</h1>
            <p>${title}</p>
          </div>
          <div style="text-align: right">
            <p>Printed on: ${new Date().toLocaleString()}</p>
            <p>Adonis Personnel System</p>
          </div>
        </div>
        <table>
          <thead>
            <tr>${headerCols.map(h => `<th>${h}</th>`).join('')}</tr>
          </thead>
          <tbody>
            ${rowsMarkup}
          </tbody>
        </table>
        <script>
          window.onload = function() {
            window.print();
            setTimeout(function() { window.close(); }, 500);
          };
        </script>
      </body>
    </html>
  `);
  printWindow.document.close();
};

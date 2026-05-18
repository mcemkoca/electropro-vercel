/* ================================================================
   ElectroPro Data Export System — export.js
   ================================================================ */
(function(){
  'use strict';

  const EX = window.ElectroProExport = {};

  function $(s){ return document.querySelector(s); }

  EX.exportCSV = function(tableSelector, filename, customHeaders){
    const table = $(tableSelector);
    if(!table){ console.error('Table not found:', tableSelector); return; }

    let csv = '';
    const headers = [];
    const ths = table.querySelectorAll('thead th, thead td');
    ths.forEach((th, i) => {
      if(th.textContent.toLowerCase().includes('işlem') || th.textContent.toLowerCase().includes('actions') || th.textContent.toLowerCase().includes('acties')) return;
      headers.push({ index: i, text: customHeaders && customHeaders[i] ? customHeaders[i] : th.textContent.trim() });
    });

    csv += headers.map(h => '"' + h.text.replace(/"/g, '""') + '"').join(',') + '\n';

    const rows = table.querySelectorAll('tbody tr');
    rows.forEach(row => {
      if(row.style.display === 'none') return;
      const cells = row.querySelectorAll('td');
      const vals = [];
      headers.forEach(h => {
        const cell = cells[h.index];
        if(!cell){ vals.push('""'); return; }
        let text = cell.textContent.trim().replace(/\s+/g, ' ');
        vals.push('"' + text.replace(/"/g, '""') + '"');
      });
      csv += vals.join(',') + '\n';
    });

    const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename + '_' + new Date().toISOString().slice(0,10) + '.csv';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    showToast('CSV indirildi / CSV downloaded', 'success');
  };

  EX.exportExcel = function(tableSelector, filename, sheetName){
    const table = $(tableSelector);
    if(!table){ console.error('Table not found:', tableSelector); return; }
    if(typeof XLSX === 'undefined'){ showToast('Excel kütüphanesi yükleniyor... / Excel library loading...', 'info'); return; }

    const wb = XLSX.utils.book_new();
    const headers = [];
    const ths = table.querySelectorAll('thead th, thead td');
    ths.forEach((th, i) => {
      if(th.textContent.toLowerCase().includes('işlem') || th.textContent.toLowerCase().includes('actions') || th.textContent.toLowerCase().includes('acties')) return;
      headers.push({ index: i, text: th.textContent.trim() });
    });

    const data = [headers.map(h => h.text)];
    const rows = table.querySelectorAll('tbody tr');
    rows.forEach(row => {
      if(row.style.display === 'none') return;
      const cells = row.querySelectorAll('td');
      const rowData = [];
      headers.forEach(h => {
        const cell = cells[h.index];
        if(!cell){ rowData.push(''); return; }
        rowData.push(cell.textContent.trim().replace(/\s+/g, ' '));
      });
      data.push(rowData);
    });

    const ws = XLSX.utils.aoa_to_sheet(data);
    XLSX.utils.book_append_sheet(wb, ws, sheetName || 'Sheet1');
    XLSX.writeFile(wb, filename + '_' + new Date().toISOString().slice(0,10) + '.xlsx');
    showToast('Excel indirildi / Excel downloaded', 'success');
  };

  EX.exportPDF = function(elementSelector, filename){
    if(typeof html2pdf === 'undefined'){ showToast('PDF kütüphanesi yükleniyor... / PDF library loading...', 'info'); return; }
    const el = $(elementSelector);
    if(!el){ console.error('Element not found:', elementSelector); return; }
    const opt = { margin: 0.5, filename: filename + '_' + new Date().toISOString().slice(0,10) + '.pdf', image: { type: 'jpeg', quality: 0.98 }, html2canvas: { scale: 2 }, jsPDF: { unit: 'in', format: 'a4', orientation: 'portrait' } };
    html2pdf().set(opt).from(el).save().then(() => showToast('PDF indirildi / PDF downloaded', 'success'));
  };

  EX.printPage = function(selector){
    const el = selector ? $(selector) : document.body;
    if(!el) return;
    const printWindow = window.open('', '_blank');
    printWindow.document.write(`
      <html><head><title>ElectroPro Print</title>
      <style>body{font-family:Inter,sans-serif;color:#111827;padding:20px;}table{width:100%;border-collapse:collapse;}th,td{padding:8px 12px;border:1px solid #e5e7eb;text-align:left;}th{background:#f3f4f6;font-weight:600;}</style>
      </head><body>${el.innerHTML}</body></html>
    `);
    printWindow.document.close();
    printWindow.focus();
    setTimeout(() => { printWindow.print(); printWindow.close(); }, 500);
  };
})();

'use client';

import React, { useMemo, useState } from 'react';
import ExcelJS from 'exceljs';
import { Upload, Download, CheckCircle2, AlertCircle } from 'lucide-react';
import { StaffShell } from '@/components/StaffShell';
import { useStore } from '@/context/StoreContext';
import type { Product } from '@/types/shopease';

interface ParsedRow {
  rowIndex: number;
  raw: Record<string, string>;
  valid: boolean;
  errors: string[];
  product?: Product;
}

const TEMPLATE_COLUMNS = [
  'id',
  'name',
  'category',
  'subcategory',
  'brand',
  'originalPrice',
  'sellingPrice',
  'stockQuantity',
  'warranty',
  'description',
  'imageUrl',
];

function triggerDownload(blob: Blob, fileName: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = fileName;
  a.click();
  URL.revokeObjectURL(url);
}

function parseCsvLines(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = '';
  let inQuotes = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (inQuotes) {
      if (ch === '"' && text[i + 1] === '"') {
        cell += '"';
        i++;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        cell += ch;
      }
    } else {
      if (ch === '"') inQuotes = true;
      else if (ch === ',') {
        row.push(cell.trim());
        cell = '';
      } else if (ch === '\n' || ch === '\r') {
        if (ch === '\r' && text[i + 1] === '\n') i++;
        row.push(cell.trim());
        if (row.some((c) => c !== '')) rows.push(row);
        row = [];
        cell = '';
      } else {
        cell += ch;
      }
    }
  }
  if (cell.length > 0 || row.length > 0) {
    row.push(cell.trim());
    if (row.some((c) => c !== '')) rows.push(row);
  }
  return rows;
}

export default function StaffImportExportPage() {
  const {
    products,
    customers,
    orders,
    returns,
    complaints,
    importExportHistory,
    bulkImportProducts,
    logExportHistory,
  } = useStore();

  // Import state
  const [importFileName, setImportFileName] = useState('');
  const [importFormat, setImportFormat] = useState('');
  const [rawHeaders, setRawHeaders] = useState<string[]>([]);
  const [rawObjects, setRawObjects] = useState<Record<string, string>[]>([]);
  const [colMap, setColMap] = useState<Record<string, string>>({});
  const [importing, setImporting] = useState(false);

  // Export state
  const [exportDataset, setExportDataset] = useState<
    'Products' | 'Customers' | 'Orders' | 'Inventory' | 'Returns' | 'Complaints'
  >('Products');
  const [exportFormat, setExportFormat] = useState<'xlsx' | 'csv' | 'json'>('xlsx');
  const [exportFilter, setExportFilter] = useState('All');

  const existingIds = useMemo(() => new Set(products.map((p) => p.id)), [products]);

  const parsedRows: ParsedRow[] = useMemo(() => {
    const seenIds = new Set<string>();
    return rawObjects.map((raw, i) => {
      const getVal = (field: string) => {
        const mapped = colMap[field] || field;
        return String(raw[mapped] ?? '').trim();
      };
      const id = getVal('id');
      const name = getVal('name');
      const category = getVal('category') || 'Electronics';
      const subcategory = getVal('subcategory') || 'General';
      const brand = getVal('brand');
      const originalPrice = Number(getVal('originalPrice'));
      const sellingPrice = Number(getVal('sellingPrice'));
      const stockQuantity = Number(getVal('stockQuantity'));
      const warranty = getVal('warranty') || '1 Year Manufacturer Warranty';
      const description = getVal('description') || `${brand} ${name}`;
      const imageUrl = getVal('imageUrl') || '/catalog/electronics.svg';

      const errors: string[] = [];
      if (!id) errors.push('Missing ID');
      if (!name) errors.push('Missing Name');
      if (!brand) errors.push('Missing Brand');
      if (id && (existingIds.has(id) || seenIds.has(id))) {
        errors.push(`Duplicate ID (${id})`);
      }
      if (Number.isNaN(originalPrice) || originalPrice <= 0) errors.push('Invalid Original Price');
      if (Number.isNaN(sellingPrice) || sellingPrice <= 0 || sellingPrice > originalPrice) {
        errors.push('Invalid Selling Price');
      }
      if (Number.isNaN(stockQuantity) || stockQuantity < 0) errors.push('Invalid Stock');
      if (id) seenIds.add(id);

      const now = new Date().toISOString();
      const valid = errors.length === 0;
      const product: Product | undefined = valid
        ? {
            id,
            name,
            category,
            subcategory,
            brand,
            description,
            originalPrice,
            sellingPrice,
            discountPercent: Math.round(((originalPrice - sellingPrice) / originalPrice) * 100),
            stockQuantity,
            reservedQuantity: 0,
            soldCount: 0,
            lowStockLimit: 8,
            likeCount: 0,
            rating: 4.5,
            reviewCount: 0,
            specifications: { Brand: brand, Category: category },
            warranty,
            deliveryEstimate: 'Delivery in 2–3 business days',
            images: [imageUrl],
            status: 'active',
            featured: false,
            dealActive: false,
            createdAt: now,
            updatedAt: now,
          }
        : undefined;

      return { rowIndex: i + 1, raw, valid, errors, product };
    });
  }, [rawObjects, colMap, existingIds]);

  const validProducts = useMemo(
    () => parsedRows.filter((r) => r.valid && r.product).map((r) => r.product!),
    [parsedRows]
  );

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImportFileName(file.name);
    const ext = file.name.split('.').pop()?.toLowerCase() || '';
    setImportFormat(ext.toUpperCase());

    let objs: Record<string, string>[] = [];
    let headers: string[] = [];

    if (ext === 'json') {
      const text = await file.text();
      const json = JSON.parse(text);
      if (Array.isArray(json)) {
        objs = json.map((row) => {
          const out: Record<string, string> = {};
          Object.entries(row || {}).forEach(([k, v]) => {
            out[k] = String(v ?? '');
          });
          return out;
        });
        headers = Array.from(new Set(objs.flatMap((o) => Object.keys(o))));
      }
    } else if (ext === 'csv') {
      const text = await file.text();
      const table = parseCsvLines(text);
      if (table.length >= 2) {
        headers = table[0];
        objs = table.slice(1).map((r) => {
          const obj: Record<string, string> = {};
          headers.forEach((h, idx) => {
            obj[h] = r[idx] ?? '';
          });
          return obj;
        });
      }
    } else if (ext === 'xlsx') {
      const buf = await file.arrayBuffer();
      const wb = new ExcelJS.Workbook();
      await wb.xlsx.load(buf);
      const sheet = wb.worksheets[0];
      if (sheet) {
        const headerRow = sheet.getRow(1);
        headers = [];
        headerRow.eachCell((cell, colNumber) => {
          headers[colNumber - 1] = String(cell.value ?? '').trim();
        });
        sheet.eachRow((row, rowNum) => {
          if (rowNum === 1) return;
          const obj: Record<string, string> = {};
          headers.forEach((h, idx) => {
            const val = row.getCell(idx + 1).value;
            obj[h] = val != null ? String(val).trim() : '';
          });
          if (Object.values(obj).some((v) => v !== '')) objs.push(obj);
        });
      }
    }

    setRawHeaders(headers);
    setRawObjects(objs);
    const autoMap: Record<string, string> = {};
    TEMPLATE_COLUMNS.forEach((col) => {
      const exact = headers.find((h) => h.toLowerCase() === col.toLowerCase());
      if (exact) autoMap[col] = exact;
    });
    setColMap(autoMap);
  };

  const downloadTemplate = async (fmt: 'xlsx' | 'csv' | 'json') => {
    const sample = [
      {
        id: 'prod-import-101',
        name: 'Studio Monitor Stand Aluminum',
        category: 'Accessories',
        subcategory: 'Workstation',
        brand: 'Twelve South',
        originalPrice: 6999,
        sellingPrice: 5499,
        stockQuantity: 25,
        warranty: '1 Year Warranty',
        description: 'CNC aluminum desk monitor riser with cable channel.',
        imageUrl: '/catalog/accessories.svg',
      },
    ];
    if (fmt === 'json') {
      triggerDownload(
        new Blob([JSON.stringify(sample, null, 2)], { type: 'application/json' }),
        'shopease_product_template.json'
      );
      return;
    }
    if (fmt === 'csv') {
      const csv = `${TEMPLATE_COLUMNS.join(',')}\n${TEMPLATE_COLUMNS.map((c) => `"${sample[0][c as keyof typeof sample[0]]}"`).join(',')}`;
      triggerDownload(new Blob([csv], { type: 'text/csv' }), 'shopease_product_template.csv');
      return;
    }
    const wb = new ExcelJS.Workbook();
    const ws = wb.addWorksheet('Products');
    ws.addRow(TEMPLATE_COLUMNS);
    ws.addRow(TEMPLATE_COLUMNS.map((c) => sample[0][c as keyof typeof sample[0]]));
    const buffer = await wb.xlsx.writeBuffer();
    triggerDownload(
      new Blob([buffer], {
        type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      }),
      'shopease_product_template.xlsx'
    );
  };

  const handleConfirmImport = async () => {
    if (validProducts.length === 0) return;
    setImporting(true);
    await bulkImportProducts(validProducts, importFileName, importFormat);
    setRawObjects([]);
    setRawHeaders([]);
    setImportFileName('');
    setImporting(false);
  };

  const handleExport = async () => {
    let rows: Record<string, unknown>[] = [];
    if (exportDataset === 'Products') {
      rows = products
        .filter((p) => exportFilter === 'All' || p.category === exportFilter)
        .map((p) => ({
          id: p.id,
          name: p.name,
          category: p.category,
          brand: p.brand,
          originalPrice: p.originalPrice,
          sellingPrice: p.sellingPrice,
          stockQuantity: p.stockQuantity,
          soldCount: p.soldCount,
          status: p.status,
        }));
    } else if (exportDataset === 'Customers') {
      rows = customers.map((c) => ({
        uid: c.uid,
        fullName: c.fullName,
        email: c.email,
        mobile: c.mobile,
        city: c.addresses[0]?.city || '',
        createdAt: c.createdAt,
      }));
    } else if (exportDataset === 'Orders') {
      rows = orders
        .filter((o) => exportFilter === 'All' || o.status === exportFilter)
        .map((o) => ({
          id: o.id,
          customerName: o.customerName,
          status: o.status,
          total: o.total,
          trackingNumber: o.trackingNumber,
          createdAt: o.createdAt,
        }));
    } else if (exportDataset === 'Inventory') {
      rows = products.map((p) => ({
        id: p.id,
        name: p.name,
        available: p.stockQuantity,
        reserved: p.reservedQuantity,
        sold: p.soldCount,
        lowStockLimit: p.lowStockLimit,
      }));
    } else if (exportDataset === 'Returns') {
      rows = returns.map((r) => ({
        id: r.id,
        orderId: r.orderId,
        productName: r.productName,
        type: r.type,
        status: r.status,
        reason: r.reason,
      }));
    } else if (exportDataset === 'Complaints') {
      rows = complaints.map((c) => ({
        id: c.id,
        customerName: c.customerName,
        subject: c.subject,
        status: c.status,
        assignedTo: c.assignedTo || '',
      }));
    }

    const fileName = `shopease_${exportDataset.toLowerCase()}_${new Date().toISOString().slice(0, 10)}.${exportFormat}`;
    if (exportFormat === 'json') {
      triggerDownload(
        new Blob([JSON.stringify(rows, null, 2)], { type: 'application/json' }),
        fileName
      );
    } else if (exportFormat === 'csv') {
      const headers = rows[0] ? Object.keys(rows[0]) : [];
      const csv = [
        headers.join(','),
        ...rows.map((r) => headers.map((h) => `"${String(r[h] ?? '').replace(/"/g, '""')}"`).join(',')),
      ].join('\n');
      triggerDownload(new Blob([csv], { type: 'text/csv' }), fileName);
    } else {
      const wb = new ExcelJS.Workbook();
      const ws = wb.addWorksheet(exportDataset);
      const headers = rows[0] ? Object.keys(rows[0]) : [];
      if (headers.length > 0) {
        ws.addRow(headers);
        rows.forEach((r) => ws.addRow(headers.map((h) => r[h] ?? '')));
      }
      const buffer = await wb.xlsx.writeBuffer();
      triggerDownload(
        new Blob([buffer], {
          type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        }),
        fileName
      );
    }
    await logExportHistory(exportDataset, exportFormat.toUpperCase(), fileName, rows.length);
  };

  return (
    <StaffShell>
      <div className="space-y-8">
        <div>
          <h1 className="font-display text-2xl font-bold">Import & Export Management</h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Bulk product import with validation preview and filtered dataset export in Excel (.xlsx), CSV, and JSON
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Import Section */}
          <section className="lg:col-span-7 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-display text-base font-bold flex items-center gap-2">
                <Upload className="w-4 h-4 text-blue-600" />
                Bulk Product Import
              </h2>
              <div className="flex items-center gap-1.5 text-xs">
                <span className="text-slate-500">Templates:</span>
                {(['xlsx', 'csv', 'json'] as const).map((fmt) => (
                  <button
                    key={fmt}
                    type="button"
                    onClick={() => void downloadTemplate(fmt)}
                    className="px-2.5 py-1 rounded border border-slate-200 dark:border-slate-700 font-semibold uppercase hover:bg-slate-50 dark:hover:bg-slate-800"
                  >
                    .{fmt}
                  </button>
                ))}
              </div>
            </div>

            <label className="block border-2 border-dashed border-slate-200 dark:border-slate-700 rounded-xl p-6 text-center cursor-pointer hover:border-blue-500 transition-colors">
              <p className="text-sm font-semibold">
                {importFileName || 'Choose .xlsx, .csv, or .json product file'}
              </p>
              <p className="text-xs text-slate-500 mt-1">
                Validates missing fields, duplicate IDs, invalid prices, and stock quantities before saving
              </p>
              <input
                type="file"
                accept=".xlsx,.csv,.json"
                onChange={handleFileSelect}
                className="hidden"
              />
            </label>

            {rawHeaders.length > 0 && (
              <div className="space-y-3 text-xs">
                <p className="font-semibold">Column Mapping</p>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {['id', 'name', 'category', 'brand', 'originalPrice', 'sellingPrice', 'stockQuantity'].map(
                    (field) => (
                      <div key={field}>
                        <label className="text-slate-500 block mb-0.5">{field}</label>
                        <select
                          value={colMap[field] || ''}
                          onChange={(e) => setColMap({ ...colMap, [field]: e.target.value })}
                          className="w-full h-8 px-2 rounded border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
                        >
                          <option value="">-- unmapped --</option>
                          {rawHeaders.map((h) => (
                            <option key={h} value={h}>
                              {h}
                            </option>
                          ))}
                        </select>
                      </div>
                    )
                  )}
                </div>

                <div className="flex items-center justify-between pt-2">
                  <div className="flex items-center gap-4">
                    <span className="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-400 font-semibold">
                      <CheckCircle2 className="w-4 h-4" />
                      {validProducts.length} Valid
                    </span>
                    <span className="inline-flex items-center gap-1 text-rose-600 font-semibold">
                      <AlertCircle className="w-4 h-4" />
                      {parsedRows.length - validProducts.length} Failed
                    </span>
                  </div>
                  <button
                    type="button"
                    disabled={validProducts.length === 0 || importing}
                    onClick={handleConfirmImport}
                    className="px-4 py-2 rounded-lg bg-blue-600 text-white font-semibold disabled:opacity-50"
                  >
                    {importing ? 'Importing...' : `Confirm & Save ${validProducts.length} Products`}
                  </button>
                </div>

                <div className="overflow-x-auto max-h-56 border border-slate-200 dark:border-slate-800 rounded-lg">
                  <table className="w-full text-[11px] text-left">
                    <thead className="bg-slate-50 dark:bg-slate-800">
                      <tr>
                        <th className="px-3 py-2">Row</th>
                        <th className="px-3 py-2">ID / Name</th>
                        <th className="px-3 py-2">Validation</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                      {parsedRows.map((r) => (
                        <tr key={r.rowIndex}>
                          <td className="px-3 py-2 font-mono-num">{r.rowIndex}</td>
                          <td className="px-3 py-2">
                            {r.raw[colMap.id || 'id']} · {r.raw[colMap.name || 'name']}
                          </td>
                          <td className="px-3 py-2">
                            {r.valid ? (
                              <span className="text-emerald-600 font-semibold">Ready</span>
                            ) : (
                              <span className="text-rose-600">{r.errors.join(', ')}</span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </section>

          {/* Export Section */}
          <section className="lg:col-span-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-4">
            <h2 className="font-display text-base font-bold flex items-center gap-2">
              <Download className="w-4 h-4 text-blue-600" />
              Export Data
            </h2>

            <div className="space-y-3 text-xs">
              <div>
                <label className="font-semibold block mb-1">Dataset</label>
                <select
                  value={exportDataset}
                  onChange={(e) => {
                    setExportDataset(e.target.value as typeof exportDataset);
                    setExportFilter('All');
                  }}
                  className="w-full h-9 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
                >
                  {['Products', 'Customers', 'Orders', 'Inventory', 'Returns', 'Complaints'].map(
                    (ds) => (
                      <option key={ds} value={ds}>
                        {ds}
                      </option>
                    )
                  )}
                </select>
              </div>

              {(exportDataset === 'Products' || exportDataset === 'Orders') && (
                <div>
                  <label className="font-semibold block mb-1">Filter Before Export</label>
                  <select
                    value={exportFilter}
                    onChange={(e) => setExportFilter(e.target.value)}
                    className="w-full h-9 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
                  >
                    <option value="All">All Records</option>
                    {exportDataset === 'Products'
                      ? Array.from(new Set(products.map((p) => p.category))).map((c) => (
                          <option key={c} value={c}>
                            {c}
                          </option>
                        ))
                      : ['Confirmed', 'Processing', 'Shipped', 'Out for Delivery', 'Delivered', 'Cancelled'].map(
                          (s) => (
                            <option key={s} value={s}>
                              {s}
                            </option>
                          )
                        )}
                  </select>
                </div>
              )}

              <div>
                <label className="font-semibold block mb-1">Format</label>
                <div className="grid grid-cols-3 gap-2">
                  {(['xlsx', 'csv', 'json'] as const).map((fmt) => (
                    <button
                      key={fmt}
                      type="button"
                      onClick={() => setExportFormat(fmt)}
                      className={`h-9 rounded-lg border font-semibold uppercase ${
                        exportFormat === fmt
                          ? 'border-blue-600 bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300'
                          : 'border-slate-200 dark:border-slate-700'
                      }`}
                    >
                      .{fmt}
                    </button>
                  ))}
                </div>
              </div>

              <button
                type="button"
                onClick={() => void handleExport()}
                className="w-full h-10 rounded-xl bg-slate-900 dark:bg-blue-600 text-white font-semibold hover:bg-slate-800 dark:hover:bg-blue-700"
              >
                Download {exportDataset} (.{exportFormat})
              </button>
            </div>
          </section>
        </div>

        {/* History */}
        <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800">
            <h2 className="font-display text-base font-bold">Import / Export History</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="bg-slate-50 dark:bg-slate-800/70 text-slate-500">
                <tr>
                  <th className="px-4 py-3">Type</th>
                  <th className="px-4 py-3">File Name</th>
                  <th className="px-4 py-3">Dataset</th>
                  <th className="px-4 py-3 text-right">Records</th>
                  <th className="px-4 py-3">Staff</th>
                  <th className="px-4 py-3">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {importExportHistory.map((item) => (
                  <tr key={item.id}>
                    <td className="px-4 py-3 font-semibold">{item.type}</td>
                    <td className="px-4 py-3 font-mono-num">{item.fileName}</td>
                    <td className="px-4 py-3">
                      {item.dataset} ({item.format})
                    </td>
                    <td className="px-4 py-3 text-right font-mono-num">{item.recordCount}</td>
                    <td className="px-4 py-3">{item.staffName}</td>
                    <td className="px-4 py-3 font-mono-num text-slate-500">
                      {new Date(item.createdAt).toLocaleString('en-IN')}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </StaffShell>
  );
}

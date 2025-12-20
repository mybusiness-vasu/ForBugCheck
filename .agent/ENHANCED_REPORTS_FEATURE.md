# Enhanced Reports Feature - Technical Documentation

## 📋 Overview

The Enhanced Reports feature provides interactive report tiles with press animations, detailed report views with customizable query parameters, tabular data display, and PDF/CSV export capabilities.

### Key Features
- **Interactive Tiles**: Press animation on click for better UX
- **Dynamic Routing**: Navigate to individual report detail pages
- **Query Parameters**: Editable date ranges and filters
- **Tabular Display**: Organized data tables with pagination
- **Export Options**: PDF print and CSV download functionality
- **Responsive Design**: Works on all screen sizes

---

## 🎯 Implementation Details

### 1. Reports Landing Page (`src/pages/Reports.tsx`)

#### Features Added:
- **Press Animation**: Visual feedback when clicking report tiles
- **Navigation**: Routes to individual report detail pages
- **State Management**: Tracks which card is being pressed

#### Code Highlights:
```typescript
const [pressedCard, setPressedCard] = useState<number | null>(null);

const handleCardClick = (reportId: string, idx: number) => {
  setPressedCard(idx);
  setTimeout(() => {
    setPressedCard(null);
    navigate(`/reports/${reportId}`);
  }, 150);
};
```

#### Animation Effect:
- **Duration**: 150ms
- **Scale**: Reduces to 95% when pressed
- **Shadow**: Reduces to create depth effect
- **Transition**: Smooth CSS transition

---

### 2. Report Detail Page (`src/pages/ReportDetail.tsx`)

#### Supported Reports:
1. **Borrower Summary** - All registered borrowers
2. **Loan Portfolio** - Loans with date filtering
3. **Collection Report** - Collections with date filtering
4. **Collection Rate** - Repayment performance analysis
5. **Outstanding Report** - Active loans with pending dues
6. **Agent Performance** - Collection metrics by agent

#### Query Parameters:

##### Date Range Filter
- **Default Range**: Last 30 days
- **User Editable**: Yes (for applicable reports)
- **Max Date**: Today (prevents future dates)
- **Validation**: Start date must be before end date

```typescript
const [startDate, setStartDate] = useState(format(thirtyDaysAgo, 'yyyy-MM-dd'));
const [endDate, setEndDate] = useState(format(today, 'yyyy-MM-dd'));
```

##### Reports with Date Filtering:
- ✅ Loan Portfolio
- ✅ Collection Report
- ✅ Collection Rate
- ✅ Agent Performance
- ❌ Borrower Summary (shows all)
- ❌ Outstanding Report (shows current active loans)

---

### 3. Data Tables

#### Column Configurations:

**Borrower Summary:**
| Column | Type | Notes |
|--------|------|-------|
| Name | Text | Full name |
| Phone | Text | Contact number |
| Address | Text | Full address |
| Aadhar | Text | Shows "-" if empty |
| PAN | Text | Shows "-" if empty |

**Loan Portfolio:**
| Column | Type | Format |
|--------|------|--------|
| Loan # | Text | Unique identifier |
| Borrower | Text | Borrower name |
| Amount | Currency | ₹X,XXX |
| Disbursed | Date | dd/MM/yyyy |
| Status | Badge | Color-coded |

**Collection Report:**
| Column | Type | Format |
|--------|------|--------|
| Collection # | Text | Unique identifier |
| Date | Date | dd/MM/yyyy |
| Borrower | Text | Borrower name |
| Loan # | Text | Associated loan |
| Amount | Currency | ₹X,XXX |
| Mode | Text | Payment method |
| Agent | Text | Collecting agent |

**Collection Rate:**
| Column | Type | Format |
|--------|------|--------|
| Loan # | Text | Unique identifier |
| Borrower | Text | Borrower name |
| Loan Amount | Currency | ₹X,XXX |
| Collected | Currency | ₹X,XXX |
| Rate | Percentage | XX.XX% |

**Outstanding Report:**
| Column | Type | Format |
|--------|------|--------|
| Loan # | Text | Unique identifier |
| Borrower | Text | Borrower name |
| Loan Amount | Currency | ₹X,XXX |
| Collected | Currency | ₹X,XXX |
| Outstanding | Currency | ₹X,XXX |

**Agent Performance:**
| Column | Type | Format |
|--------|------|--------|
| Agent Name | Text | Full name |
| Collections | Number | Count |
| Total Amount | Currency | ₹X,XXX |
| Average | Currency | ₹X,XXX |

---

### 4. Export Functionality

#### CSV Export
- **Format**: Standard CSV with comma separation
- **Headers**: Column names as first row
- **Filename**: `{reportId}-{date}.csv`
- **Encoding**: UTF-8
- **Quote Handling**: Wraps values containing commas in quotes

```typescript
const handleExportCSV = () => {
  const columns = getColumns();
  const headers = columns.map(col => col.header).join(',');
  const rows = filteredData.map((item: any) => 
    columns.map(col => {
      const value = item[col.key];
      return typeof value === 'string' && value.includes(',') ? `"${value}"` : value;
    }).join(',')
  );
  
  const csv = [headers, ...rows].join('\n');
  const blob = new Blob([csv], { type: 'text/csv' });
  const url = window.URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${reportId}-${format(new Date(), 'yyyy-MM-dd')}.csv`;
  a.click();
  window.URL.revokeObjectURL(url);
};
```

#### PDF Print
- **Library**: `react-to-print`
- **Page Size**: A4
- **Margins**: 1cm all sides
- **Orientation**: Portrait
- **Color**: Exact color preservation

**Print Header Includes:**
- Report title
- Report description
- Date range (if applicable)
- Generation timestamp

**Print Optimizations:**
- Hides buttons and navigation
- Optimizes table font sizes (10pt)
- Prevents page breaks inside rows
- Removes shadows from cards
- Shows hidden print-only header

```typescript
const handlePrint = useReactToPrint({
  content: () => printRef.current,
  documentTitle: config?.title || 'Report',
});
```

---

### 5. Statistics Cards

Each report shows relevant summary statistics:

**Collection Report:**
- Total Records
- Total Amount (sum of all collections)
- Average Amount (mean collection value)

**Loan Portfolio:**
- Total Records
- Total Disbursed (sum of all loan amounts)
- Active Loans (count of active status)

**Outstanding Report:**
- Total Records
- Total Outstanding (sum of pending amounts)
- Total Collected (sum of collected amounts)

**All Others:**
- Total Records
- Report-specific icon

---

## 🎨 UI/UX Design

### Press Animation
```css
className={`hover-lift cursor-pointer transition-all select-none ${
  pressedCard === idx ? 'scale-95 shadow-sm' : 'scale-100'
}`}
```

**Effect Breakdown:**
- `hover-lift`: Existing hover effect (lift on hover)
- `cursor-pointer`: Shows clickable cursor
- `transition-all`: Smooth transitions for all properties
- `select-none`: Prevents text selection during click
- `scale-95`: Shrinks to 95% when pressed
- `shadow-sm`: Reduces shadow when pressed

### Color Coding

**Status Badges:**
- **Active**: Green background (`bg-green-100 text-green-800`)
- **Closed**: Gray background (`bg-gray-100 text-gray-800`)
- **Overdue/Defaulted**: Red background (`bg-red-100 text-red-800`)

**Statistics Icons:**
- **Primary**: Blue (`text-primary`)
- **Money/Success**: Green (`text-green-600`)
- **Analytics**: Purple (`text-purple-600`)
- **Warning/Outstanding**: Red (`text-red-600`)

---

## 🔄 Data Flow

### Report Generation Flow:
```
User clicks report tile
    ↓
Press animation (150ms)
    ↓
Navigate to /reports/{reportId}
    ↓
Load report configuration
    ↓
Apply default date range (if applicable)
    ↓
Filter data based on criteria
    ↓
Calculate statistics
    ↓
Render table with pagination
    ↓
User can:
    - Adjust date range
    - Export to CSV
    - Print to PDF
```

### Data Filtering Logic:
```typescript
const filteredData = useMemo(() => {
  const startDateObj = new Date(startDate);
  const endDateObj = new Date(endDate);
  endDateObj.setHours(23, 59, 59, 999); // Include entire end date
  
  // Filter based on report type
  switch (reportId) {
    case 'collection-report':
      return collections.filter(col => {
        const colDate = new Date(col.collectionDate);
        return colDate >= startDateObj && colDate <= endDateObj;
      });
    // ... other cases
  }
}, [reportId, startDate, endDate, /* dependencies */]);
```

---

## 🛠️ Technical Dependencies

### NPM Packages
```json
{
  "react-to-print": "^2.x",
  "date-fns": "^2.x",
  "lucide-react": "^0.x"
}
```

### Internal Dependencies
- `@/contexts/DataContext` - Data access
- `@/components/layout/PageHeader` - Page header
- `@/components/ui/*` - UI components
- `@/components/common/DataTable` - Table component

---

## 📱 Responsive Design

### Breakpoints:
- **Mobile** (< 768px): Single column layout
- **Tablet** (768px - 1024px): 2 column grid
- **Desktop** (> 1024px): 3 column grid

### Print Layout:
- **Page Size**: A4 (210mm × 297mm)
- **Margins**: 1cm all sides
- **Font Size**: 10pt for tables
- **Orientation**: Portrait

---

## 🚀 Performance Optimizations

### 1. Memoization
```typescript
const filteredData = useMemo(() => { /* ... */ }, [dependencies]);
```
- Prevents unnecessary recalculations
- Only updates when dependencies change

### 2. Pagination
- **Page Size**: 20 records per page
- Reduces DOM elements
- Improves scroll performance

### 3. Lazy Rendering
- Statistics calculated only when data changes
- Tables render only visible page

---

## 🔐 Print Styles

Added comprehensive print media queries in `src/index.css`:

```css
@media print {
  @page {
    size: A4;
    margin: 1cm;
  }

  body {
    print-color-adjust: exact;
    -webkit-print-color-adjust: exact;
  }

  /* Hide interactive elements */
  button, nav, aside {
    display: none !important;
  }

  /* Optimize tables */
  .data-table {
    font-size: 10pt;
  }

  /* Prevent page breaks */
  tr, .card {
    page-break-inside: avoid;
  }
}
```

---

## 📋 Usage Examples

### Example 1: Generate Monthly Collection Report

**Steps:**
1. Click on "Collection Report" tile
2. Set date range: `01/12/2025` to `31/12/2025`
3. Review statistics:
   - Total Collections: 150
   - Total Amount: ₹5,25,000
   - Average: ₹3,500
4. Click "Export CSV" to download
5. Click "Print PDF" to generate PDF

**Use Case**: Monthly reconciliation and reporting

---

### Example 2: Analyze Agent Performance

**Steps:**
1. Click on "Agent Performance" tile
2. Set date range: Last quarter
3. Review table showing:
   - Agent names
   - Collection counts
   - Total amounts
   - Average per collection
4. Identify top performers
5. Export for management review

**Use Case**: Performance evaluation and incentive calculation

---

### Example 3: Outstanding Dues Report

**Steps:**
1. Click on "Outstanding Report" tile
2. View all active loans with:
   - Loan amounts
   - Collected amounts
   - Outstanding balances
3. Sort by outstanding amount (future feature)
4. Print for follow-up actions

**Use Case**: Collection planning and follow-up

---

## 🔮 Future Enhancements

### Phase 1: Advanced Filtering
- [ ] Multi-select filters (borrower, agent, status)
- [ ] Amount range filters
- [ ] Custom date presets (This Week, This Month, This Quarter)
- [ ] Save filter preferences

### Phase 2: Visualizations
- [ ] Charts and graphs
- [ ] Trend analysis
- [ ] Comparison views
- [ ] Dashboard widgets

### Phase 3: Automation
- [ ] Scheduled report generation
- [ ] Email delivery
- [ ] Automated alerts
- [ ] Report subscriptions

### Phase 4: Advanced Export
- [ ] Excel export with formatting
- [ ] PDF templates
- [ ] Custom report builder
- [ ] Batch export

---

## 🐛 Troubleshooting

### Issue: Print button doesn't work
**Solution**: Ensure `react-to-print` is installed:
```bash
npm install react-to-print
```

### Issue: Date filter not updating
**Solution**: Check that date inputs are within valid range (start < end, end <= today)

### Issue: CSV export has formatting issues
**Solution**: Ensure values with commas are properly quoted in the export function

### Issue: Print layout is broken
**Solution**: Check print styles in `index.css` and ensure `printRef` is correctly set

---

## 📝 Changelog

### Version 1.0.0 (Current)
- ✅ Interactive report tiles with press animation
- ✅ 6 report types with detailed views
- ✅ Date range filtering
- ✅ CSV export functionality
- ✅ PDF print functionality
- ✅ Summary statistics
- ✅ Responsive design
- ✅ Print-optimized layouts

---

## 🤝 Contributing

### Adding New Report Types:

1. **Update Reports.tsx**:
   ```typescript
   {
     id: 'new-report',
     title: 'New Report',
     desc: 'Description',
     icon: IconComponent,
     value: 'Summary Value'
   }
   ```

2. **Add Configuration in ReportDetail.tsx**:
   ```typescript
   'new-report': {
     title: 'New Report Title',
     icon: IconComponent,
     description: 'Detailed description',
     showDateFilter: true,
   }
   ```

3. **Add Filtering Logic**:
   ```typescript
   case 'new-report':
     return /* filtered data */;
   ```

4. **Define Columns**:
   ```typescript
   case 'new-report':
     return [
       { key: 'field1', header: 'Header 1' },
       // ... more columns
     ];
   ```

---

**Last Updated**: December 20, 2025  
**Version**: 1.0.0  
**Maintainer**: Development Team

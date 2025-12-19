# Quick Start Guide - Staff & Agent Management

## Accessing the Feature

1. **Start the application**:
   ```bash
   npm run dev
   ```
   The app will be available at: http://localhost:8080/

2. **Navigate to Staff & Agents**:
   - Click on "Staff & Agents" in the sidebar menu
   - Or go directly to: http://localhost:8080/staff

## Features Overview

### 1. Adding New Staff/Agent

**Steps:**
1. Click the "Add Staff" or "Add Agent" button (changes based on active tab)
2. Fill in the required fields:
   - Full Name *
   - Phone *
   - Email *
   - Location/Address (optional)
   - Joining Date (defaults to today)
   - Status (Active/Inactive)
3. Click "Add" to save

**Result:** 
- New staff/agent is added with auto-generated employee code
- Success notification appears
- New entry appears in the table

### 2. Editing Staff/Agent

**Steps:**
1. Find the staff/agent in the table
2. Click the **Edit** icon (pencil icon) in the Actions column
3. Modify the desired fields
4. Click "Update" to save changes

**Result:**
- Changes are saved immediately
- Success notification appears
- Table updates with new information

### 3. Viewing Details

**Steps:**
1. Find the staff/agent in the table
2. Click the **View** icon (eye icon) in the Actions column
3. Review all details in the popup

**Details shown:**
- Employee Code
- Full Name
- Role (Staff/Agent)
- Status
- Phone & Email
- Location
- Joining Date
- For Agents: Assigned Loans Count & Total Collected

### 4. Deleting Staff/Agent

**Steps:**
1. Find the staff/agent in the table
2. Click the **Delete** icon (trash icon) in the Actions column
3. Confirm deletion in the popup

**Result:**
- Entry is removed from the system
- Success notification appears
- Table updates immediately

### 5. Searching

**How to use:**
- Type in the search box at the top
- Search works across:
  - Name
  - Phone number
  - Employee code
  - Email address
- Results filter in real-time

### 6. Switching Between Staff & Agents

**Tabs:**
- **Staff Tab**: Shows all staff members (EMP codes)
- **Collection Agents Tab**: Shows all agents (AGT codes)
  - Extra columns: Assigned Loans, Total Collected

## Integration with Other Features

### Loan Assignment
When creating a new loan:
1. Go to Loans → New Loan
2. In the "Assign Collection Agent" dropdown, you'll see all **active** agents
3. Newly added agents appear automatically

### Collection Recording
When recording a collection:
1. Go to Collections → New Collection
2. In the "Collection Agent" dropdown, you'll see all agents
3. Newly added agents appear automatically

## Tips & Best Practices

1. **Employee Codes**: Auto-generated, no need to enter manually
   - Staff: EMP001, EMP002, etc.
   - Agents: AGT001, AGT002, etc.

2. **Status Management**: 
   - Set to "Inactive" instead of deleting
   - Inactive agents won't appear in loan assignment dropdowns

3. **Required Fields**: 
   - Always fill in Name, Phone, and Email
   - System will validate before saving

4. **Search**: 
   - Use search to quickly find team members
   - Works across multiple fields

5. **Data Integrity**:
   - Deleting a staff/agent doesn't affect existing loans
   - Historical data is preserved

## Keyboard Shortcuts

- **Esc**: Close any open dialog
- **Tab**: Navigate between form fields
- **Enter**: Submit form (when in a form)

## Troubleshooting

**Issue**: "Add Staff" button not working
- **Solution**: Make sure you're on the correct tab (Staff or Agents)

**Issue**: New agent not appearing in loan assignment
- **Solution**: Check that the agent's status is set to "Active"

**Issue**: Can't delete a staff member
- **Solution**: Confirm deletion in the popup dialog

**Issue**: Search not working
- **Solution**: Clear the search box and try again

## Example Workflow

### Adding a New Collection Agent

1. Navigate to Staff & Agents page
2. Click on "Collection Agents" tab
3. Click "Add Agent" button
4. Fill in details:
   ```
   Full Name: Rajesh Kumar
   Phone: 9876543210
   Email: rajesh@example.com
   Location: Chennai
   Joining Date: 2025-12-20
   Status: Active
   ```
5. Click "Add"
6. Success! Agent is now available for loan assignment

### Editing an Existing Staff Member

1. Navigate to Staff & Agents page
2. Stay on "Staff" tab
3. Search for the staff member (e.g., "Ravi")
4. Click the Edit icon
5. Update phone number: 9876543299
6. Click "Update"
7. Changes saved successfully!

## Next Steps

- Assign agents to loans in the Loans section
- Track agent performance in the Collections section
- View agent statistics in the Dashboard

## Support

For issues or questions:
- Check the documentation in `.agent/STAFF_MANAGEMENT_CHANGES.md`
- Review the code in `src/pages/Staff.tsx`
- Check the data context in `src/contexts/DataContext.tsx`

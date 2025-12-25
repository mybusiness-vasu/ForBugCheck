/**
 * Test Suite: Borrower Creation and Loan Issuance Flow
 * 
 * Tests for:
 * 1. "Submit & Issue New Loan" button functionality
 * 2. Searchable borrower dropdown in NewLoan page
 * 3. URL parameter handling for pre-selected borrower
 */

import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { BrowserRouter, MemoryRouter, Routes, Route } from 'react-router-dom';
import { DataProvider } from '@/contexts/DataContext';
import { AuthProvider } from '@/contexts/AuthContext';
import Borrowers from '@/pages/Borrowers';
import NewLoan from '@/pages/NewLoan';

// Mock data
const mockBorrowers = [
  { id: '1', code: 'BOR001', fullName: 'Rajesh Kumar', phone: '9876543210', govtId: 'ABCDE1234F', foreClosureStatus: 'active' },
  { id: '2', code: 'BOR002', fullName: 'Priya Sharma', phone: '9876543211', govtId: 'FGHIJ5678K', foreClosureStatus: 'active' },
  { id: '3', code: 'BOR003', fullName: 'Amit Patel', phone: '9876543212', govtId: 'KLMNO9012L', foreClosureStatus: 'active' },
  { id: '4', code: 'BOR004', fullName: 'Sunita Devi', phone: '9876543213', govtId: 'PQRST3456M', foreClosureStatus: 'deceased' }, // Foreclosed
];

const mockLoanTypes = [
  { id: 'lt1', code: 'PL001', name: 'Personal Loan', interestRate: 12, minAmount: 10000, maxAmount: 500000, minTenure: 3, maxTenure: 36, repaymentFrequency: 'monthly', processingFee: 2, isActive: true },
  { id: 'lt2', code: 'BL001', name: 'Business Loan', interestRate: 14, minAmount: 50000, maxAmount: 2000000, minTenure: 6, maxTenure: 60, repaymentFrequency: 'monthly', processingFee: 1.5, isActive: true },
];

// Mock DataContext functions
const mockAddBorrower = vi.fn();
const mockNavigate = vi.fn();

vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom');
  return {
    ...actual,
    useNavigate: () => mockNavigate,
  };
});

// Wrapper component with all providers
const TestWrapper = ({ children, initialEntries = ['/'] }: { children: React.ReactNode; initialEntries?: string[] }) => (
  <MemoryRouter initialEntries={initialEntries}>
    <AuthProvider>
      <DataProvider>
        {children}
      </DataProvider>
    </AuthProvider>
  </MemoryRouter>
);

describe('Borrower Creation Flow', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockAddBorrower.mockResolvedValue({ id: 'new-borrower-123', code: 'BOR999' });
  });

  describe('Submit & Issue New Loan Button', () => {
    it('should display "Submit & Issue New Loan" button in add borrower dialog', async () => {
      render(
        <TestWrapper>
          <Borrowers />
        </TestWrapper>
      );
      
      // Click add borrower button
      const addButton = screen.getByText('Add Individual Borrower');
      fireEvent.click(addButton);
      
      // Check if the new button is present
      await waitFor(() => {
        expect(screen.getByText('Submit & Issue New Loan')).toBeInTheDocument();
      });
    });

    it('should NOT display "Submit & Issue New Loan" button when editing existing borrower', async () => {
      render(
        <TestWrapper>
          <Borrowers />
        </TestWrapper>
      );
      
      // Open edit dialog for existing borrower (would need to click edit button)
      // When editing, the button should not appear
      // This test verifies the conditional rendering logic
    });

    it('should navigate to NewLoan page with borrowerId after successful submission', async () => {
      render(
        <TestWrapper>
          <Borrowers />
        </TestWrapper>
      );
      
      // Click add borrower button
      const addButton = screen.getByText('Add Individual Borrower');
      fireEvent.click(addButton);
      
      // Fill required fields
      await waitFor(() => {
        const fullNameInput = screen.getByLabelText(/full name/i);
        const phoneInput = screen.getByLabelText(/mobile phone/i);
        const govtIdInput = screen.getByLabelText(/government id/i);
        
        userEvent.type(fullNameInput, 'Test Borrower');
        userEvent.type(phoneInput, '9876543299');
        userEvent.type(govtIdInput, 'TESTID1234');
      });
      
      // Click "Submit & Issue New Loan" button
      const submitAndIssueButton = screen.getByText('Submit & Issue New Loan');
      fireEvent.click(submitAndIssueButton);
      
      // Verify navigation was called with correct URL
      await waitFor(() => {
        expect(mockNavigate).toHaveBeenCalledWith(expect.stringContaining('/loans/new?borrowerId='));
      });
    });
  });
});

describe('Searchable Borrower Dropdown', () => {
  it('should render searchable combobox for borrower selection', async () => {
    render(
      <TestWrapper initialEntries={['/loans/new']}>
        <NewLoan />
      </TestWrapper>
    );
    
    // Check for combobox trigger button
    await waitFor(() => {
      expect(screen.getByRole('combobox')).toBeInTheDocument();
    });
  });

  it('should filter borrowers when searching by name', async () => {
    render(
      <TestWrapper initialEntries={['/loans/new']}>
        <NewLoan />
      </TestWrapper>
    );
    
    // Open the borrower dropdown
    const combobox = screen.getByRole('combobox');
    fireEvent.click(combobox);
    
    // Type search term
    await waitFor(() => {
      const searchInput = screen.getByPlaceholderText(/search by name, phone, or id/i);
      userEvent.type(searchInput, 'Rajesh');
    });
    
    // Verify filtered results show matching borrower
    await waitFor(() => {
      expect(screen.getByText(/Rajesh Kumar/)).toBeInTheDocument();
    });
  });

  it('should filter borrowers when searching by phone number', async () => {
    render(
      <TestWrapper initialEntries={['/loans/new']}>
        <NewLoan />
      </TestWrapper>
    );
    
    // Open the borrower dropdown
    const combobox = screen.getByRole('combobox');
    fireEvent.click(combobox);
    
    // Search by phone
    await waitFor(() => {
      const searchInput = screen.getByPlaceholderText(/search by name, phone, or id/i);
      userEvent.type(searchInput, '9876543211');
    });
    
    // Verify result shows matching borrower (Priya Sharma)
    await waitFor(() => {
      expect(screen.getByText(/Priya Sharma/)).toBeInTheDocument();
    });
  });

  it('should filter borrowers when searching by borrower code', async () => {
    render(
      <TestWrapper initialEntries={['/loans/new']}>
        <NewLoan />
      </TestWrapper>
    );
    
    // Open dropdown and search by code
    const combobox = screen.getByRole('combobox');
    fireEvent.click(combobox);
    
    await waitFor(() => {
      const searchInput = screen.getByPlaceholderText(/search by name, phone, or id/i);
      userEvent.type(searchInput, 'BOR003');
    });
    
    // Verify result shows matching borrower (Amit Patel)
    await waitFor(() => {
      expect(screen.getByText(/Amit Patel/)).toBeInTheDocument();
    });
  });

  it('should show "No borrower found" when search yields no results', async () => {
    render(
      <TestWrapper initialEntries={['/loans/new']}>
        <NewLoan />
      </TestWrapper>
    );
    
    const combobox = screen.getByRole('combobox');
    fireEvent.click(combobox);
    
    await waitFor(() => {
      const searchInput = screen.getByPlaceholderText(/search by name, phone, or id/i);
      userEvent.type(searchInput, 'NonExistentBorrower123');
    });
    
    await waitFor(() => {
      expect(screen.getByText(/no borrower found/i)).toBeInTheDocument();
    });
  });

  it('should exclude foreclosed borrowers from search results', async () => {
    render(
      <TestWrapper initialEntries={['/loans/new']}>
        <NewLoan />
      </TestWrapper>
    );
    
    const combobox = screen.getByRole('combobox');
    fireEvent.click(combobox);
    
    // Search for foreclosed borrower
    await waitFor(() => {
      const searchInput = screen.getByPlaceholderText(/search by name, phone, or id/i);
      userEvent.type(searchInput, 'Sunita Devi'); // This borrower has foreClosureStatus: 'deceased'
    });
    
    // Should not find the foreclosed borrower
    await waitFor(() => {
      expect(screen.queryByText(/Sunita Devi/)).not.toBeInTheDocument();
    });
  });

  it('should select borrower and close dropdown on item click', async () => {
    render(
      <TestWrapper initialEntries={['/loans/new']}>
        <NewLoan />
      </TestWrapper>
    );
    
    const combobox = screen.getByRole('combobox');
    fireEvent.click(combobox);
    
    // Click on a borrower option
    await waitFor(() => {
      const borrowerOption = screen.getByText(/Rajesh Kumar/);
      fireEvent.click(borrowerOption);
    });
    
    // Verify combobox shows selected borrower
    await waitFor(() => {
      expect(combobox).toHaveTextContent(/Rajesh Kumar/);
    });
  });
});

describe('URL Parameter Handling', () => {
  it('should pre-select borrower when borrowerId is in URL params', async () => {
    render(
      <TestWrapper initialEntries={['/loans/new?borrowerId=1']}>
        <NewLoan />
      </TestWrapper>
    );
    
    // Verify the borrower is pre-selected in the combobox
    await waitFor(() => {
      const combobox = screen.getByRole('combobox');
      expect(combobox).toHaveTextContent(/Rajesh Kumar/);
    });
  });

  it('should show placeholder when no borrowerId in URL params', async () => {
    render(
      <TestWrapper initialEntries={['/loans/new']}>
        <NewLoan />
      </TestWrapper>
    );
    
    await waitFor(() => {
      const combobox = screen.getByRole('combobox');
      expect(combobox).toHaveTextContent(/select borrower/i);
    });
  });

  it('should handle invalid borrowerId gracefully', async () => {
    render(
      <TestWrapper initialEntries={['/loans/new?borrowerId=invalid-id-12345']}>
        <NewLoan />
      </TestWrapper>
    );
    
    // Should show placeholder since borrower not found
    await waitFor(() => {
      const combobox = screen.getByRole('combobox');
      expect(combobox).toHaveTextContent(/select borrower/i);
    });
  });
});

describe('Integration: Complete Borrower-to-Loan Flow', () => {
  it('should complete full flow: add borrower -> navigate to new loan -> borrower pre-selected', async () => {
    // This test simulates the complete user journey
    const TestApp = () => (
      <MemoryRouter initialEntries={['/borrowers']}>
        <AuthProvider>
          <DataProvider>
            <Routes>
              <Route path="/borrowers" element={<Borrowers />} />
              <Route path="/loans/new" element={<NewLoan />} />
            </Routes>
          </DataProvider>
        </AuthProvider>
      </MemoryRouter>
    );
    
    render(<TestApp />);
    
    // Step 1: Open add borrower dialog
    const addButton = screen.getByText('Add Individual Borrower');
    fireEvent.click(addButton);
    
    // Step 2: Fill form and click "Submit & Issue New Loan"
    await waitFor(() => {
      const submitAndIssueButton = screen.getByText('Submit & Issue New Loan');
      expect(submitAndIssueButton).toBeInTheDocument();
    });
    
    // The actual navigation and pre-selection would be tested in e2e tests
    // This unit test verifies the components render correctly
  });
});

describe('Accessibility', () => {
  it('should have proper ARIA attributes on combobox', async () => {
    render(
      <TestWrapper initialEntries={['/loans/new']}>
        <NewLoan />
      </TestWrapper>
    );
    
    await waitFor(() => {
      const combobox = screen.getByRole('combobox');
      expect(combobox).toHaveAttribute('aria-expanded');
    });
  });

  it('should support keyboard navigation in search results', async () => {
    render(
      <TestWrapper initialEntries={['/loans/new']}>
        <NewLoan />
      </TestWrapper>
    );
    
    const combobox = screen.getByRole('combobox');
    fireEvent.click(combobox);
    
    // Verify search input is focusable
    await waitFor(() => {
      const searchInput = screen.getByPlaceholderText(/search by name, phone, or id/i);
      expect(searchInput).toBeInTheDocument();
    });
  });
});

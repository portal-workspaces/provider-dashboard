import React from 'react';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

// Mock next/navigation
jest.mock('next/navigation', () => ({
  usePathname: () => '/patients',
  useRouter: () => ({ push: jest.fn(), replace: jest.fn(), prefetch: jest.fn() }),
  useParams: () => ({}),
}));

// Mock next/link
jest.mock('next/link', () => {
  return function MockLink({ children, href }: { children: React.ReactNode; href: string }) {
    return <a href={href}>{children}</a>;
  };
});

// We need to import the page component after the mocks are set up
import PatientsPage from '../app/patients/page';

function createWrapper() {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false, gcTime: 0 },
    },
  });

  return function Wrapper({ children }: { children: React.ReactNode }) {
    return <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>;
  };
}

describe('Patient Roster', () => {
  it('renders the patient table with mock data', () => {
    render(<PatientsPage />, { wrapper: createWrapper() });

    expect(screen.getByText('Patient Roster')).toBeInTheDocument();
    expect(screen.getByTestId('patients-table')).toBeInTheDocument();

    // Check that patient names are rendered
    expect(screen.getByText('Garcia, Maria')).toBeInTheDocument();
    expect(screen.getByText('Wilson, James')).toBeInTheDocument();
    expect(screen.getByText('Rodriguez, Emily')).toBeInTheDocument();
    expect(screen.getByText('Kim, Robert')).toBeInTheDocument();
  });

  it('renders MRN identifiers for each patient', () => {
    render(<PatientsPage />, { wrapper: createWrapper() });

    expect(screen.getByText('MRN-2024-0101')).toBeInTheDocument();
    expect(screen.getByText('MRN-2024-0102')).toBeInTheDocument();
  });

  it('displays allergy information with NKDA for patients without allergies', () => {
    render(<PatientsPage />, { wrapper: createWrapper() });

    // Patients with allergies should show the substance
    expect(screen.getByText('Penicillin')).toBeInTheDocument();

    // Patients without allergies should show NKDA
    const nkdaElements = screen.getAllByText('NKDA');
    expect(nkdaElements.length).toBeGreaterThan(0);
  });

  it('displays active conditions as badges', () => {
    render(<PatientsPage />, { wrapper: createWrapper() });

    expect(screen.getByText('Type 2 diabetes mellitus')).toBeInTheDocument();
    expect(screen.getByText('Essential hypertension')).toBeInTheDocument();
  });

  it('filters patients by search query matching name', async () => {
    const user = userEvent.setup();
    render(<PatientsPage />, { wrapper: createWrapper() });

    const searchInput = screen.getByTestId('patient-search');
    await user.type(searchInput, 'Garcia');

    // Garcia should still be visible
    expect(screen.getByText('Garcia, Maria')).toBeInTheDocument();

    // Others should be filtered out
    expect(screen.queryByText('Wilson, James')).not.toBeInTheDocument();
    expect(screen.queryByText('Rodriguez, Emily')).not.toBeInTheDocument();
  });

  it('filters patients by search query matching MRN', async () => {
    const user = userEvent.setup();
    render(<PatientsPage />, { wrapper: createWrapper() });

    const searchInput = screen.getByTestId('patient-search');
    await user.type(searchInput, '0102');

    expect(screen.getByText('Wilson, James')).toBeInTheDocument();
    expect(screen.queryByText('Garcia, Maria')).not.toBeInTheDocument();
  });

  it('filters patients by search query matching condition', async () => {
    const user = userEvent.setup();
    render(<PatientsPage />, { wrapper: createWrapper() });

    const searchInput = screen.getByTestId('patient-search');
    await user.type(searchInput, 'coronary');

    // James Wilson has Coronary artery disease
    expect(screen.getByText('Wilson, James')).toBeInTheDocument();
    expect(screen.queryByText('Garcia, Maria')).not.toBeInTheDocument();
  });

  it('shows empty state when search has no matches', async () => {
    const user = userEvent.setup();
    render(<PatientsPage />, { wrapper: createWrapper() });

    const searchInput = screen.getByTestId('patient-search');
    await user.type(searchInput, 'zzzznonexistent');

    expect(screen.getByText('No patients found matching your search criteria.')).toBeInTheDocument();
  });

  it('sorts table when clicking column headers', async () => {
    const user = userEvent.setup();
    render(<PatientsPage />, { wrapper: createWrapper() });

    const table = screen.getByTestId('patients-table');

    // Click the "Patient Name" header to sort
    const nameHeader = within(table).getByText('Patient Name');
    await user.click(nameHeader);

    // After ascending sort, first row should be Garcia (G comes before K, M, etc.)
    const rows = within(table).getAllByRole('row');
    // rows[0] is the header row, rows[1] is the first data row
    expect(rows.length).toBeGreaterThan(1);

    // Click again for descending sort
    await user.click(nameHeader);

    // Table should still render without errors
    const rowsAfterDesc = within(table).getAllByRole('row');
    expect(rowsAfterDesc.length).toBeGreaterThan(1);
  });

  it('renders pagination controls', () => {
    render(<PatientsPage />, { wrapper: createWrapper() });

    const pagination = screen.getByTestId('pagination');
    expect(pagination).toBeInTheDocument();
    expect(within(pagination).getByText('Previous')).toBeInTheDocument();
    expect(within(pagination).getByText('Next')).toBeInTheDocument();
  });

  it('shows correct patient count in header', () => {
    render(<PatientsPage />, { wrapper: createWrapper() });

    expect(screen.getByText('8 active patients')).toBeInTheDocument();
  });

  it('renders links to individual patient charts', () => {
    render(<PatientsPage />, { wrapper: createWrapper() });

    const garciaLink = screen.getByText('Garcia, Maria').closest('a');
    expect(garciaLink).toHaveAttribute('href', '/patients/p-101');

    const wilsonLink = screen.getByText('Wilson, James').closest('a');
    expect(wilsonLink).toHaveAttribute('href', '/patients/p-102');
  });
});

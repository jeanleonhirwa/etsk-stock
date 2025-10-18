import { render, screen } from '@testing-library/react';
import { BrowserRouter as Router } from 'react-router-dom';
import Sidebar from './Sidebar';

test('renders sidebar with navigation links', () => {
  render(
    <Router>
      <Sidebar />
    </Router>
  );

  // Check for the header
  expect(screen.getByText(/ETSK Stock/i)).toBeInTheDocument();

  // Check for navigation links
  expect(screen.getByText(/Dashboard/i)).toBeInTheDocument();
  expect(screen.getByText(/Requests/i)).toBeInTheDocument();
  expect(screen.getByText(/Stock/i)).toBeInTheDocument();
  expect(screen.getByText(/History/i)).toBeInTheDocument();
  expect(screen.getByText(/Users/i)).toBeInTheDocument();
});

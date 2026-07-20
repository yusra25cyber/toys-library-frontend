import { render, screen } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import { Input } from '../components/ui/Input';

describe('Input', () => {
  it('renders with label', () => {
    render(<Input label="Full Name" />);
    expect(screen.getByText('Full Name')).toBeInTheDocument();
    expect(screen.getByLabelText('Full Name')).toBeInTheDocument();
  });

  it('shows error message', () => {
    render(<Input label="Email" error="Invalid email" />);
    expect(screen.getByText('Invalid email')).toBeInTheDocument();
    expect(screen.getByRole('alert')).toHaveTextContent('Invalid email');
  });

  it('sets aria-invalid when error', () => {
    render(<Input label="Test" error="Error" />);
    expect(screen.getByLabelText('Test')).toHaveAttribute('aria-invalid', 'true');
  });

  it('passes additional props', () => {
    render(<Input label="Name" placeholder="Enter name" />);
    expect(screen.getByPlaceholderText('Enter name')).toBeInTheDocument();
  });
});

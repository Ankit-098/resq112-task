import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { App } from './App';

describe('App', () => {
  it('renders the scaffold shell without crashing', () => {
    render(<App />);
    expect(screen.getByLabelText('Incident queue')).toBeInTheDocument();
    expect(screen.getByLabelText('Live dispatch map')).toBeInTheDocument();
  });
});

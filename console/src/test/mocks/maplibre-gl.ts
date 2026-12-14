import { vi } from 'vitest';

export const mockMapInstance = {
  on: vi.fn(),
  off: vi.fn(),
  remove: vi.fn(),
  addSource: vi.fn(),
  getSource: vi.fn(),
  addLayer: vi.fn(),
  getLayer: vi.fn(),
  setFilter: vi.fn(),
  flyTo: vi.fn(),
  easeTo: vi.fn(),
  getCanvas: vi.fn(() => ({ style: { cursor: '' } })),
};

export const Map = vi.fn(() => mockMapInstance);

export default {
  Map,
};

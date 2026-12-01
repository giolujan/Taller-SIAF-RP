import { siguienteCorrelativo } from './correlativo.util';

describe('siguienteCorrelativo', () => {
  it('sigue al mayor número simple', () => {
    expect(siguienteCorrelativo(['0005', '0004', '0006', '0008', '0007'])).toBe('0009');
  });

  it('ignora las modificaciones y los vacíos', () => {
    expect(siguienteCorrelativo(['0008', '0008-0001', '0008-0002', ''])).toBe('0009');
  });

  it('sin documentos empieza en 0001', () => {
    expect(siguienteCorrelativo([])).toBe('0001');
  });
});

import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { MOCK_ALUMNO } from '../data/mockAlumno';
import * as academicoService from '../services/academicoService';
import { HistorialPage } from './HistorialPage';

describe('HistorialPage', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('muestra las inscripciones y permite filtrar por estado', async () => {
    const user = userEvent.setup();
    vi.spyOn(academicoService, 'getMisInscripciones').mockResolvedValue(MOCK_ALUMNO.inscripciones);

    render(<HistorialPage />);

    expect(await screen.findByText('Historial académico')).toBeInTheDocument();
    expect(screen.getByText('Fundamentos de Programación')).toBeInTheDocument();
    expect(screen.getByText('Bases de Datos I')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'APROBADA' }));
    expect(screen.getByText('Fundamentos de Programación')).toBeInTheDocument();
    expect(screen.queryByText('Bases de Datos I')).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'LIBRE' }));
    expect(
      screen.getByText('No hay inscripciones para mostrar en este filtro.')
    ).toBeInTheDocument();
  });

  it('muestra mensaje de error si falla la carga del historial', async () => {
    vi.spyOn(academicoService, 'getMisInscripciones').mockRejectedValue(
      new Error('Error de red')
    );

    render(<HistorialPage />);

    expect(await screen.findByText('Error de red')).toBeInTheDocument();
  });
});

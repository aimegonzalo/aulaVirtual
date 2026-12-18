import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { MOCK_ALUMNO } from '../data/mockAlumno';
import * as academicoService from '../services/academicoService';
import * as authService from '../services/authService';
import { PlanEstudiosPage } from './PlanEstudiosPage';

describe('PlanEstudiosPage', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('muestra el plan de estudios del alumno con el estado de cada materia', async () => {
    vi.spyOn(authService, 'getDashboard').mockResolvedValue(MOCK_ALUMNO);
    vi.spyOn(academicoService, 'getCarreras').mockResolvedValue(MOCK_ALUMNO.carreras);

    render(<PlanEstudiosPage />);

    expect(await screen.findByText('Plan de estudios')).toBeInTheDocument();
    expect(screen.getByText('Analista de Sistemas')).toBeInTheDocument();
    expect(screen.getByText('Fundamentos de Programación')).toBeInTheDocument();
    expect(screen.getByText('Bases de Datos I')).toBeInTheDocument();
    expect(screen.getAllByText('Aprobada')).toHaveLength(2);
    expect(screen.getAllByText('En curso / Regular')).toHaveLength(3);
  });

  it('permite asignar una carrera cuando el alumno todavía no tiene ninguna', async () => {
    const user = userEvent.setup();
    const alumnoSinCarrera = { ...MOCK_ALUMNO, carreras: [], inscripciones: [] };

    vi.spyOn(authService, 'getDashboard')
      .mockResolvedValueOnce(alumnoSinCarrera)
      .mockResolvedValueOnce(MOCK_ALUMNO);
    vi.spyOn(academicoService, 'getCarreras').mockResolvedValue(MOCK_ALUMNO.carreras);
    const asignarSpy = vi.spyOn(academicoService, 'asignarMiCarrera').mockResolvedValue();

    render(<PlanEstudiosPage />);

    expect(
      await screen.findByText('Todavía no tenés una carrera asignada')
    ).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Elegir carrera' }));

    await waitFor(() => {
      expect(asignarSpy).toHaveBeenCalledWith(String(MOCK_ALUMNO.carreras[0].id));
    });
  });
});

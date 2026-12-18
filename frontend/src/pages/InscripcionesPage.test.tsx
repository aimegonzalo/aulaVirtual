import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import * as academicoService from '../services/academicoService';
import type { Comision, Inscripcion } from '../types/domain';
import { InscripcionesPage } from './InscripcionesPage';

const comisionDisponible: Comision = {
  id: 'com-1',
  codigo: 'PROG-1A',
  anio: 2026,
  cuatrimestre: 1,
  cupoMaximo: 30,
  cuposDisponibles: 10,
  turno: 'NOCHE',
  materia: { id: 'mat-1', nombre: 'Fundamentos de Programación', cargaHoraria: 6 },
};

const comisionSinCupo: Comision = {
  id: 'com-2',
  codigo: 'BD-1B',
  anio: 2026,
  cuatrimestre: 1,
  cupoMaximo: 20,
  cuposDisponibles: 0,
  turno: 'TARDE',
  materia: { id: 'mat-2', nombre: 'Bases de Datos I', cargaHoraria: 4 },
};

describe('InscripcionesPage', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('muestra estado vacío cuando no hay comisiones cargadas', async () => {
    vi.spyOn(academicoService, 'getComisiones').mockResolvedValue([]);
    vi.spyOn(academicoService, 'getMisInscripciones').mockResolvedValue([]);

    render(<InscripcionesPage />);

    expect(
      await screen.findByText('Todavía no hay comisiones disponibles cargadas.')
    ).toBeInTheDocument();
  });

  it('permite inscribirse y darse de baja actualizando el estado en pantalla', async () => {
    const user = userEvent.setup();
    const inscripcionActiva: Inscripcion = {
      id: 'ins-1',
      fechaInscripcion: '2026-03-01',
      notaFinal: null,
      estado: 'ACTIVA',
      comision: comisionDisponible,
    };

    const getComisionesSpy = vi
      .spyOn(academicoService, 'getComisiones')
      .mockResolvedValueOnce([comisionDisponible, comisionSinCupo])
      .mockResolvedValueOnce([comisionDisponible, comisionSinCupo])
      .mockResolvedValueOnce([comisionDisponible, comisionSinCupo]);

    const getMisSpy = vi
      .spyOn(academicoService, 'getMisInscripciones')
      .mockResolvedValueOnce([])
      .mockResolvedValueOnce([inscripcionActiva])
      .mockResolvedValueOnce([{ ...inscripcionActiva, estado: 'BAJA' }]);

    const inscribirseSpy = vi
      .spyOn(academicoService, 'inscribirse')
      .mockResolvedValue(inscripcionActiva);
    const bajaSpy = vi
      .spyOn(academicoService, 'darseDeBaja')
      .mockResolvedValue({ ...inscripcionActiva, estado: 'BAJA' });

    render(<InscripcionesPage />);

    expect(await screen.findByText('Fundamentos de Programación')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Sin cupo' })).toBeDisabled();

    await user.click(screen.getByRole('button', { name: 'Inscribirme' }));

    await waitFor(() => {
      expect(inscribirseSpy).toHaveBeenCalledWith('com-1');
    });
    expect(await screen.findByRole('button', { name: 'Darme de baja' })).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Darme de baja' }));

    await waitFor(() => {
      expect(bajaSpy).toHaveBeenCalledWith('ins-1');
    });
    expect(getComisionesSpy).toHaveBeenCalledTimes(3);
    expect(getMisSpy).toHaveBeenCalledTimes(3);
  });
});

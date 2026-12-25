import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import * as docenteService from '../services/docenteService';
import * as materialesService from '../services/materialesService';
import type { Comision, InscripcionDocente } from '../types/domain';
import { DocenteComisionesPage } from './DocenteComisionesPage';

const comisionMock: Comision = {
  id: 'com-1',
  codigo: 'PROG-1A',
  anio: 2026,
  cuatrimestre: 1,
  cupoMaximo: 30,
  turno: 'NOCHE',
  materia: { id: 'mat-1', nombre: 'Fundamentos de Programación', cargaHoraria: 6 },
};

const inscripcionMock: InscripcionDocente = {
  id: 'ins-1',
  fechaInscripcion: '2026-03-01',
  notaFinal: null,
  estado: 'ACTIVA',
  alumno: {
    id: 'alu-1',
    nombre: 'Lucía',
    apellido: 'Fernández',
    email: 'lucia@uni.edu',
    dni: '40123456',
  },
};

describe('DocenteComisionesPage', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('carga comisiones, permite calificar un alumno y publicar un material', async () => {
    const user = userEvent.setup();
    vi.spyOn(docenteService, 'getComisionesDocente').mockResolvedValue([comisionMock]);
    vi.spyOn(docenteService, 'getInscripcionesComision').mockResolvedValue([inscripcionMock]);
    vi.spyOn(materialesService, 'getMaterialesComision').mockResolvedValue([]);

    const calificarSpy = vi.spyOn(docenteService, 'calificarInscripcion').mockResolvedValue({
      ...inscripcionMock,
      notaFinal: 9,
      estado: 'APROBADA',
    });

    const crearMatSpy = vi.spyOn(materialesService, 'crearMaterial').mockResolvedValue({
      id: 'mat-10',
      titulo: 'Clase 1',
      descripcion: '',
      urlRecurso: 'https://ejemplo.com/clase1',
      fechaPublicacion: '2026-12-20',
      tipo: 'LINK',
    });

    render(<DocenteComisionesPage />);

    expect(await screen.findByText('Lucía Fernández')).toBeInTheDocument();

    await user.type(screen.getByLabelText('Nota de Lucía Fernández'), '9');
    await user.selectOptions(screen.getByLabelText('Estado de Lucía Fernández'), 'APROBADA');
    await user.click(screen.getByRole('button', { name: 'Guardar' }));

    await waitFor(() => {
      expect(calificarSpy).toHaveBeenCalledWith('ins-1', {
        notaFinal: 9,
        estado: 'APROBADA',
      });
    });

    await user.type(screen.getByPlaceholderText('Título del material *'), 'Clase 1');
    await user.type(
      screen.getByPlaceholderText('URL del recurso (https://...) *'),
      'https://ejemplo.com/clase1'
    );
    await user.click(screen.getByRole('button', { name: 'Publicar material' }));

    await waitFor(() => {
      expect(crearMatSpy).toHaveBeenCalledWith('com-1', {
        titulo: 'Clase 1',
        descripcion: '',
        urlRecurso: 'https://ejemplo.com/clase1',
        tipo: 'LINK',
      });
    });
    expect(await screen.findByText('Clase 1')).toBeInTheDocument();
  });
});

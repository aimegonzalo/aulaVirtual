import { render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import * as academicoService from '../services/academicoService';
import * as materialesService from '../services/materialesService';
import type { Comision, Inscripcion } from '../types/domain';
import { MaterialesPage } from './MaterialesPage';

const comisionActiva: Comision = {
  id: 'com-1',
  codigo: 'PROG-1A',
  anio: 2026,
  cuatrimestre: 1,
  cupoMaximo: 30,
  turno: 'NOCHE',
  materia: { id: 'mat-1', nombre: 'Fundamentos de Programación', cargaHoraria: 6 },
};

const comisionBaja: Comision = {
  id: 'com-2',
  codigo: 'BD-1B',
  anio: 2026,
  cuatrimestre: 1,
  cupoMaximo: 30,
  turno: 'TARDE',
  materia: { id: 'mat-2', nombre: 'Bases de Datos I', cargaHoraria: 4 },
};

describe('MaterialesPage', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('muestra estado vacío cuando no hay inscripciones activas', async () => {
    vi.spyOn(academicoService, 'getMisInscripciones').mockResolvedValue([
      {
        id: 'ins-baja',
        fechaInscripcion: '2026-03-01',
        notaFinal: null,
        estado: 'BAJA',
        comision: comisionBaja,
      },
    ]);

    render(<MaterialesPage />);

    expect(
      await screen.findByText('Todavía no tenés inscripciones activas para ver materiales.')
    ).toBeInTheDocument();
  });

  it('muestra los materiales únicamente de las comisiones activas', async () => {
    const inscripciones: Inscripcion[] = [
      {
        id: 'ins-1',
        fechaInscripcion: '2026-03-01',
        notaFinal: null,
        estado: 'ACTIVA',
        comision: comisionActiva,
      },
      {
        id: 'ins-2',
        fechaInscripcion: '2026-03-01',
        notaFinal: null,
        estado: 'BAJA',
        comision: comisionBaja,
      },
    ];

    vi.spyOn(academicoService, 'getMisInscripciones').mockResolvedValue(inscripciones);
    const getMatSpy = vi.spyOn(materialesService, 'getMaterialesComision').mockResolvedValue([
      {
        id: 'm-1',
        titulo: 'Guía de Variables',
        descripcion: 'Práctica 1',
        urlRecurso: 'https://ejemplo.com/guia.pdf',
        fechaPublicacion: '2026-12-20',
        tipo: 'PDF',
      },
    ]);

    render(<MaterialesPage />);

    expect(await screen.findByText('Fundamentos de Programación')).toBeInTheDocument();
    expect(screen.getByText('Guía de Variables')).toBeInTheDocument();
    expect(screen.queryByText('Bases de Datos I')).not.toBeInTheDocument();
    expect(getMatSpy).toHaveBeenCalledTimes(1);
    expect(getMatSpy).toHaveBeenCalledWith('com-1');
  });
});

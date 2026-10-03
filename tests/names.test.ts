import { describe, it, expect } from 'vitest';
import { localizeName, localizePlace } from '../src/lib/names';

describe('localizeName', () => {
  it.each([
    ['Federal University of Pernambuco', 'pt', 'Universidade Federal de Pernambuco (UFPE)'],
    ['Federal University of Campina Grande', 'pt', 'Universidade Federal de Campina Grande (UFCG)'],
    ['University of Pernambuco (UPE)', 'pt', 'Universidade de Pernambuco (UPE)'],
    ['State University of Paraíba (UEPB)', 'pt', 'Universidade Estadual da Paraíba (UEPB)'],
    ['State University of Paraíba (UEPB)', 'es', 'Universidad Estatal de Paraíba (UEPB)'],
    ['Federal University of Pernambuco', 'es', 'Universidad Federal de Pernambuco'],
    ['Brazilian Region of the International Biometric Society (RBras)', 'pt', 'Região Brasileira da Sociedade Internacional de Biometria (RBras)'],
    ['Brazilian Region of the International Biometric Society (RBras)', 'es', 'Región Brasileña de la Sociedad Internacional de Biometría (RBras)'],
    ['Virtual University of the State of São Paulo (UNIVESP)', 'pt', 'Universidade Virtual do Estado de São Paulo (UNIVESP)'],
    ['Virtual University of the State of São Paulo (UNIVESP)', 'es', 'Universidad Virtual del Estado de São Paulo (UNIVESP)'],
    ['B.Sc. in Statistics', 'pt', 'Bacharelado em Estatística'],
    ['Mathematics Teaching Degree', 'es', 'Profesorado en Matemática'],
    ['Data Science', 'pt', 'Ciência de Dados'],
    ['Data Science', 'es', 'Ciencia de Datos'],
  ] as const)('%s (%s)', (i, l, o) => expect(localizeName(i, l)).toBe(o));
  it('keeps English for en', () => {
    expect(localizeName('Federal University of Pernambuco', 'en')).toBe('Federal University of Pernambuco');
    expect(localizeName('Data Science', 'en')).toBe('Data Science');
  });
  it('passes unmapped names through and never throws', () => {
    expect(localizeName('Pontificia Universidad Católica de Chile', 'pt')).toBe('Pontificia Universidad Católica de Chile');
    expect(localizeName('constructor', 'pt')).toBe('constructor');
    expect(localizeName('', 'es')).toBe('');
  });
});

describe('localizePlace', () => {
  it.each([
    ['Recife, Brazil', 'pt', 'Recife, Brasil'],
    ['Caruaru, Brazil', 'es', 'Caruaru, Brasil'],
    ['Campina Grande, Brazil', 'pt', 'Campina Grande, Brasil'],
    ['London, United Kingdom', 'pt', 'Londres, Reino Unido'],
    ['London, United Kingdom', 'es', 'Londres, Reino Unido'],
    ['Macul, Chile', 'pt', 'Macul, Chile'],
    ['Macaparana/PE', 'pt', 'Macaparana/PE'],
  ] as const)('%s (%s)', (i, l, o) => expect(localizePlace(i, l)).toBe(o));
  it('keeps English for en', () => expect(localizePlace('Recife, Brazil', 'en')).toBe('Recife, Brazil'));
});

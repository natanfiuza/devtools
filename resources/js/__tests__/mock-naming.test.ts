import { describe, expect, it } from 'vitest';
import {
    modelName,
    pluralWord,
    singularWord,
    studly,
    tableForColumn,
} from '@/lib/ddl/naming';

/**
 * O nome da tabela para o nome do modelo.
 *
 * A regra e um punhado de casos, e nao um infletor de ingles: quando ela nao
 * se aplica com confianca o nome e mantido **com aviso** - um nome revisavel e
 * melhor que um nome silenciosamente errado.
 */

describe('singular', () => {
    it('aplica as regras que se aplicam com confianca', () => {
        expect(singularWord('users')).toEqual({
            name: 'user',
            uncertain: false,
        });
        expect(singularWord('categories')).toEqual({
            name: 'category',
            uncertain: false,
        });
        expect(singularWord('boxes')).toEqual({
            name: 'box',
            uncertain: false,
        });
        expect(singularWord('order_items')).toEqual({
            name: 'order_item',
            uncertain: false,
        });
    });

    it('mantem o nome e avisa quando a regra nao se aplica', () => {
        expect(singularWord('status')).toEqual({
            name: 'status',
            uncertain: true,
        });
        expect(singularWord('data')).toEqual({
            name: 'data',
            uncertain: true,
        });
        expect(singularWord('people')).toEqual({
            name: 'person',
            uncertain: true,
        });
        expect(singularWord('children')).toEqual({
            name: 'child',
            uncertain: true,
        });
    });
});

describe('modelName e studly', () => {
    it('monta o nome do modelo em StudlyCase', () => {
        expect(modelName('order_items')).toEqual({
            name: 'OrderItem',
            uncertain: false,
        });
        expect(modelName('users')).toEqual({
            name: 'User',
            uncertain: false,
        });
    });

    it('preserva a incerteza no nome do modelo', () => {
        expect(modelName('people')).toEqual({
            name: 'Person',
            uncertain: true,
        });
    });

    it('troca o separador por maiuscula', () => {
        expect(studly('user_profiles')).toBe('UserProfiles');
        expect(studly('users')).toBe('Users');
    });
});

describe('plural da coluna', () => {
    it('deriva a tabela do `foreignId`', () => {
        expect(pluralWord('category')).toBe('categories');
        expect(pluralWord('box')).toBe('boxes');
        expect(pluralWord('user')).toBe('users');
    });

    it('so aceita a convencao `<prefixo>_id`', () => {
        expect(tableForColumn('category_id')).toBe('categories');
        expect(tableForColumn('tenant_id')).toBe('tenants');
        expect(tableForColumn('id')).toBeNull();
        expect(tableForColumn('owner')).toBeNull();
    });
});

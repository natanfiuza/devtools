import {
    BookOpen,
    Container,
    Database,
    GitBranch,
    Globe,
    Terminal,
} from '@lucide/vue';
import type { Component } from 'vue';

/**
 * Icone de cada grupo de cheatsheet.
 *
 * O payload do servidor nao carrega componente: o grupo e um dado, e o icone
 * e uma escolha de interface. Um grupo novo cai no `BookOpen`, para a tela
 * nunca ficar sem icone.
 */
const groupIcons: Record<string, Component> = {
    git: GitBranch,
    sql: Database,
    http: Globe,
    shell: Terminal,
    docker: Container,
};

export function groupIcon(id: string): Component {
    return groupIcons[id] ?? BookOpen;
}

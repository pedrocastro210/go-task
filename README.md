# GoTask

Aplicação web de gerenciamento de tarefas no estilo **Kanban**, desenvolvida com **Angular 19** como projeto de portfólio. O GoTask permite criar, editar, mover e excluir tarefas entre colunas de status, adicionar comentários e persistir tudo localmente — sem necessidade de backend.

---

## Sobre o projeto

O **GoTask** é um gerenciador de tarefas pessoal inspirado em ferramentas como Trello e Jira, com interface limpa e fluxo de trabalho em três colunas:

| Coluna     | Status   |
|------------|----------|
| A fazer    | `to-do`  |
| Fazendo    | `doing`  |
| Concluído  | `done`   |

O projeto foi construído do zero com foco em demonstrar boas práticas de front-end moderno: arquitetura organizada, reatividade com RxJS, componentes standalone, formulários reativos, drag-and-drop nativo do Angular CDK e persistência de estado no navegador.

---

## Funcionalidades

- **Criação de tarefas** — modal com formulário reativo e validação (mínimo de 10 caracteres em nome e descrição)
- **Edição de tarefas** — reutilização do mesmo modal em modo `create` / `edit`
- **Exclusão de tarefas** — remoção direta pelo card
- **Kanban com drag-and-drop** — arrastar cards entre colunas para alterar o status ou reordenar dentro da mesma coluna
- **Comentários por tarefa** — adicionar e remover comentários em modal dedicado
- **Persistência local** — dados salvos automaticamente no `localStorage` do navegador
- **Interface responsiva** — layout adaptável com scroll horizontal nas colunas em telas menores
- **Feedback visual** — contadores por coluna, estados vazios, validação inline e microinterações nos botões

---

## Stack tecnológica

| Tecnologia | Versão | Papel no projeto |
|---|---|---|
| [Angular](https://angular.dev/) | 19.2 | Framework principal (standalone components, signals-ready) |
| [TypeScript](https://www.typescriptlang.org/) | 5.7 | Tipagem estática e contratos de domínio |
| [RxJS](https://rxjs.dev/) | 7.8 | Gerenciamento reativo de estado com `BehaviorSubject` |
| [Angular CDK](https://material.angular.io/cdk/categories) | 19.2 | Dialog (modais) e Drag & Drop (Kanban) |
| [Tailwind CSS](https://tailwindcss.com/) | 4.1 | Estilização utilitária com PostCSS |
| [Jasmine + Karma](https://jasmine.github.io/) | 5.6 / 6.4 | Infraestrutura de testes unitários |

---

## Arquitetura

O projeto segue uma organização inspirada em **Domain-Driven Design (DDD)** adaptada para front-end, separando responsabilidades em camadas claras:

```
src/app/
├── core/                  # Infraestrutura e serviços globais
│   ├── layout/            # Componentes estruturais (header, welcome)
│   ├── services/          # TaskService, ModalControllerService
│   └── interfaces/        # Contratos de formulário e modais
├── domain/                # Regras e modelos de negócio
│   └── tasks/
│       ├── enums/         # TaskStatusEnum
│       ├── interfaces/    # ITask, IComment
│       └── types/         # TaskStatus (union type)
├── features/              # Funcionalidades da aplicação
│   └── tasks/
│       └── components/    # Cards, modais, listas, conteúdo principal
└── shared/                # Utilitários reutilizáveis
    └── utils/
```

### Diagrama de fluxo de dados

```mermaid
flowchart TD
    UI[Componentes de UI] -->|ações do usuário| TS[TaskService]
  TS -->|BehaviorSubject| OBS[Observables públicos]
    OBS -->|async pipe| UI
    TS -->|persistência| LS[(localStorage)]
    UI -->|abrir modal| MC[ModalControllerService]
    MC -->|Angular CDK Dialog| MOD[Modais]
    MOD -->|resultado| TS
```

---

## Decisões de arquitetura

### 1. Componentes standalone (sem NgModules)

Todos os componentes utilizam a API standalone do Angular 19, eliminando a necessidade de módulos e simplificando imports explícitos. Isso reduz boilerplate e alinha o projeto com a direção atual do framework.

### 2. Separação `core` / `domain` / `features` / `shared`

- **`domain`** — concentra enums, interfaces e types do negócio, sem dependência de Angular
- **`core`** — serviços singleton (`providedIn: 'root'`) e layout global
- **`features`** — componentes de tela agrupados por funcionalidade
- **`shared`** — funções puras reutilizáveis (ex.: geração de IDs)

Essa divisão facilita evolução futura (ex.: adicionar autenticação em `core`, novas features sem poluir o domínio).

### 3. Estado reativo com RxJS e `BehaviorSubject`

O `TaskService` mantém três streams independentes (`todoTasks`, `doingTasks`, `doneTasks`), cada uma com:

- `BehaviorSubject` privado como fonte da verdade
- Observable público com `structuredClone` para imutabilidade
- Persistência automática via `tap` no pipe

Isso garante que qualquer componente inscrito receba dados atualizados sem acoplamento direto entre componentes.

### 4. `ModalControllerService` como fachada de modais

Em vez de espalhar lógica de abertura de dialogs pelos componentes, um serviço centraliza configuração (tamanho, dados) e retorna `DialogRef`. Os componentes apenas reagem ao `closed` do modal.

### 5. Angular CDK em vez de biblioteca de UI completa

O CDK fornece primitivas headless (Dialog, DragDrop) sem impor um design system. Isso permitiu construir uma interface customizada com Tailwind, mantendo controle total sobre o visual.

### 6. Persistência com `localStorage`

Para um projeto de portfólio sem backend, o `localStorage` oferece persistência real entre sessões com zero infraestrutura. Cada coluna do Kanban é salva com sua própria chave (`to-do`, `doing`, `done`).

### 7. IDs únicos com timestamp + random

A função `generateUniqueIdWithTimestamp` combina timestamp em base 36 com um segmento aleatório, gerando IDs legíveis e com baixa probabilidade de colisão — suficiente para uso client-side.

---

## Precauções e boas práticas adotadas

| Precaução | Implementação |
|---|---|
| **Imutabilidade** | `structuredClone` nos observables e spread operator nas atualizações de listas |
| **Validação de formulários** | `Validators.required` + `Validators.minLength(10)` com feedback visual no template |
| **Tratamento de erros no storage** | `try/catch` em leitura e escrita do `localStorage` com log de erro |
| **Guard clauses** | Verificação de índice (`=== -1`) antes de mover, editar ou excluir tarefas |
| **Separação de concerns** | Componentes de UI não acessam `localStorage` diretamente — apenas o serviço |
| **Clonagem ao abrir modal de comentários** | `structuredClone(this.task)` evita mutação acidental do estado global |
| **Tipagem forte** | Interfaces (`ITask`, `IComment`), enums e union types em todo o domínio |
| **Acessibilidade básica** | Atributos `alt` em imagens e `title` em textos truncados |

---

## Aprendizados

Este projeto consolidou e aprofundou conhecimentos em:

1. **Arquitetura front-end escalável** — migração para estrutura DDD (ver [PR #1](https://github.com/pedrocastro210/go-task/pull/1)) mostrou na prática como reorganizar um projeto Angular sem quebrar funcionalidades
2. **Programação reativa** — uso de `BehaviorSubject`, pipes (`map`, `tap`) e `async` pipe no template com a sintaxe `@let` do Angular 19
3. **Drag-and-drop entre listas conectadas** — configuração de `cdkDropListConnectedTo` e distinção entre reordenação interna e transferência entre colunas
4. **Modais tipados com CDK Dialog** — injeção de `DIALOG_DATA`, `DialogRef` e retorno tipado ao fechar
5. **Tailwind CSS v4** — configuração via PostCSS, utilities customizadas (`scrollbar-hidden`) e design system com tokens de cor consistentes
6. **Formulários reativos** — `FormGroup`/`FormControl`, validação síncrona e desabilitação condicional de botões
7. **Control flow moderno** — `@if`, `@for` com `track` no lugar de `*ngIf` / `*ngFor`

---

## Como iniciar o projeto

### Pré-requisitos

- [Node.js](https://nodejs.org/) 18+ (recomendado: 20 LTS)
- [npm](https://www.npmjs.com/) 9+

### Instalação

```bash
# Clone o repositório
git clone https://github.com/pedrocastro210/go-task.git
cd go-task

# Instale as dependências
npm install
```

### Desenvolvimento

```bash
# Inicia o servidor de desenvolvimento
npm start
# ou
ng serve
```

Acesse [http://localhost:4200](http://localhost:4200) no navegador. A aplicação recarrega automaticamente ao salvar alterações.

### Build de produção

```bash
npm run build
```

Os artefatos serão gerados em `dist/go-task/`.

### Testes

```bash
npm test
```

Executa os testes unitários com Karma + Jasmine no navegador.

---

## Estrutura de dados

### Tarefa (`ITask`)

```typescript
interface ITask {
  id: string;
  name: string;
  description: string;
  comments: IComment[];
  status: 'to-do' | 'doing' | 'done';
}
```

### Comentário (`IComment`)

```typescript
interface IComment {
  id: string;
  description: string;
}
```

Os dados são persistidos no `localStorage` com as chaves `to-do`, `doing` e `done`.

---

## Autor

**Pedro Castro**

Projeto desenvolvido como demonstração de competências em desenvolvimento front-end com Angular.

---

## Licença

Este projeto é de uso pessoal e portfólio. Consulte o repositório para detalhes de licenciamento.

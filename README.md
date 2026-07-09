# OVGS — Sistema de Gestão de Ordens de Venda (Frontend)

Solução frontend para o desafio técnico **OVGS** (Ordens de Venda), cobrindo o ciclo completo das OVs com **API REST simulada (MSW)**, **persistência local (IndexedDB)** e interface em **pt-BR**.

---

## Tecnologias

| Camada | Tecnologia |
|---|---|
| Runtime | Node.js |
| Linguagem | TypeScript |
| Framework | Next.js 16 (App Router) |
| UI | React 19 + Tailwind CSS 4 |
| Estado global | Redux Toolkit |
| Validação | Zod |
| API simulada | MSW 2 — endpoints REST `/api/v1/*` |
| Persistência | Dexie (IndexedDB) |
| Testes unitários/integração | Vitest + fake-indexeddb |
| Testes E2E | Cypress |
| CI | GitHub Actions |
| Ícones | Lucide React |

---

## Como executar

```bash
# Instalar dependências
npm install

# Desenvolvimento
npm run dev

# Build de produção
npm run build
npm start

# Testes unitários e integração
npm test

# Testes E2E (sobe servidor na porta 3099)
npm run test:e2e

# Abrir Cypress interativamente
npm run cypress:open
```

Acesse [http://localhost:3000](http://localhost:3000).

Na primeira execução, o sistema popula automaticamente dados de exemplo (clientes, transportes, itens e uma ordem).

---

## Escopo do desafio — checklist

Referência: trilha **Desenvolvedor Front-end** (APIs mockadas permitidas).

### Funcionalidades obrigatórias

| Requisito | Status | Onde |
|---|---|---|
| Gestão de Ordens de Venda | OK | `/ordens`, `/ordens/nova`, `/ordens/[id]` |
| Monitoramento operacional | OK | `/monitoramento` |
| Central de Agendamento | OK | `/agendamento` |
| Cadastro de clientes | OK | `/clientes` |
| Cadastro de tipos de transporte | OK | `/tipos-transporte` |
| Cadastro de itens | OK | `/itens` |
| Integração com APIs | OK | MSW + client HTTP (`src/lib/api/`) |
| Tratamento de estados | OK | Redux + máquina de estados |
| Validações de entrada | OK | Zod (UI) + asserts (domínio) |
| Auditoria | OK | `/auditoria` + timeline na ordem |

### Regras de negócio

| Regra | Implementação |
|---|---|
| Cliente com transportes autorizados | `Customer.authorizedTransportTypeIds` |
| OV só com transporte autorizado | Filtro na UI + `assertTransportAuthorizedForCustomer()` |
| Tipos de transporte extensíveis | Cadastro dinâmico; regras usam IDs, não enum fixo |
| OV: 1 cliente, 1 transporte, ≥1 item | Validação Zod + repositório |
| Fluxo `CRIADA → PLANEJADA → AGENDADA → EM_TRANSPORTE → ENTREGUE` | `order-state-machine.ts` |
| Transições inválidas rejeitadas | `InvalidTransitionError` + feedback na UI |
| `PLANEJADA → AGENDADA` só via agendamento confirmado | `assertManualStatusTransition()` |
| Itens pré-cadastrados com SKU único | Catálogo + bloqueio de SKU duplicado |
| Auditoria: criação, status, agendamento, transporte | `recordAuditEvent()` em cada mutação |

### Gestão de Ordens de Venda

- Criar ordem de venda
- Consultar listagem
- Consultar detalhes
- Atualizar status (transições válidas)
- Alterar tipo de transporte (com autorização do cliente)

### Monitoramento operacional

Filtros por:

- Status
- Cliente
- Tipo de transporte
- Data (intervalo)

### Central de Agendamento

- Data de entrega
- Janela de atendimento (início/fim)
- Confirmação do agendamento
- Reagendamento (ordens Planejada ou Agendada)
- Avanço automático para `AGENDADA` ao confirmar ordem `PLANEJADA`

### Cadastros

| Entidade | Criar | Editar | Consultar |
|---|---|---|---|
| Clientes | OK | OK | OK |
| Tipos de transporte | OK | OK | OK |
| Itens | OK | — | OK |

### Auditoria

Eventos registrados:

| Evento | Campo `actionType` |
|---|---|
| Criação de OV | `ORDER_CREATED` |
| Alteração de status | `STATUS_CHANGED` |
| Alteração de agendamento | `SCHEDULE_CHANGED` |
| Alteração de transporte | `TRANSPORT_CHANGED` |

Cada evento contém: data/hora, tipo de ação, entidade afetada, estado anterior e posterior (quando aplicável).

### Testes (mínimo exigido)

| Tipo | Quantidade | Arquivos |
|---|---|---|
| Unitários | 4 arquivos / 8+ casos | `order-state-machine.test.ts`, `validators.test.ts` |
| Integração | 3 cenários | `order.repository.test.ts` (fluxo, agendamento, MSW) |

### Documentação (README)

- Instruções de execução
- Tecnologias utilizadas
- Decisões arquiteturais
- Modelagem de domínio
- Estratégia de persistência
- Escalabilidade e performance
- Trade-offs assumidos

---

## Melhorias extras (além do escopo mínimo)

Itens implementados para elevar a qualidade da entrega:

### Integração REST com MSW

- Endpoints REST documentados em `src/mocks/handlers.ts`
- Redux consome `src/lib/api/services.ts` via `fetch`
- Mesmos handlers usados nos testes Vitest (modo Node) e no browser
- Facilita substituição futura por backend NestJS real

### Regra operacional reforçada

- Transição `PLANEJADA → AGENDADA` bloqueada no avanço manual de status
- Stepper visual do fluxo na tela de detalhes (`OrderStatusStepper`)
- Mensagem orientativa quando a ordem aguarda agendamento

### UX e confiabilidade

- **Modais de confirmação** para alteração de status, transporte e agendamento
- **Paginação e busca** nas listagens de ordens, monitoramento e auditoria
- **Auditoria legível** — exibe código da OV, status traduzidos e janelas formatadas
- **Refresh automático** da auditoria global após mutações (middleware Redux)

### Testes ampliados

- **11 testes Vitest** cobrindo máquina de estados, validadores, agendamento, transporte e endpoint MSW
- **2 specs Cypress E2E**: fluxo completo (agendamento + auditoria) e criação de nova ordem

### CI/CD

- GitHub Actions (`.github/workflows/ci.yml`):
  - `npm test` + `npm run build` em push/PR
  - Job separado de testes E2E com Cypress

---

## Arquitetura

### Separação em camadas

```
src/
├── app/                  # Rotas e páginas (Next.js App Router)
├── components/           # UI reutilizável, layout e fluxo de ordens
├── domain/               # Regras puras: state machine, validators, types
├── hooks/                # Hooks compartilhados (notificação, paginação)
├── lib/
│   ├── api/              # Client HTTP, serviços REST, latência simulada
│   ├── db/               # Dexie + seed inicial
│   ├── repositories/     # Persistência, regras transacionais, auditoria
│   └── audit-display.ts  # Formatação legível de eventos
├── mocks/                # MSW handlers (browser + node)
└── store/                # Redux slices + middleware de auditoria
```

### Mapeamento para estrutura esperada no desafio

| Conceito (desafio) | Equivalente na solução |
|---|---|
| Controllers | Páginas Next.js + handlers de evento |
| Services | `domain/` + lógica nos repositórios |
| Repositories | `lib/repositories/` |
| DTOs | Types em `domain/types.ts` + schemas Zod |
| Validação | `domain/validators.ts` + Zod nas telas |
| Exceções | `domain/errors.ts` + feedback via Redux/UI |
| Persistência | Dexie (IndexedDB) |

### Integração REST (MSW)

| Método | Endpoint | Ação |
|---|---|---|
| GET | `/api/v1/customers` | Listar clientes |
| POST | `/api/v1/customers` | Criar cliente |
| PUT | `/api/v1/customers/:id` | Atualizar cliente |
| GET | `/api/v1/transport-types` | Listar transportes |
| POST | `/api/v1/transport-types` | Criar transporte |
| PUT | `/api/v1/transport-types/:id` | Atualizar transporte |
| GET | `/api/v1/items` | Listar itens |
| POST | `/api/v1/items` | Criar item |
| GET | `/api/v1/orders` | Listar ordens (com filtros) |
| GET | `/api/v1/orders/:id` | Detalhe da ordem |
| POST | `/api/v1/orders` | Criar ordem |
| PATCH | `/api/v1/orders/:id/status` | Atualizar status |
| PATCH | `/api/v1/orders/:id/schedule` | Agendar/reagendar |
| PATCH | `/api/v1/orders/:id/transport` | Alterar transporte |
| GET | `/api/v1/orders/stats` | Estatísticas por status |
| GET | `/api/v1/orders/schedulable` | Ordens elegíveis p/ agendamento |
| GET | `/api/v1/audit` | Listar eventos de auditoria |

---

## Modelagem de domínio

| Entidade | Descrição |
|---|---|
| `Customer` | Cliente com lista de transportes autorizados |
| `TransportType` | Modalidade de transporte cadastrável |
| `Item` | Produto do catálogo com SKU único |
| `SalesOrder` | Ordem de venda com cliente, transporte, itens, status e agendamento |
| `AuditEvent` | Registro de alteração para rastreabilidade |
| `DeliverySchedule` | Data, janela e flag de confirmação |

### Máquina de estados

```
CRIADA → PLANEJADA → AGENDADA → EM_TRANSPORTE → ENTREGUE
```

- Transições fora da sequência são rejeitadas
- `PLANEJADA → AGENDADA` ocorre exclusivamente pela Central de Agendamento com confirmação

---

## Estratégia de persistência

| Aspecto | Abordagem |
|---|---|
| Storage | IndexedDB via Dexie |
| Seed | Dados iniciais na primeira carga (`lib/db/seed.ts`) |
| Repositórios | CRUD + regras de negócio + auditoria transacional |
| Sincronização UI | Redux async thunks |
| Latência simulada | `simulateApi()` (~120 ms) |

---

## Escalabilidade

Para integrar com backend real:

1. Desativar MSW no bootstrap da aplicação
2. Apontar `API_BASE` em `http-client.ts` para a URL do servidor
3. Manter contratos de DTO e validações no frontend para UX
4. Backend (ex.: NestJS + Prisma) passa a ser fonte da verdade das regras

---

## Performance

- Índices no Dexie para consultas por status, cliente e datas
- Paginação client-side (8 itens/página) nas listagens principais
- Busca textual em ordens, monitoramento e auditoria
- Componentes `"use client"` apenas onde necessário

---

## Trade-offs assumidos

| Decisão | Trade-off |
|---|---|
| IndexedDB local | Sem multi-usuário ou sync entre dispositivos |
| MSW + Dexie | Simula REST sem backend; regras no client até integração |
| Redux Toolkit | Mais boilerplate que React Query, porém previsível |
| Regras no frontend | Garantem UX; backend deve revalidar em produção |
| Agendamento simplificado | Sem calendário de capacidade/logística real |

---

## Rotas da aplicação

| Rota | Descrição |
|---|---|
| `/` | Painel operacional (stats + ordens/eventos recentes) |
| `/ordens` | Listagem de ordens (busca + paginação) |
| `/ordens/nova` | Criação de ordem |
| `/ordens/[id]` | Detalhes, stepper, ações e auditoria da ordem |
| `/monitoramento` | Consultas com filtros + busca |
| `/agendamento` | Central de agendamento |
| `/clientes` | CRUD de clientes |
| `/tipos-transporte` | CRUD de tipos de transporte |
| `/itens` | Cadastro e consulta de itens |
| `/auditoria` | Trilha global de eventos |

---

## Scripts disponíveis

| Script | Descrição |
|---|---|
| `npm run dev` | Servidor de desenvolvimento (porta 3000) |
| `npm run dev:e2e` | Servidor para E2E (porta 3099) |
| `npm run build` | Build de produção |
| `npm start` | Servidor de produção |
| `npm test` | Vitest (unitários + integração) |
| `npm run test:watch` | Vitest em modo watch |
| `npm run test:e2e` | Cypress headless com servidor dedicado |
| `npm run cypress:open` | Cypress interativo |
| `npm run lint` | ESLint |

---

## Licença

Projeto desenvolvido para fins de avaliação técnica.

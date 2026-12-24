# Análise do Projeto — Quebra Galho (Sistema Financeiro Pessoal)

Este documento consolida o estado atual da aplicação, pontos que precisam de melhoria e sugestões de evolução.

---

## 1. O que já tem (Implementado)

### Stack e Infraestrutura
- **Frontend:** React 19, TypeScript, Vite 8, Tailwind CSS v4.
- **Roteamento:** `react-router-dom` v7 com rotas públicas (`Login`, `Register`) e privadas protegidas por `ProtectedRoute` + `MainLayout` ([src/routes/index.tsx](src/routes/index.tsx)).
- **Estado & Dados:**
  - `@tanstack/react-query` v5 para cache e requisições ([src/App.tsx](src/App.tsx)).
  - `zustand` v5 para estado de cliente (`authStore.ts`, `layoutStore.ts`, `notificationStore.ts`).
- **Formulários & Validação:** `react-hook-form` + `zod` (`src/schemas/`).
- **HTTP & Mock:** `axios` com interceptors de token e refresh ([src/services/api.ts](src/services/api.ts)) e alternância entre API real e mock via `VITE_USE_MOCK` ([src/services/dataSource.ts](src/services/dataSource.ts)).
- **PWA & Push:** `vite-plugin-pwa` com `injectManifest` ([vite.config.ts](vite.config.ts)) e Service Worker customizado ([src/sw/sw.ts](src/sw/sw.ts)).
- **Lint & Testes:** `oxlint` e `vitest` + `@testing-library/react` (`src/__tests__/`).

### Módulos e Páginas (`src/pages/` e `src/features/`)
- **Autenticação:** Login, Cadastro e persistência de sessão com validação de token na reidratação ([src/store/authStore.ts](src/store/authStore.ts)).
- **Dashboard:** Resumo financeiro e gráficos (`ExpensesByCategoryChart`, `MonthlyEvolutionChart`).
- **Transações:** Listagem, criação (`CreateTransactionPage`), edição (`EditTransactionPage`) e modal rápido (`NewTransactionModal`).
- **Contas e Cartões:** `AccountsPage` e `CardsPage`.
- **Categorias:** `CategoriesPage`.
- **Orçamentos e Metas:** `BudgetsPage` e `GoalsPage`.
- **Parcelamentos:** `InstallmentsPage` + módulo `src/features/installments/` (`InstallmentCard`, `InstallmentList`, `PayInstallmentButton`).
- **Notificações & Push:** `src/features/notifications/` (`NotificationBell`, `NotificationPanel`, `NotificationPreferences`) e `src/features/push/` (`ActivateAlertsButton`, `IosInstallBanner`).
- **Relatórios e Perfil:** `ReportsPage` e `ProfilePage`.

---

## 2. O que precisa melhorar

- **Cobertura de Testes:** Existem testes iniciais em `src/__tests__/`, mas falta cobertura ampla para fluxos críticos (autenticação, refresh token, criação/edição de transações, orçamentos e metas) e testes E2E.
- **Padronização de Scripts:** `package.json` possui `dev`, `build`, `lint` e `preview`, mas não possui um script `test` configurado para rodar o Vitest diretamente via `npm test`.
- **Consistência da Camada de Dados (`dataSource`):** Nem todos os módulos parecem passar pelo mesmo ponto de abstração `dataSource.ts` (que hoje concentra contas, transações, categorias e resumo do dashboard); vale uniformizar cartões, orçamentos, metas, parcelamentos e relatórios.
- **Tratamento de Erros e Estados Vazios:** Garantir estados de *loading*, *empty state* e fallback de erro consistentes em todas as páginas e gráficos.
- **Documentação:** Há vários arquivos `.md` na raiz (`README.md`, `backend_estrutura.md`, `frontend-integracao.md`, `GUIA_FRONTEND_NOVAS_FUNCIONALIDADES.md`, `IMPLEMENTACAO_NOVAS_FUNCIONALIDADES.md`); consolidar ou indexar esses documentos evita divergência entre o que está documentado e o código atual.

---

## 3. O que pode ser adicionado a mais (Backlog em Tasks Priorizadas)

Abaixo estão as funcionalidades divididas em tasks e numeradas por ordem de prioridade/impacto (do mais importante para o menos urgente):

1. **[ALTA] Cobertura de Testes Ponta a Ponta e Script `test`**
   - Adicionar `"test": "vitest run"` no `package.json`.
   - Cobrir fluxos críticos (Login/Refresh Token, CRUD de Transações, Parcelamentos, Orçamentos e Metas) com testes de integração/ponta a ponta.
2. **[ALTA] Modo Offline Real (PWA + Background Sync)**
   - Permitir lançamento de transações offline em fila local e sincronização automática ao restabelecer a conexão.
3. **[ALTA] Previsão de Fluxo de Caixa e Recorrências Inteligentes**
   - Projetar saldo futuro considerando contas fixas, assinaturas e parcelas de cartão de crédito.
4. **[MÉDIA] Importação de Extratos (OFX / CSV)**
   - Upload de extratos bancários com conciliação automática e sugestão de categoria.
5. **[MÉDIA] Exportação Avançada de Relatórios (PDF / Excel / CSV)**
   - Gerar e baixar relatórios financeiros completos diretamente na `ReportsPage`.
6. **[MÉDIA] Tema Claro/Escuro Persistido e Acessibilidade**
   - Alternância de tema salva no perfil do usuário e revisão de contraste, teclado e `aria-labels`.
7. **[BAIXA] Segurança Adicional no PWA (Biometria / PIN)**
   - Bloqueio rápido via WebAuthn/PIN em dispositivos móveis e histórico de sessões ativas no perfil.

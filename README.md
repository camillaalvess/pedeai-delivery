# 🍽️ PedeAí — Plataforma de Delivery & Cardápio Web Dinâmico

Solução desenvolvida para o **Desafio Técnico de Desenvolvedor(a) Front-End (Júnior / Pleno)** da **Proceyed — Consultoria e Desenvolvimento de Software**.

O projeto simula a jornada completa de pedidos em uma plataforma de delivery mobile-first, inspirada na plataforma do Ifood,contemplando tanto a aplicação principal em **React + TypeScript** quanto o desafio extra independente em **HTML5, CSS3 e JavaScript puro**.

---

## 📁 Estrutura do Repositório

```text
/
├── react-app/          # Aplicação principal (React + Vite + TypeScript + Tailwind CSS)
├── menu-html-js/       # Desafio extra (HTML5 Semântico + CSS3 + JS Vanilla)
├── docs/               # Evidências visuais (capturas de tela desktop e mobile)
└── README.md           # Documentação técnica e instruções de execução
```

---

## 🚀 Tecnologias e Versões Utilizadas

* **Ambiente:** Node.js v20+ / npm v10+
* **Aplicação Principal (`/react-app`):**
  * React 19 + Vite + TypeScript (`verbatimModuleSyntax` habilitado)
  * Tailwind CSS v3 (estilização mobile-first e regras de impressão `@media print`)
  * Lucide React (iconografia consistente)
  * Context API + Hooks para gerenciamento de estado global, sacola e notificações toast
* **Cardápio Independente (`/menu-html-js`):**
  * HTML5 Semântico, CSS3 (Grid, Flexbox, Variáveis CSS) e JavaScript ES6+ puro
  * Persistência de carrinho via `localStorage` e consumo assíncrono de JSON local

---

## ⚙️ Pré-requisitos e Como Executar

### 1. Aplicação Principal (`/react-app`)

```bash
# Acesse a pasta da aplicação React
cd react-app

# Instale as dependências
npm install

# Inicie o servidor de desenvolvimento
npm run dev
```

Acesse no navegador: `http://localhost:5173`

#### Configuração da API e Modo Mock
Por padrão, a aplicação opera em **Modo Mock Inteligente** (`src/api.ts`), simulando latência de rede, validação de estoque/preços e persistência no `localStorage`, respeitando os contratos REST (`/api/produtos`, `/api/clientes`, `/api/pedidos`).

Para conectar a uma API REST real (ex: Spring Boot), crie um arquivo `.env` dentro de `react-app/`:

```env
VITE_API_URL=http://localhost:8080
```

---

### 2. Cardápio Dinâmico Independente (`/menu-html-js`)

Por realizar carregamento assíncrono do arquivo `produtos.json` via `fetch`, recomenda-se abrir a pasta através de um servidor local (como a extensão **Live Server** do VS Code ou `npx serve`):

```bash
cd menu-html-js
npx serve .
```

*(Caso seja aberto diretamente via protocolo `file://`, o script possui fallback automático para garantir o funcionamento sem erros).*

---

## ✅ Funcionalidades Implementadas (Checklist de Requisitos)

* **RF-01 (Cliente):** Cadastro e identificação com validação de campos obrigatórios, máscara de telefone e reaproveitamento de endereços salvos em cards selecionáveis.
* **RF-02 & RF-03 (Cardápio, Busca e Filtros):** Listagem com imagem proporcional, categoria, preço formatado em BRL (`R$`), destaque de "Mais pedido", busca instantânea em memória, filtro por categorias e estado vazio com botão de limpar filtros.
* **RF-04 (Detalhes do Produto):** Modal acessível com seleção de quantidade limitada ao estoque e campo opcional para observações.
* **RF-05 & RF-06 (Sacola e Finalização):** Drawer responsivo com cálculo dinâmico de subtotais e total, controle de quantidade, bloqueio de itens esgotados (`RN-002`) e preservação da sacola em caso de falha de comunicação (`RN-006`).
* **RF-07 & RF-08 (Histórico e Comprovante):** Histórico de pedidos mantendo o snapshot de preço da época da compra (`RN-007`) e modal de comprovante com botão de **Impressão / Salvar PDF** (`@media print`).
* **RF-09, RF-10 & RF-11 (Estados, Responsividade e Acessibilidade):** Skeleton loaders, notificações toast não intrusivas, layout adaptado de `360px` a `1366px` (cards horizontais compactos e navegação inferior fixa no mobile), HTML semântico, atributos ARIA e fechamento de modais via tecla `Esc`.
* **RF-12 (Diferenciais):** Sistema de favoritos persistido, selo de itens mais pedidos e impressão estilizada de comprovante.

---

## 🎨 Decisões de UX/UI e Arquitetura

1. **Identidade Visual (PedeAí):** Adotou-se uma paleta quente com vermelho vibrante (`#ea1d2c`) para ações primárias e tons neutros (`stone`) para leitura confortável, remetendo à familiaridade de plataformas modernas de delivery.
2. **Ergonomia Mobile-First:** No mobile (`< 640px`), os cards do cardápio assumem formato horizontal compacto com botão `+` rápido sobre a miniatura e barra de navegação inferior fixa, evitando rolagem excessiva.
3. **Separação de Responsabilidades:** Camada de serviços isolada (`api.ts`) centralizando regras de negócio e contratos REST, desacoplada dos componentes de visualização e do estado global (`AppContext.tsx`).

---

## 📸 Evidências Visuais

| Cardápio Desktop | Finalização & Comprovante |
| :---: | :---: |
| ![Cardápio Desktop](./docs/desktop-menu.png) | ![Comprovante](./docs/desktop-checkout.png) |

| Experiência Mobile | Cardápio HTML/CSS/JS |
| :---: | :---: |
| ![Mobile](./docs/mobile-menu.png) | ![Vanilla JS](./docs/vanilla-menu.png) |

---

## ⚠️ Limitações Conhecidas e Transparência (Uso de IA)

* **Limitações:** Conforme delimitado no escopo do desafio, não foram integrados gateways de pagamento reais, cálculo dinâmico de frete por geolocalização ou back-end persistente em banco relacional (substituído pelo serviço mockado com `localStorage`).

* **Declaração de Ferramentas de Apoio:** Em conformidade com as orientações do processo seletivo, declara-se o uso de inteligência artificial generativa (Google Gemini) como ferramenta de apoio para estruturação inicial da arquitetura, revisão de acessibilidade e geração de dados fictícios do catálogo, com todo o código revisado, adaptado e testado pela autora.
# 🌊 FinanceFlow - Gerenciador Financeiro Pessoal

Um painel financeiro moderno, rápido e com visual premium, desenvolvido **exclusivamente com HTML, CSS e JavaScript Vanilla** (sem dependências externas ou frameworks). Este projeto foi desenvolvido como um caso prático de estudo focado nos fundamentos do desenvolvimento web e controle de estados no frontend.

---

## 🎨 O Projeto

O **FinanceFlow** é um gerenciador de finanças pessoais que roda diretamente no navegador. Ele permite que o usuário registre receitas e despesas, visualize saldos calculados dinamicamente em tempo real, filtre os registros por tipo e mantenha os dados salvos de forma persistente através do próprio navegador.

### 🌟 Funcionalidades Principais:
*   **Painel de Saldo Dinâmico**: Visualização instantânea de Receitas Totais, Despesas Totais e Saldo Geral líquido. O card de saldo se adapta visualmente se a conta ficar no vermelho.
*   **Cadastro com Validação**: Formulário inteligente com restrições e validações (valores nulos ou negativos não são aceitos, garantia de preenchimento completo).
*   **Filtros Rápidos (Tabs)**: Navegação simples para filtrar o histórico exibindo "Todas", "Apenas Receitas" ou "Apenas Despesas".
*   **Persistência de Dados**: Integração com a API `localStorage` para salvar os registros diretamente no navegador do usuário, persistindo os dados mesmo após reiniciar o navegador ou atualizar a página.
*   **Estilo Dark Mode Premium**: Design inspirado nas tendências industriais modernas, com paleta de cores balanceada, cantos suavizados, badges informativas e efeitos *glassmorphism* translúcidos.
*   **Notificações na Tela (Toasts)**: Feedback visual animado no canto da tela informando o sucesso ou exclusão das operações.

---

## 🛠️ Tecnologias Utilizadas

Para focar nos fundamentos da Web (Sem empacotadores ou complexidades adicionais):

*   **HTML5**: Estrutura semântica e acessível.
*   **CSS3**: Estilização moderna, variáveis CSS nativas, CSS Grid, Flexbox, efeitos de foco, transições e animações de entrada `@keyframes`.
*   **JavaScript (ES6+)**: Manipulação nativa da árvore do DOM, controle de arrays e objetos, tratamento de eventos e persistência local via JSON.

---

## 📂 Estrutura de Arquivos

```
finance-flow/
├── index.html     # Marcação semântica e esqueleto da página
├── styles.css     # Estilos e animações premium (Design System)
├── app.js         # Lógica e controle de estado do aplicativo
└── README.md      # Documentação do projeto
```

---

## 🚀 Como Executar o Projeto Localmente

1. Faça o clone ou download deste repositório.
2. Navegue até a pasta do projeto.
3. Dê um **duplo clique** no arquivo `index.html` para abrir diretamente no seu navegador padrão. *Não necessita de nenhuma instalação adicional!*

---

## 📈 Próximos Passos (Melhorias Futuras)
Como parte do ciclo de estudos de Análise e Desenvolvimento de Sistemas (ADS), os próximos passos planejados de evolução deste app incluem:
- [ ] Implementar gráficos estatísticos de pizza/barras (usando Chart.js ou Recharts).
- [ ] Integrar com uma API backend (Node.js/FastAPI) e um banco de dados relacional (SQLite/PostgreSQL).
- [ ] Adicionar autenticação de usuários (Login/Senha com JWT).

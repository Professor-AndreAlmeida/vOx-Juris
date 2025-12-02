# vOx Juris - Inteligência Jurídica

**vOx Juris** é uma plataforma de inteligência jurídica e simulação processual construída com tecnologia web moderna, projetada para operar sob a filosofia **Local-First**. O objetivo é oferecer a advogados, defensores e estudantes de direito uma ferramenta de alta performance para análise de casos e treinamento de oratória/argumentação, sem comprometer a privacidade e o sigilo dos dados dos clientes.

## 🚀 Recursos Principais

- **Arquitetura Local-First**: Nenhum dado do caso é enviado para servidores externos; tudo é armazenado localmente no navegador do usuário
- **Modelo BYOK (Bring Your Own Key)**: O usuário utiliza sua própria chave de API do Google Gemini
- **Análise Jurídica Alimentada por IA**: Identificação de pontos fortes, fracos, riscos e sugestões estratégicas
- **Simulação Judicial**: Crie audiências simuladas com personas personalizadas (juízes, promotores, defensores)
- **Chat com Autos**: Conversa dinâmica com documentos jurídicos processados
- **Processamento de Documentos**: Suporte a PDFs, TXT e imagens com OCR integrado
- **Assistentes Jurídicos Personalizados**: Crie assistentes com instruções específicas para diferentes áreas do direito
- **Geração de Instruções com IA**: Crie prompts profissionais automaticamente usando IA
- **Interface Monocromática**: Design focado em leitura, contraste e autoridade

## 🛠️ Tecnologias

- **Frontend**: React 19 + TypeScript
- **Estilização**: Tailwind CSS com design system monocromático
- **Persistência**: IndexedDB (via biblioteca `idb`)
- **IA**: Google Gemini API (integração via SDK)
- **Processamento de Arquivos**: `pdfjs-dist`, `tesseract.js` (OCR)
- **Exportação**: `jspdf` para geração de PDFs
- **Build**: Vite
- **Ferramentas**: Lucide React (ícones)

## 📋 Pré-requisitos

- Node.js
- Chave de API do Google Gemini

## 🚀 Instalação e Execução

1. Clone o repositório:
   ```bash
   git clone https://github.com/seu-usuario/vOx-Juris.git
   ```

2. Instale as dependências:
   ```bash
   cd vOx-Juris
   npm install
   ```

3. Configure sua chave de API:
   - Após iniciar a aplicação, acesse as configurações e insira sua chave de API Gemini

4. Execute a aplicação:
   ```bash
   npm run dev
   ```

## 💡 Funcionalidades Avançadas

### Assistentes Personalizados com IA
A funcionalidade de assistentes personalizados permite criar agentes especializados em diferentes áreas do direito. O sistema oferece:

- **Criação Assistida por IA**: Forneça nome e descrição, e a IA gera instruções profissionais automaticamente
- **Placeholders Dinâmicos**: Use variáveis como `[USER_NAME]`, `[CASE_CONTEXT]`, `[CASE_TITLE]` que são substituídas com dados reais
- **Visualização de Prompts Padrão**: Acesse e entenda os prompts padrão usados pelo sistema
- **Personalização Fina**: Crie assistentes específicos para direito penal, civil, trabalhista, etc.

### Simulação Judicial
- **Personas Configuráveis**: Defina estilo, viés e agressividade de juízes, promotores e defensores
- **Integração por Voz**: Funcionalidades de STT (Speech-to-Text) e TTS (Text-to-Speech)
- **Controle de Custos**: Monitoramento em tempo real do custo de uso da API de IA
- **Exportação de Transcrições**: Geração de PDF com o histórico completo da simulação

### Gestão de Casos
- **Upload de Documentos**: Suporte a PDF, TXT e imagens com OCR
- **Análise Estratégica**: Relatórios estruturados com pontos fortes, fracos, riscos e sugestões
- **Chat com Autos**: Consultas dinâmicas aos documentos do processo
- **Persistência Local**: Histórico de conversas salvo no IndexedDB do navegador

## 🏗️ Arquitetura

A aplicação utiliza uma abordagem Local-First com:

- **Armazenamento Local**: Todos os dados são mantidos no IndexedDB do navegador
- **Processamento Cliente-Side**: OCR e extração de texto ocorrem localmente
- **Segurança de Dados**: Nenhum dado sensível é enviado para servidores externos
- **Funcionalidade Offline**: O sistema opera mesmo sem conexão (exceto pela IA)

## 🤝 Contribuições

Contribuições são bem-vindas! Para sugestões, bugs ou melhorias:

1. Faça um fork do projeto
2. Crie uma branch para sua feature (`git checkout -b feature/nova-funcionalidade`)
3. Faça commit de suas mudanças (`git commit -m 'Adiciona nova funcionalidade'`)
4. Faça push para a branch (`git push origin feature/nova-funcionalidade`)
5. Abra um Pull Request

## 📄 Licença

Este projeto está licenciado sob a Licença MIT - veja o arquivo [LICENSE](LICENSE) para detalhes.

---

<div align="center">

**vOx Juris** - Inteligência Jurídica Local-First
*Protegendo a soberania de dados dos advogados brasileiros*

</div>
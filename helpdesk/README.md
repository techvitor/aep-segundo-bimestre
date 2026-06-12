# Central de Chamados — AEP 2º Bimestre

Sistema de chamados (help desk) com perfis de **Cliente** e **Gestor**.
Backend em **Java + Spring Boot** (camadas controller/service/repository) e
frontend **sem framework** (HTML/CSS/JS puro) consumindo a API REST.

> Versão Beta — 2ª entrega (Wireframes + Spring Boot + Métricas).

## Estrutura

```
helpdesk/
├── backend/                      # Spring Boot
│   ├── pom.xml                   # dependências + plugins de métrica
│   └── src/main/
│       ├── java/com/aep/helpdesk/
│       │   ├── controller/       # ChamadoController, TratamentoErros
│       │   ├── service/          # ChamadoService (regras de negócio)
│       │   ├── repository/       # ChamadoRepository + InMemory (sem DB)
│       │   ├── model/            # Chamado, StatusChamado, Prioridade
│       │   ├── dto/              # requests e resumo
│       │   └── config/           # WebConfig (CORS)
│       └── resources/
│           ├── application.properties
│           └── static/           # frontend (index.html, styles.css, app.js)
└── README.md
```

O frontend é servido pelo próprio Spring Boot a partir de `resources/static`,
então basta subir o backend e abrir o navegador.

## Como rodar

Pré-requisitos: **Java 17+** e **Maven**.

```bash
cd backend
mvn spring-boot:run
```

Acesse **http://localhost:8080** — a aplicação sobe com 3 chamados de exemplo.

## As 5 telas (IHC)

| Tela | Perfil | Descrição |
|------|--------|-----------|
| 1. Relatórios | Gestor | Gráfico de barras (status) + rosca (prioridade) + resumo do período |
| 2. Abrir chamado | Cliente | Anônimo (sim/não), prioridade, título e descrição, com validação |
| 3. Consultar chamado | Cliente | Busca por número e mostra status, datas, descrição e nota |
| 4. Detalhe / atendimento | Gestor | Edita status, responsável, previsão e comentário |
| 5. Chamados (home) | Gestor | Cartões de totais + busca + tabela de chamados |

**Fluxo de navegação:** a barra lateral separa as ações de Gestor e Cliente.
Na lista (Tela 5) o gestor clica numa linha e cai no atendimento (Tela 4).
Ao abrir um chamado (Tela 2) o cliente é redirecionado para a lista.

## API REST

| Método | Rota | Uso |
|--------|------|-----|
| `GET` | `/api/chamados?busca=` | Lista/filtra (Tela 5) |
| `GET` | `/api/chamados/{id}` | Detalhe (Telas 3 e 4) |
| `GET` | `/api/chamados/resumo` | Métricas (Telas 1 e 5) |
| `POST` | `/api/chamados` | Abre chamado (Tela 2) |
| `PUT` | `/api/chamados/{id}` | Atualiza (Tela 4) |
| `DELETE` | `/api/chamados/{id}` | Remove |

As regras (status inicial ABERTO, data de fechamento automática, descarte do
CPF quando anônimo, filtro de busca) ficam **no Service**, nunca no Controller.

## Métricas / Manutenção

Os plugins já estão no `pom.xml`. Para gerar evidências (prints/relatórios):

```bash
# Relatórios HTML em target/site/ (Checkstyle, PMD, SpotBugs)
mvn site

# Ou individualmente, com saída no console:
mvn checkstyle:check        # padronização
mvn pmd:check               # más práticas / duplicação
mvn spotbugs:check          # possíveis falhas
```

### SonarQube / SonarCloud

```bash
mvn verify sonar:sonar \
  -Dsonar.projectKey=helpdesk-aep \
  -Dsonar.host.url=https://sonarcloud.io \
  -Dsonar.login=SEU_TOKEN
```

No relatório do trabalho, para cada métrica relevante: print/export, por que
apareceu, impacto na manutenção e o que faria para melhorar.

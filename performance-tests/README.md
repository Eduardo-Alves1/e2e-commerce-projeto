# Testes de Performance - E-commerce

Este diretório contém todos os testes de performance para o projeto e-commerce utilizando [K6](https://k6.io/).

## 📁 Estrutura do Projeto

```
performance-tests/
├── config/           # Configurações dos testes
│   └── k6.config.js  # Configuração principal do K6
├── scripts/          # Scripts de teste
│   ├── basic-load-test.js      # Teste básico de carga
│   └── user-journey-test.js    # Teste de jornada do usuário
├── utils/            # Utilitários e helpers
│   └── helpers.js    # Funções auxiliares
├── results/          # Resultados dos testes (gerado automaticamente)
├── package.json      # Scripts NPM para execução
└── README.md         # Este arquivo
```

## 🚀 Pré-requisitos

### Instalação do K6

**Windows:**
```powershell
# Via Chocolatey
choco install k6

# Via Scoop
scoop install k6

# Ou baixe diretamente do site oficial
# https://k6.io/docs/get-started/installation/
```

**macOS:**
```bash
# Via Homebrew
brew install k6
```

**Linux:**
```bash
# Via APT (Debian/Ubuntu)
sudo gpg -k
sudo gpg --no-default-keyring --keyring /usr/share/keyrings/k6-archive-keyring.gpg --keyserver hkp://keyserver.ubuntu.com:80 --recv-keys C5AD17C747E3415A3642D57D77C6C491D6AC1D69
echo "deb [signed-by=/usr/share/keyrings/k6-archive-keyring.gpg] https://dl.k6.io/deb stable main" | sudo tee /etc/apt/sources.list.d/k6.list
sudo apt-get update
sudo apt-get install k6
```

### Verificação da Instalação
```bash
k6 version
```

## 🎯 Tipos de Teste Disponíveis

### 1. Teste Básico de Carga (`basic-load-test.js`)
- Testa endpoints principais da aplicação
- Verifica tempos de resposta
- Monitora taxa de erro

### 2. Teste de Jornada do Usuário (`user-journey-test.js`)
- Simula fluxo completo do usuário
- Navegação → Busca → Login → Carrinho → Checkout
- Métricas específicas por etapa

## 🏃‍♂️ Como Executar os Testes

### Usando NPM Scripts (Recomendado)

```bash
# Teste de fumaça (smoke test)
npm run test:smoke

# Teste de carga básico
npm run test:load

# Teste de stress
npm run test:stress

# Teste de jornada do usuário
npm run test:journey

# Teste de jornada com carga
npm run test:journey:load

# Executar todos os testes
npm run test:all
```

### Usando K6 Diretamente

```bash
# Teste básico
k6 run scripts/basic-load-test.js

# Teste com parâmetros customizados
k6 run --vus 10 --duration 30s scripts/basic-load-test.js

# Teste em ambiente específico
k6 run --env ENVIRONMENT=staging scripts/basic-load-test.js

# Teste com saída para arquivo
k6 run --out json=results/test-results.json scripts/basic-load-test.js
```

## ⚙️ Configuração de Ambientes

Os testes suportam múltiplos ambientes configurados em `config/k6.config.js`:

- **local**: `http://localhost:3000` (frontend) e `http://localhost:8080/api` (backend)
- **staging**: URLs de staging
- **production**: URLs de produção

Para especificar o ambiente:
```bash
k6 run --env ENVIRONMENT=staging scripts/basic-load-test.js
```

## 📊 Interpretando os Resultados

### Métricas Principais

- **http_req_duration**: Tempo de resposta das requisições
- **http_req_failed**: Taxa de falha das requisições
- **http_reqs**: Número total de requisições por segundo
- **vus**: Usuários virtuais ativos
- **iterations**: Número de iterações completadas

### Thresholds (Critérios de Sucesso)

Os testes incluem thresholds pré-configurados:
- 95% das requisições devem ser < 500ms
- Taxa de erro deve ser < 10%
- Pelo menos 10 requisições por segundo

### Exemplo de Saída
```
✓ Homepage status is 200
✓ Homepage loads in < 2s
✓ Products API status is 200
✗ Products API response time < 1s

checks.........................: 75.00% ✓ 3        ✗ 1
data_received..................: 1.2 MB 40 kB/s
data_sent......................: 856 B  28 B/s
http_req_duration..............: avg=245ms min=123ms med=234ms max=567ms p(90)=456ms p(95)=512ms
http_req_failed................: 0.00%  ✓ 0        ✗ 4
http_reqs......................: 4      0.133/s
iteration_duration.............: avg=7.2s min=7.1s med=7.2s max=7.3s p(90)=7.25s p(95)=7.28s
iterations.....................: 1      0.033/s
vus............................: 1      min=1      max=1
vus_max........................: 1      min=1      max=1
```

## 🔧 Personalização dos Testes

### Modificando Cenários

Edite o arquivo `config/k6.config.js` para ajustar:
- Número de usuários virtuais
- Duração dos testes
- Padrões de ramping
- Thresholds

### Adicionando Novos Testes

1. Crie um novo arquivo em `scripts/`
2. Importe as configurações: `import { options } from '../config/k6.config.js'`
3. Use os helpers disponíveis em `utils/helpers.js`
4. Adicione um script NPM em `package.json`

### Exemplo de Teste Customizado

```javascript
import http from 'k6/http';
import { check } from 'k6';
import { options, getEnvironmentConfig } from '../config/k6.config.js';

export { options };

const env = getEnvironmentConfig();

export default function () {
  const response = http.get(`${env.apiUrl}/custom-endpoint`);
  
  check(response, {
    'Status é 200': (r) => r.status === 200,
    'Resposta rápida': (r) => r.timings.duration < 300,
  });
}
```

## 📈 Relatórios e Monitoramento

### Salvando Resultados

```bash
# JSON
k6 run --out json=results/results.json scripts/basic-load-test.js

# CSV
k6 run --out csv=results/results.csv scripts/basic-load-test.js

# InfluxDB (requer configuração)
k6 run --out influxdb=http://localhost:8086/k6 scripts/basic-load-test.js
```

### Integração com Grafana

Para visualização avançada, configure:
1. InfluxDB para armazenar métricas
2. Grafana para dashboards
3. Use o script: `npm run report:influx`

## 🚨 Boas Práticas

### Antes de Executar Testes

1. **Verifique se os serviços estão rodando**:
   ```bash
   # Frontend
   curl http://localhost:3000
   
   # Backend
   curl http://localhost:8080/api/health
   ```

2. **Comece com testes pequenos**:
   - Use poucos usuários virtuais inicialmente
   - Aumente gradualmente a carga

3. **Monitore recursos do sistema**:
   - CPU, memória, rede
   - Logs da aplicação

### Durante os Testes

- Não execute outros processos pesados
- Monitore os logs da aplicação
- Observe métricas em tempo real

### Após os Testes

- Analise os resultados completamente
- Compare com execuções anteriores
- Documente problemas encontrados
- Ajuste thresholds se necessário

## 🐛 Troubleshooting

### Problemas Comuns

**Erro de conexão:**
```
ERRO: dial tcp: connect: connection refused
```
- Verifique se os serviços estão rodando
- Confirme as URLs no arquivo de configuração

**Timeouts:**
```
ERRO: request timeout
```
- Aumente o timeout nas configurações
- Verifique a performance do servidor

**Thresholds falhando:**
```
✗ http_req_duration..............: avg=1.2s min=234ms med=1.1s max=3.4s p(90)=2.1s p(95)=2.8s
```
- Analise se é problema de performance real
- Ajuste thresholds se necessário

## 📚 Recursos Adicionais

- [Documentação oficial do K6](https://k6.io/docs/)
- [Exemplos de testes K6](https://github.com/grafana/k6/tree/master/samples)
- [Melhores práticas](https://k6.io/docs/testing-guides/test-types/)
- [Métricas do K6](https://k6.io/docs/using-k6/metrics/)

## 🤝 Contribuindo

Para adicionar novos testes ou melhorar os existentes:

1. Siga a estrutura de pastas estabelecida
2. Use os helpers disponíveis em `utils/`
3. Documente novos scripts no README
4. Adicione scripts NPM apropriados
5. Teste localmente antes de commitar

---

**Nota**: Sempre execute testes de performance em ambientes controlados e nunca em produção sem autorização adequada.
// Configuração base para testes K6
export const options = {
  // Cenários de teste
  scenarios: {
    // Teste de carga básico
    load_test: {
      executor: 'ramping-vus',
      startVUs: 1,
      stages: [
        { duration: '30s', target: 10 },  // Ramp up para 10 usuários em 30s
        { duration: '1m', target: 10 },   // Mantém 10 usuários por 1 minuto
        { duration: '30s', target: 0 },   // Ramp down para 0 usuários em 30s
      ],
    },
    
    // Teste de stress
    stress_test: {
      executor: 'ramping-vus',
      startVUs: 1,
      stages: [
        { duration: '1m', target: 20 },   // Ramp up para 20 usuários
        { duration: '2m', target: 20 },   // Mantém 20 usuários
        { duration: '1m', target: 50 },   // Aumenta para 50 usuários
        { duration: '2m', target: 50 },   // Mantém 50 usuários
        { duration: '1m', target: 0 },    // Ramp down
      ],
    },
    
    // Teste de spike
    spike_test: {
      executor: 'ramping-vus',
      startVUs: 1,
      stages: [
        { duration: '30s', target: 10 },  // Carga normal
        { duration: '10s', target: 100 }, // Spike súbito
        { duration: '30s', target: 10 },  // Volta ao normal
        { duration: '30s', target: 0 },   // Finaliza
      ],
    }
  },

  // Thresholds (critérios de sucesso)
  thresholds: {
    http_req_duration: ['p(95)<1000'], // 95% das requisições devem ser < 1000ms (mais realista)
    http_req_failed: ['rate<0.1'],     // Taxa de erro deve ser < 10%
    http_reqs: ['rate>5'],             // Pelo menos 5 req/s (mais realista)
    checks: ['rate>0.8'],              // 80% dos checks devem passar
  },

  // Configurações de saída
  summaryTrendStats: ['avg', 'min', 'med', 'max', 'p(90)', 'p(95)', 'p(99)'],
  
  // Tags para organização dos resultados
  tags: {
    testType: 'performance',
    environment: 'local',
  },
};

// Configurações de ambiente
export const config = {
  // URLs base para diferentes ambientes
  environments: {
    local: {
      baseUrl: 'http://localhost:3000',
      apiUrl: 'http://localhost:8080/api',
    },
  },
  
  // Dados de teste
  testData: {
    users: {
      valid: {
        email: 'admin@marketplace.com',
        password: 'password'
      }
    },
    products: {
      sampleProductId: '1'
    }
  }
};

// Função para obter configuração do ambiente
export function getEnvironmentConfig(env = 'local') {
  return config.environments[env] || config.environments.local;
}